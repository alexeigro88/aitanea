// Room 1: The Speakeasy Back Office. Warm amber light, cigar haze, dark wood.
import * as THREE from 'three';
import type { Game } from '../core/Game';
import type { Interactable } from '../engine/Interaction';
import type { Collider } from '../engine/Player';
import { State } from '../core/State';
import { AudioFX } from '../audio/AudioEngine';
import { CHIME_COLORS, PUZZLE_BY_ID, SHELF_BOTTLES } from '../puzzles/config';
import { Dust, Smoke, ease, tween } from '../art/fx';
import * as T from '../art/textures';
import * as P from '../art/props';
import { M, at, cyl, rbox, sh, sphere, plane } from '../art/props';
import { bake } from '../art/bake';

const W = 8,
  D = 7,
  H = 3.3;
const X0 = -W / 2,
  X1 = W / 2,
  Z0 = -D / 2,
  Z1 = D / 2;

const CHIME_HEX: Record<string, string> = { green: '#35c46a', blue: '#3d7bf0', red: '#ee3b4b', gold: '#ffc233', purple: '#a45bf0' };

/** plane with world-scaled UVs so one tiling texture works on every wall piece */
function tiled(w: number, h: number, mat: THREE.Material, tile: number, u0 = 0, v0 = 0) {
  const g = new THREE.PlaneGeometry(w, h);
  const uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 / tile + (uv.getX(i) * w) / tile, v0 / tile + (uv.getY(i) * h) / tile);
  const m = new THREE.Mesh(g, mat);
  m.receiveShadow = true;
  return m;
}

/** a wall (facing +z in local space) with an optional rectangular hole */
function wallPieces(w: number, y0: number, y1: number, mat: THREE.Material, tile: number, hole?: { x0: number; x1: number; y0: number; y1: number }) {
  const g = new THREE.Group();
  const add = (ax0: number, ax1: number, ay0: number, ay1: number) => {
    if (ax1 - ax0 < 0.001 || ay1 - ay0 < 0.001) return;
    const p = tiled(ax1 - ax0, ay1 - ay0, mat, tile, ax0 + w / 2, ay0);
    p.position.set((ax0 + ax1) / 2, (ay0 + ay1) / 2, 0);
    g.add(p);
  };
  if (!hole) add(-w / 2, w / 2, y0, y1);
  else {
    add(-w / 2, hole.x0, y0, y1);
    add(hole.x1, w / 2, y0, y1);
    add(hole.x0, hole.x1, y0, Math.max(y0, hole.y0));
    add(hole.x0, hole.x1, Math.min(y1, hole.y1), y1);
  }
  return g;
}

export class Room1Office {
  group = new THREE.Group();
  interactables: Interactable[] = [];
  colliders: Collider[] = [];
  spawn = { x: 0.35, z: 2.0, yaw: 0.0, pitch: 0.02 };
  grade = { tint: [1.07, 0.99, 0.88] as [number, number, number], shadow: [0.05, 0.015, 0.06] as [number, number, number], saturation: 1.2, contrast: 1.08, vignette: 0.45, exposure: 0.98, bloom: 0.36 };

  private updaters: ((dt: number, t: number) => void)[] = [];
  private named: Record<string, THREE.Object3D> = {};
  // stateful bits
  private setDrawer!: (k: number) => void;
  private setPortrait!: (k: number) => void;
  private setSafeDoor!: (k: number) => void;
  private setDoor!: (k: number) => void;
  private setCrateLid!: (k: number) => void;
  private setHumidor!: (k: number) => void;
  private gramo!: THREE.Group;
  private chimeBottles: Record<string, THREE.Group> = {};
  private chimeProgress = 0;
  private gramoPlaying = false;
  private portraitOpen = false;
  private inkMat!: THREE.ShaderMaterial;
  private portraitCentre = new THREE.Vector3();
  private uvHold = 0;
  private uvDim = 0;
  private uvAimed = false;
  private parrot!: THREE.Group;
  private parrotTalk = 0;
  private doorLetters: THREE.Mesh[] = [];
  private exitGlow!: THREE.PointLight;
  private completed = false;

  constructor(private game: Game) {
    this.buildShell();
    this.buildLights();
    this.buildDeskArea();
    this.buildPortraitAndSafe();
    this.buildShelf();
    this.buildMusicCorner();
    this.buildCrates();
    this.buildEastWall();
    this.buildDecor();
    this.buildParrot();
    this.buildAtmosphere();
    this.optimise();
    this.sync();
  }

  // ------------------------------------------------------------------ helpers
  private dynamic = new Set<THREE.Object3D>();
  /** mark things that move or get hidden, so static batching leaves them alone */
  private dyn<T extends THREE.Object3D>(...os: T[]) {
    for (const o of os) this.dynamic.add(o);
    return os[0];
  }
  private optimise() {
    const roots = new Set(this.interactables.map((i) => i.object));
    const isDyn = (o: THREE.Object3D) => this.dynamic.has(o) || !!o.userData.baked;
    // 1) the room itself, minus anything interactive or moving
    bake(this.group, (o) => isDyn(o) || roots.has(o));
    // 2) each interactive thing becomes a handful of meshes (still one object to click and outline)
    for (const r of roots) if (!(r as THREE.Mesh).isMesh && !this.dynamic.has(r)) bake(r, (o) => isDyn(o) || roots.has(o));
    for (const d of this.dynamic) if (d.userData.bakeSelf) bake(d, (o) => (isDyn(o) && o !== d) || roots.has(o));
  }
  private add<T extends THREE.Object3D>(o: T, name?: string): T {
    this.group.add(o);
    if (name) this.named[name] = o;
    return o;
  }
  private use(id: string, object: THREE.Object3D, label: string | (() => string), onUse: () => void, opts: Partial<Interactable> = {}) {
    this.interactables.push({ id, object, label, onUse, ...opts });
    this.named[id] = object;
  }
  private block(minX: number, maxX: number, minZ: number, maxZ: number) {
    this.colliders.push({ minX, maxX, minZ, maxZ });
  }
  private note(id: string) {
    this.game.ui.showNote(id);
  }
  get(name: string) {
    return this.named[name];
  }

  // ------------------------------------------------------------------ shell
  private buildShell() {
    const floorTex = T.tex(T.woodTexture('#6a3a20', '#2c140a', 8), { repeat: [4, 3.5] });
    const floor = plane(W, D, new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.42 }));
    floor.rotation.x = -Math.PI / 2;
    this.add(floor);
    // corridor floor beyond the exit door
    const cf = plane(1.8, 1.4, M('#16221d', 0.5));
    cf.rotation.x = -Math.PI / 2;
    cf.position.set(X1 + 0.9, 0.001, 0.8);
    this.add(cf);

    const ceilMat = new THREE.MeshStandardMaterial({ map: T.tex(T.plasterTexture('#5b3a2a'), { repeat: [4, 3] }), roughness: 0.95 });
    const ceil = plane(W, D, ceilMat);
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = H;
    this.add(ceil);
    for (const z of [-2.1, 0, 2.1]) {
      const beam = rbox(W, 0.18, 0.22, P.WOOD_DARK(), 0.03);
      beam.position.set(0, H - 0.09, z);
      this.add(beam);
    }

    const paper = new THREE.MeshStandardMaterial({ map: T.tex(T.wallpaperTexture(), { repeat: [1, 1] }), roughness: 0.9 });
    (paper.map as THREE.Texture).wrapS = (paper.map as THREE.Texture).wrapT = THREE.RepeatWrapping;
    const WAIN = 1.02;
    const tile = 1.1;
    const panelTex = T.tex(T.woodTexture('#5a2c18', '#2a120a', 0), { repeat: [1, 1] });
    panelTex.wrapS = panelTex.wrapT = THREE.RepeatWrapping;
    const panelMat = new THREE.MeshStandardMaterial({ map: panelTex, roughness: 0.45 });

    const mkWall = (len: number, x: number, z: number, ry: number, hole?: { x0: number; x1: number; y0: number; y1: number }, door?: { x0: number; x1: number; y1: number }) => {
      const g = new THREE.Group();
      // wallpaper above the panelling
      let upperHole = hole;
      if (door) upperHole = { x0: door.x0, x1: door.x1, y0: 0, y1: door.y1 };
      g.add(wallPieces(len, WAIN, H, paper, tile, upperHole));
      // wood panelling below
      g.add(wallPieces(len, 0, WAIN, panelMat, 1.4, door ? { x0: door.x0, x1: door.x1, y0: 0, y1: WAIN } : undefined));
      const segs: [number, number][] = door
        ? [
            [-len / 2, door.x0],
            [door.x1, len / 2],
          ]
        : [[-len / 2, len / 2]];
      for (const [a, b] of segs) {
        const l = b - a;
        if (l < 0.05) continue;
        const rail = rbox(l, 0.07, 0.06, P.WOOD_DARK(), 0.02, 2);
        rail.position.set((a + b) / 2, WAIN, 0.02);
        const base = rbox(l, 0.14, 0.05, P.WOOD_DARK(), 0.02, 2);
        base.position.set((a + b) / 2, 0.07, 0.015);
        g.add(rail, base);
        // raised panels
        const n = Math.max(1, Math.round(l / 0.8));
        for (let i = 0; i < n; i++) {
          const pw = l / n - 0.14;
          const p = rbox(pw, WAIN - 0.36, 0.03, panelMat, 0.02, 2);
          p.position.set(a + (i + 0.5) * (l / n), WAIN / 2 + 0.03, 0.008);
          p.castShadow = false;
          g.add(p);
        }
      }
      const crown = rbox(len, 0.12, 0.1, P.WOOD_DARK(), 0.03, 2);
      crown.position.set(0, H - 0.06, 0.04);
      g.add(crown);
      g.position.set(x, 0, z);
      g.rotation.y = ry;
      this.add(g);
      return g;
    };
    // north wall (faces +z) with the safe hole
    mkWall(W, 0, Z0, 0, { x0: -0.27, x1: 0.27, y0: 1.73, y1: 2.27 });
    // south wall (faces -z)
    mkWall(W, 0, Z1, Math.PI);
    // west wall (faces +x)
    mkWall(D, X0, 0, Math.PI / 2);
    // east wall (faces -x) with the exit door. local x = -world z
    mkWall(D, X1, 0, -Math.PI / 2, undefined, { x0: 0.3, x1: 1.3, y1: 2.15 });
    // corridor shell
    const corr = M('#0e1513', 0.9, 0, { side: THREE.DoubleSide });
    const cb = plane(1.4, 2.6, corr);
    cb.position.set(X1 + 1.75, 1.3, 0.8);
    cb.rotation.y = -Math.PI / 2;
    const cl = plane(1.8, 2.6, corr);
    cl.position.set(X1 + 0.9, 1.3, 0.3 - 0.05);
    const cr = plane(1.8, 2.6, corr);
    cr.position.set(X1 + 0.9, 1.3, 1.3 + 0.05);
    cr.rotation.y = Math.PI;
    const ct = plane(1.8, 1.4, corr);
    ct.rotation.x = Math.PI / 2;
    ct.position.set(X1 + 0.9, 2.3, 0.8);
    this.add(cb), this.add(cl), this.add(cr), this.add(ct);
    // door frame
    const frameMat = P.WOOD_DARK();
    const jl = rbox(0.2, 2.2, 0.12, frameMat, 0.03);
    jl.position.set(X1 - 0.02, 1.1, 0.26);
    const jr = jl.clone();
    jr.position.z = 1.34;
    const jt = rbox(0.2, 0.14, 1.24, frameMat, 0.03);
    jt.position.set(X1 - 0.02, 2.2, 0.8);
    this.add(jl), this.add(jr), this.add(jt);
  }

  // ------------------------------------------------------------------ lights
  private buildLights() {
    this.add(new THREE.HemisphereLight('#ffcf9a', '#3a1c14', 0.55));

    // hanging lamp: the key light, gently swinging
    const lamp = P.makeCeilingLamp();
    lamp.position.set(0, H - 0.02, -0.1);
    this.add(this.dyn(lamp));
    const key = new THREE.SpotLight('#ffc27a', 42, 9, 1.18, 0.75, 1.6);
    key.position.set(0, -0.72, 0);
    key.target.position.set(0, -3, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.025;
    key.shadow.camera.near = 0.3;
    key.shadow.camera.far = 8;
    key.shadow.radius = 6;
    lamp.add(key, key.target);
    const fill = new THREE.PointLight('#ff9d55', 6, 9, 1.7);
    fill.position.set(0, -0.6, 0);
    lamp.add(fill);
    this.updaters.push((_dt, t) => {
      lamp.rotation.z = Math.sin(t * 0.9) * 0.045;
      lamp.rotation.x = Math.cos(t * 0.7) * 0.03;
    });

    // desk lamp glow
    const dl = new THREE.PointLight('#c8ffb0', 0.5, 3.2, 1.8);
    dl.position.set(-0.72, 1.12, -2.25);
    this.add(dl);
    const dl2 = new THREE.PointLight('#ffd58a', 0.55, 2.6, 2);
    dl2.position.set(-0.55, 1.12, -2.05);
    this.add(dl2);
    this.updaters.push((_dt, t) => {
      dl2.intensity = 0.55 + Math.sin(t * 13) * 0.08 + Math.sin(t * 7.3) * 0.08;
    });

    // moonlight / street lamp through the barred window, with a visible beam
    const win = new THREE.Vector3(X0 + 0.05, 2.55, -2.45);
    const hit = new THREE.Vector3(-1.9, 0.2, -1.5);
    const moon = new THREE.SpotLight('#a9c8ff', 34, 9, 0.34, 0.6, 1.4);
    moon.position.copy(win).add(new THREE.Vector3(-0.6, 0.5, -0.2));
    moon.target.position.copy(hit);
    this.add(moon), this.add(moon.target);
    const dir = hit.clone().sub(win);
    const len = dir.length();
    const beamMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { uColor: { value: new THREE.Color('#9fc4ff') }, uTime: { value: 0 } },
      vertexShader: /* glsl */ `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `uniform vec3 uColor; uniform float uTime; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
        void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), 2.2);
          float along = smoothstep(0.0, 0.15, vUv.y) * (0.35 + 0.65 * vUv.y);
          float streak = 0.75 + 0.25 * sin(vUv.x * 40.0 + sin(uTime * 0.2) * 2.0);
          gl_FragColor = vec4(uColor * 0.3 * f * along * streak, 1.0); }`,
    });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.95, len, 24, 1, true), beamMat);
    beam.position.copy(win).addScaledVector(dir, 0.5);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize().negate());
    beam.renderOrder = 4;
    this.add(beam);
    this.updaters.push((_dt, t) => (beamMat.uniforms.uTime.value = t));

    // window itself (west wall)
    const wg = new THREE.Group();
    const pane = plane(0.9, 0.6, new THREE.MeshBasicMaterial({ color: '#b9d2ff' }));
    const fr = P.makeFrame(0.9, 0.6, 0.07, P.WOOD_DARK(), 0.08);
    wg.add(pane, fr);
    for (let i = -2; i <= 2; i++) {
      const bar = cyl(0.014, 0.014, 0.62, P.DARK_METAL(), 8);
      bar.position.set(i * 0.16, 0, 0.03);
      wg.add(bar);
    }
    at(wg, X0 + 0.02, 2.55, -2.45, Math.PI / 2);
    this.add(wg);

    // sconces either side of the portrait
    for (const sx of [-1, 1]) {
      const s = P.makeSconce();
      at(s, sx * 1.25, 2.0, Z0 + 0.03, 0);
      this.add(s);
      const l = new THREE.PointLight('#ffae5c', 1.5, 3.2, 2);
      l.position.set(sx * 1.25, 2.15, Z0 + 0.3);
      this.add(l);
    }
    // sconce by the music corner
    const s2 = P.makeSconce();
    at(s2, -2.0, 2.05, Z1 - 0.03, Math.PI);
    this.add(s2);
    const l2 = new THREE.PointLight('#ffae5c', 2.0, 4, 2);
    l2.position.set(-2.0, 2.2, Z1 - 0.35);
    this.add(l2);
    // red glow leaking from under the casino door
    this.exitGlow = new THREE.PointLight('#ff3b4b', 1.6, 2.6, 2);
    this.exitGlow.position.set(X1 - 0.25, 0.25, 0.8);
    this.add(this.exitGlow);
  }

  // ------------------------------------------------------------------ desk
  private buildDeskArea() {
    const desk = P.makeDesk();
    const DZ = -2.35;
    at(desk, 0, 0, DZ, 0);
    this.add(sh(desk));
    this.block(-1.12, 1.12, Z0, DZ + 0.52);
    const chair = P.makeBossChair();
    at(chair, 0.1, 0, -3.08, 0.25);
    this.add(sh(chair));
    const top = desk.userData.H as number;

    const lamp = P.makeBankerLamp();
    at(lamp, -0.72, top, DZ - 0.12, 0.25);
    this.add(sh(lamp, false));
    const phone = P.makePhone();
    at(phone, 0.78, top, DZ - 0.22, -0.5);
    this.add(phone);
    // decanter + glasses
    const dec = P.makeBottle({ shape: 'round', height: 0.24, width: 0.085, glass: '#d98a2b', fill: 0.7, liquid: '#b5651d', cap: '#dff2ff' });
    at(dec, -0.3, top, DZ - 0.28, 0);
    this.add(sh(dec, true));
    for (const [x, z] of [
      [-0.14, -0.3],
      [-0.2, -0.16],
    ]) {
      const gl = P.makeGlass();
      at(gl, x, top, DZ + z, 0);
      this.add(gl);
    }
    // name plate
    const np = rbox(0.42, 0.09, 0.05, P.WOOD_DARK(), 0.012, 2);
    np.rotation.x = -0.35;
    const npFace = plane(0.4, 0.075, new THREE.MeshStandardMaterial({ map: T.tex(T.signCanvas('BIG SAL · THE BOSS', 512, 96, '#d9a441', '#3a2408')), roughness: 0.3, metalness: 0.7 }));
    npFace.position.z = 0.026;
    np.add(npFace);
    at(np, 0, top + 0.045, DZ + 0.36, 0);
    this.add(np);
    // scattered papers + pen
    for (const [x, z, r] of [
      [0.2, 0.02, 0.2],
      [0.32, -0.1, -0.3],
      [-0.42, 0.14, 0.5],
    ]) {
      const p = P.makePaper(0.2, 0.27, '#cfc5a6');
      at(p, x, top + 0.012 + Math.random() * 0.002, DZ + z, 0);
      p.rotation.z = r;
      this.add(p);
    }
    // ash tray with a smoking cigar on the desk
    const ash = P.makeAshtray();
    at(ash, 0.34, top, DZ + 0.22, 0.6);
    this.add(ash);

    // humidor
    const hum = P.makeHumidor();
    at(hum, 0.68, top, DZ + 0.18, -0.22);
    this.add(hum);
    const lid = this.dyn(hum.userData.lid as THREE.Group);
    this.setHumidor = (k) => (lid.rotation.x = -k * 1.85);
    const humChips = P.makeChipStack(5);
    humChips.position.set(0.11, 0.11, 0.05);
    humChips.scale.setScalar(1.5);
    hum.add(this.dyn(humChips));
    this.named['humChips'] = humChips;
    this.use(
      'humidor',
      hum,
      () => (!State.flag('r1.humidorOpen') ? 'Humidor · open' : State.data.hiddenChipsFound.includes('r1.humidor') ? 'Cigars · yuck' : 'Chips! · take'),
      () => {
        if (!State.flag('r1.humidorOpen')) {
          State.setFlag('r1.humidorOpen');
          AudioFX.lidOpen();
          tween(0.5, (k) => this.setHumidor(ease.back(k)));
          this.game.ui.toast("Sal's cigar box. Phew, what a smell!");
        } else if (!State.data.hiddenChipsFound.includes('r1.humidor')) {
          State.data.hiddenChipsFound.push('r1.humidor');
          humChips.visible = false;
          this.game.giveChips(5, hum.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.15, 0)));
          this.game.ui.say('Chips under the cigars! Sneaky. Keep them, they are useful later.');
        } else {
          this.game.ui.toast('Cigars. Yuck. Not for detectives.');
          AudioFX.bonk();
        }
      },
    );

    // the secret drawer
    const drawer = this.dyn(desk.userData.drawer as THREE.Group);
    const dz0 = drawer.position.z;
    this.setDrawer = (k) => (drawer.position.z = dz0 + k * 0.4);
    const noteTex = T.makeCanvas(128, 64);
    T.drawIcon(noteTex[1], 'note', 64, 32, 54, '#3a2408');
    const noteIcon = plane(0.1, 0.05, new THREE.MeshStandardMaterial({ map: T.tex(noteTex[0]), transparent: true, roughness: 0.4 }));
    noteIcon.position.set(0, 0, 0.027);
    drawer.add(noteIcon);
    this.use(
      'drawer',
      drawer.children[0],
      () => (State.isSolved('r1.melody') ? 'Secret drawer' : 'Drawer · no handle'),
      () => {
        if (State.isSolved('r1.melody')) return;
        AudioFX.bonk();
        this.game.ui.toast('No handle. Just a little brass plate with a music note on it.');
      },
    );
    // drawer contents
    const lens = P.makeLensModel();
    lens.rotation.x = -Math.PI / 2;
    lens.scale.setScalar(1.25);
    lens.position.set(-0.17, -0.025, -0.3);
    drawer.add(lens);
    const lensGlow = new THREE.PointLight('#a35bff', 0.5, 0.8, 2);
    lens.add(lensGlow);
    this.use(
      'lens',
      lens,
      'Violet lens · take',
      () => {
        lens.visible = false;
        this.game.takeItem('lens', 'A violet glass lens. It makes things glow.');
      },
      { enabled: () => State.isSolved('r1.melody') },
    );
    const diary = P.makeBook('#5a1620');
    diary.position.set(0.14, -0.02, -0.28);
    diary.rotation.y = 0.2;
    drawer.add(diary);
    this.use(
      'diary',
      diary,
      "Sal's diary · take",
      () => {
        diary.visible = false;
        this.game.takeItem('diary');
        this.note('diary');
      },
      { enabled: () => State.isSolved('r1.melody') },
    );
    this.named['lensObj'] = lens;
    this.named['diaryObj'] = diary;
  }

  // ------------------------------------------------------------------ portrait + safe
  private buildPortraitAndSafe() {
    const PW = 1.1,
      PH = 1.375,
      PY = 2.02;
    const hinge = new THREE.Group();
    hinge.position.set(-PW / 2 - 0.08, PY, Z0 + 0.07);
    const body = new THREE.Group();
    body.position.x = PW / 2 + 0.08;
    hinge.add(body);
    const texA = T.tex(T.portraitCanvas(false));
    const texB = T.tex(T.portraitCanvas(true));
    const canvasMat = new THREE.MeshStandardMaterial({ map: texA, roughness: 0.55, emissive: '#ffffff', emissiveMap: texA, emissiveIntensity: 0.05 });
    const painting = plane(PW, PH, canvasMat);
    const backing = rbox(PW + 0.1, PH + 0.1, 0.03, P.WOOD_DARK(), 0.01, 1);
    backing.position.z = -0.02;
    const frame = P.makeFrame(PW, PH, 0.1, M('#c9962e', 0.42, 0.75), 0.07);
    frame.position.z = 0.0;
    body.add(painting, backing, sh(frame));
    // wink now and then
    let winkT = 5;
    this.updaters.push((dt) => {
      winkT -= dt;
      if (winkT < 0) {
        const winking = canvasMat.map === texB;
        canvasMat.map = canvasMat.emissiveMap = winking ? texA : texB;
        winkT = winking ? 6 + Math.random() * 8 : 0.28;
        if (!winking && this.game.mode === 'play') AudioFX.wink();
      }
    });
    // picture light
    const pl = new THREE.SpotLight('#ffe2b0', 4.5, 4, 0.6, 0.7, 1.5);
    // under the violet light the painting goes dark so the glowing ink is easy to read
    this.updaters.push((dt) => {
      const fl = this.game.flash;
      const want = fl.on && fl.uv && this.uvHold > 0 ? 1 : fl.on && fl.uv && State.isSolved('r1.portrait') && this.uvAimed ? 1 : 0;
      this.uvDim += (want - this.uvDim) * Math.min(1, dt * 6);
      pl.intensity = 4.5 * (1 - 0.92 * this.uvDim);
      canvasMat.color.setScalar(1 - 0.8 * this.uvDim);
      canvasMat.emissiveIntensity = 0.05 * (1 - this.uvDim);
    });
    pl.position.set(0, PY + 1.05, Z0 + 0.8);
    pl.target.position.set(0, PY - 0.2, Z0);
    this.add(pl), this.add(pl.target);
    const plBar = rbox(0.5, 0.05, 0.06, P.BRASS(), 0.02);
    plBar.position.set(0, PH / 2 + 0.17, 0.12);
    body.add(plBar);

    // secret ink layer, only visible inside the violet flashlight cone
    const inkTex = T.tex(T.secretInkCanvas());
    this.inkMat = this.game.makeInkMaterial(inkTex);
    const ink = plane(PW, PH, this.inkMat);
    ink.position.z = 0.004;
    ink.renderOrder = 3;
    body.add(ink);
    this.named['ink'] = ink;

    this.setPortrait = (k) => (hinge.rotation.y = -k * 1.9);
    this.add(this.dyn(hinge));
    this.dyn(ink);
    this.named['portraitBody'] = body;
    this.use(
      'portrait',
      body,
      () => (this.portraitOpen ? 'Painting · close' : 'Painting of Big Sal'),
      () => {
        if (!State.flag('r1.portraitFound')) {
          State.setFlag('r1.portraitFound');
          this.game.ui.toast('The painting swings open like a door... there is a safe behind it!');
        }
        this.portraitOpen = !this.portraitOpen;
        State.setFlag('r1.portraitOpen', this.portraitOpen);
        AudioFX.squeak();
        const from = hinge.rotation.y / -1.9;
        const to = this.portraitOpen ? 1 : 0;
        tween(0.9, (k) => this.setPortrait(from + (to - from) * ease.inOut(k)));
      },
      { range: 3.4 },
    );

    // the wall safe
    const safe = P.makeSafe();
    safe.position.set(0, 2.0, Z0 + 0.012);
    this.add(safe);
    const sdoor = this.dyn(safe.userData.door as THREE.Group);
    sdoor.userData.bakeSelf = true;
    const swheel = this.dyn(safe.userData.wheel as THREE.Group);
    swheel.userData.bakeSelf = true;
    const sglow = safe.userData.glow as THREE.PointLight;
    this.setSafeDoor = (k) => {
      sdoor.rotation.y = k * 2.0;
      swheel.rotation.z = -k * 6;
      sglow.intensity = k * 0.45;
    };
    // loot
    const loot = new THREE.Group();
    const fy = safe.userData.floorY as number;
    for (const [x, z, n] of [
      [-0.16, -0.1, 9],
      [-0.1, -0.16, 6],
      [-0.19, -0.2, 10],
    ] as [number, number, number][]) {
      const st = P.makeChipStack(n);
      st.scale.setScalar(1.8);
      st.position.set(x, fy, z);
      loot.add(st);
    }
    const [cc, cg] = T.makeCanvas(256, 160);
    cg.fillStyle = '#f6efd8';
    cg.fillRect(0, 0, 256, 160);
    cg.strokeStyle = '#a3222f';
    cg.lineWidth = 8;
    cg.strokeRect(6, 6, 244, 148);
    'SWING'.split('').forEach((ch, i) => T.drawSymbol(cg, ch, 40 + i * 44, 86, 34));
    const card = plane(0.24, 0.15, new THREE.MeshStandardMaterial({ map: T.tex(cc), roughness: 0.7, side: THREE.DoubleSide }));
    card.position.set(0.08, fy + 0.085, -0.22);
    card.rotation.x = -0.35;
    loot.add(card);
    const clip = P.makePaper(0.16, 0.2, T.tex(T.newspaperCanvas()));
    clip.position.set(0.1, fy + 0.004, -0.08);
    clip.rotation.z = 0.3;
    loot.add(clip);
    safe.add(this.dyn(loot));
    this.named['safeLoot'] = loot;

    this.use(
      'safe',
      safe,
      () => (!State.isSolved('r1.safe') ? 'Wall safe · enter code' : State.flag('r1.safeLooted') ? 'Empty safe' : 'Safe · take everything'),
      () => {
        if (!State.isSolved('r1.safe')) {
          this.game.ui.openKeypad({
            title: 'WALL SAFE',
            length: 4,
            onSubmit: (code) => {
              if (code === PUZZLE_BY_ID['r1.safe'].solution) {
                this.game.puzzles.solve('r1.safe');
                return true;
              }
              AudioFX.safeBuzz();
              this.game.ui.say(State.isSolved('r1.portrait') ? 'Not it. Check the bottle pictures and the order.' : 'Bzzt! We need a clue. Sal must have written the code down somewhere.');
              return false;
            },
          });
        } else if (!State.flag('r1.safeLooted')) {
          State.setFlag('r1.safeLooted');
          loot.visible = false;
          const p = safe.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0, 0.2));
          this.game.giveChips(PUZZLE_BY_ID['r1.safe'].reward!.chips!, p);
          this.game.takeItem('decoder', undefined, true);
          this.game.takeItem('clipping', undefined, true);
          this.game.ui.say('25 chips, a decoder card and a newspaper clipping! Press Tab to look in your bag.');
          setTimeout(() => this.note('decoder'), 900);
        } else this.game.ui.toast('Nothing left but dust and one sad button.');
      },
      { range: 3.4, enabled: () => this.portraitOpen },
    );
    this.portraitCentre.set(0, PY, Z0 + 0.07);
  }

  // ------------------------------------------------------------------ liquor shelf
  private buildShelf() {
    const unit = P.makeShelfUnit(2.0, 2.15, 0.36, [0.45, 1.0, 1.58]);
    at(unit, X0 + 0.2, 0, 0.1, Math.PI / 2);
    this.add(unit);
    this.block(X0, X0 + 0.42, -0.95, 1.15);
    // the six clue bottles on the eye-level shelf
    const shapes: P.BottleShape[] = ['tall', 'square', 'round', 'flask', 'jug', 'tall'];
    SHELF_BOTTLES.forEach((b, i) => {
      const lab = T.tex(T.labelCanvas(b));
      const bot = P.makeBottle({ shape: shapes[i], height: 0.4, width: shapes[i] === 'tall' ? 0.095 : 0.085, glass: b.glass, label: lab });
      bot.position.set(-0.78 + i * 0.312, 1.02, 0.02);
      bot.rotation.y = (i % 2 ? 1 : -1) * 0.06;
      unit.add(sh(bot, true));
      this.use('bottle.' + b.id, bot, `${b.name} · look`, () => {
        AudioFX.clink();
        this.game.inspect.show({
          make: () => {
            const o = P.makeBottle({ shape: shapes[i], height: 0.4, width: shapes[i] === 'tall' ? 0.095 : 0.085, glass: b.glass, label: lab });
            o.position.y = -0.14;
            return o;
          },
          title: b.name,
          text: `<b>Bottled in ${b.year}.</b><br>${b.blurb}`,
          scale: 1.05,
        });
      });
    });
    // decor: upper shelf
    const cols = ['#3f8f5a', '#b5651d', '#7a2230', '#2f5b9c', '#c8922a', '#5b3a8c', '#3f8f5a'];
    for (let i = 0; i < 7; i++) {
      const s = (['tall', 'flask', 'tall', 'round', 'tall', 'square', 'jug'] as P.BottleShape[])[i];
      const bot = P.makeBottle({ shape: s, height: 0.26 + (i % 3) * 0.03, width: 0.065, glass: cols[i], labelColor: i % 2 ? '#efe2c0' : '#f7d9a0' });
      bot.position.set(-0.82 + i * 0.27 + (Math.random() - 0.5) * 0.04, 1.6, 0.0);
      unit.add(bot);
    }
    // lower shelf: glasses, a cocktail shaker, jugs
    for (let i = 0; i < 5; i++) {
      const gl = P.makeGlass(0.1, 0.038);
      gl.position.set(-0.8 + i * 0.11, 0.47, 0.05 - (i % 2) * 0.1);
      unit.add(gl);
    }
    const shaker = P.lathe(
      [
        [0, 0],
        [0.04, 0],
        [0.048, 0.16],
        [0.03, 0.2],
        [0.022, 0.24],
        [0, 0.245],
      ],
      M('#cfd4dc', 0.2, 1),
      18,
    );
    shaker.position.set(0.0, 0.47, 0.03);
    unit.add(shaker);
    for (let i = 0; i < 2; i++) {
      const jug = P.makeBottle({ shape: 'jug', height: 0.32, width: 0.13, glass: i ? '#8b5a2b' : '#6e3b1a', labelColor: '#efe2c0' });
      jug.position.set(0.4 + i * 0.34, 0.47, 0);
      unit.add(jug);
    }
    // on top: a hat box and a tiny trophy
    const box = cyl(0.2, 0.2, 0.16, M('#7d1f2b', 0.8), 24);
    box.position.set(-0.5, 2.27, 0);
    const lidb = cyl(0.21, 0.21, 0.04, M('#f2e6c8', 0.8), 24);
    lidb.position.set(-0.5, 2.36, 0);
    const trophy = P.lathe(
      [
        [0, 0],
        [0.06, 0],
        [0.06, 0.02],
        [0.015, 0.04],
        [0.015, 0.1],
        [0.07, 0.16],
        [0.08, 0.24],
        [0.07, 0.24],
        [0, 0.14],
      ],
      P.GOLD(),
      18,
    );
    trophy.position.set(0.45, 2.19, 0);
    unit.add(box, lidb, trophy);
    sh(unit);
    // a soft light so labels glint and read well
    const sl = new THREE.PointLight('#ffd9a0', 2.6, 2.6, 2);
    sl.position.set(X0 + 1.1, 1.75, 0.1);
    this.add(sl);
  }

  // ------------------------------------------------------------------ gramophone + chime bottles
  private buildMusicCorner() {
    // cabinet
    const cab = new THREE.Group();
    const body = rbox(0.95, 0.78, 0.5, P.WOOD(), 0.03);
    body.position.y = 0.44;
    const ctop = rbox(1.02, 0.05, 0.56, P.WOOD_DARK(), 0.02);
    ctop.position.y = 0.85;
    for (const sx of [-1, 1]) {
      const dr = rbox(0.4, 0.6, 0.03, P.WOOD_DARK(), 0.02);
      dr.position.set(sx * 0.22, 0.44, 0.25);
      const kn = sphere(0.02, P.BRASS(), 10);
      kn.position.set(sx * 0.06, 0.46, 0.275);
      cab.add(dr, kn);
      for (const sz of [-1, 1]) {
        const leg = cyl(0.03, 0.02, 0.08, P.WOOD_DARK(), 8);
        leg.position.set(sx * 0.4, 0.03, sz * 0.19);
        cab.add(leg);
      }
    }
    cab.add(body, ctop);
    at(cab, -1.05, 0, Z1 - 0.32, Math.PI);
    this.add(sh(cab));
    this.block(-1.6, -0.5, Z1 - 0.62, Z1);

    const gramo = (this.gramo = P.makeGramophone());
    gramo.scale.setScalar(1.25);
    at(gramo, -1.05, 0.875, Z1 - 0.32, Math.PI);
    this.add(gramo);
    const lbl = plane(0.22, 0.07, new THREE.MeshStandardMaterial({ map: T.tex(T.signCanvas('PLAY MY THEME', 384, 112, '#d9a441', '#3a2408')), roughness: 0.3, metalness: 0.7 }));
    lbl.position.set(0, 0.1, 0.232);
    gramo.add(lbl);
    this.dyn(gramo.userData.record, gramo.userData.arm, gramo.userData.crank);
    this.use(
      'gramophone',
      gramo,
      () => (State.flag('r1.recordPlaced') ? 'Gramophone · play' : State.has('record') ? 'Gramophone · put record on' : 'Gramophone'),
      () => {
        if (State.flag('r1.recordPlaced')) return this.playTheme();
        if (State.has('record')) {
          State.removeItem('record');
          State.setFlag('r1.recordPlaced');
          (gramo.userData.record as THREE.Object3D).visible = true;
          this.game.puzzles.solve('r1.record');
          AudioFX.needleDrop();
          setTimeout(() => this.playTheme(), 500);
          return;
        }
        this.note('gramoLabel');
      },
    );
    // record spin
    this.updaters.push((dt) => {
      if (this.gramoPlaying) {
        (gramo.userData.record as THREE.Object3D).rotation.y -= dt * 4.5;
        (gramo.userData.crank as THREE.Object3D).rotation.x += dt * 5;
      }
    });

    // bar cart with the five chime bottles
    const cart = P.makeBarCart();
    at(cart, 0.78, 0, Z1 - 0.3, Math.PI);
    this.add(cart);
    this.block(0.25, 1.32, Z1 - 0.58, Z1);
    const levels = [0.95, 0.78, 0.6, 0.42, 0.25];
    CHIME_COLORS.forEach((c, i) => {
      const b = P.makeBottle({ shape: 'tall', height: 0.36, width: 0.09, glass: '#e9f6ff', fill: levels[i], liquid: CHIME_HEX[c], cap: CHIME_HEX[c] });
      b.position.set(-0.36 + i * 0.18, cart.userData.topY, 0.02);
      // colour ring so each bottle is clearly its colour
      const ring = cyl(0.046, 0.046, 0.03, new THREE.MeshStandardMaterial({ color: CHIME_HEX[c], roughness: 0.4, emissive: new THREE.Color(CHIME_HEX[c]), emissiveIntensity: 0.5 }), 18, true);
      ring.position.y = 0.27;
      b.add(ring);
      cart.add(b);
      this.chimeBottles[c] = b;
      this.use('chime.' + c, b, `${c[0].toUpperCase() + c.slice(1)} bottle · tap`, () => this.tapChime(c), { range: 2.3 });
    });
    // little spoon + sign on the lower tray
    const sign = plane(0.5, 0.12, new THREE.MeshStandardMaterial({ map: T.tex(T.signCanvas('TAP ME, I SING', 512, 120, '#1c1b19', '#e3b341')), roughness: 0.6 }));
    sign.position.set(0, 0.36, 0.228);
    cart.add(sign);
    const bucket = cyl(0.09, 0.07, 0.16, M('#cfd4dc', 0.25, 1), 18);
    bucket.position.set(-0.22, 0.345, 0);
    const b2 = P.makeBottle({ shape: 'tall', height: 0.3, width: 0.07, glass: '#2f5b4a', labelColor: '#f7d9a0' });
    b2.position.set(-0.22, 0.3, 0);
    b2.rotation.z = 0.25;
    cart.add(sh(bucket), b2);
    const cl = new THREE.PointLight('#fff0d0', 1.8, 2.2, 2);
    cl.position.set(0.78, 1.7, Z1 - 0.9);
    this.add(cl);

    // wall clock above
    const clock = P.makeWallClock(T.tex(T.clockFaceCanvas()));
    at(clock, 0.78, 2.3, Z1 - 0.04, Math.PI);
    this.dyn(clock.userData.hour, clock.userData.min, clock.userData.pend);
    this.add(clock);
    this.updaters.push((_dt, t) => {
      (clock.userData.pend as THREE.Object3D).rotation.z = Math.sin(t * 3.1) * 0.35;
      (clock.userData.min as THREE.Object3D).rotation.z = -t * 0.02 - 4.4;
      (clock.userData.hour as THREE.Object3D).rotation.z = -3.9;
    });
    this.use('clock', clock, 'Clock', () => this.game.ui.say('Tick tock! The gang is at dinner. They always have three desserts, so we have time.'));
  }

  private playTheme() {
    if (this.gramoPlaying) return;
    const seq = PUZZLE_BY_ID['r1.melody'].solution as string[];
    const hornMat = this.gramo.userData.hornMat as THREE.MeshStandardMaterial;
    const light = this.gramo.userData.light as THREE.PointLight;
    const arm = this.gramo.userData.arm as THREE.Object3D;
    this.gramoPlaying = true;
    this.chimeProgress = 0;
    State.setFlag('r1.heardTheme');
    AudioFX.init();
    AudioFX.duckMusic(seq.length * 0.62 + 1.2);
    AudioFX.crackle(seq.length * 0.62 + 1);
    tween(0.4, (k) => (arm.rotation.y = -0.2 + 0.75 * ease.out(k)));
    const step = 0.62;
    seq.forEach((c, i) => {
      AudioFX.gramoNote(c, 0.5 + i * step, 0.46);
      setTimeout(
        () => {
          const col = new THREE.Color(CHIME_HEX[c]);
          hornMat.emissive.copy(col);
          light.color.copy(col);
          this.game.ui.noteFlash(c, i, seq.length);
          tween(0.5, (k) => {
            hornMat.emissiveIntensity = 0.85 * (1 - k);
            light.intensity = 9 * (1 - k);
          });
          const s0 = 1.25;
          tween(0.25, (k) => this.gramo.scale.setScalar(s0 * (1 + 0.035 * Math.sin(Math.PI * k))));
        },
        (0.5 + i * step) * 1000,
      );
    });
    setTimeout(
      () => {
        this.gramoPlaying = false;
        tween(0.4, (k) => (arm.rotation.y = 0.55 - 0.75 * ease.out(k)));
        this.game.ui.noteFlash(null, 0, 0);
        if (!State.isSolved('r1.melody') && !State.flag('r1.themeTip')) {
          State.setFlag('r1.themeTip');
          this.game.ui.say("That's Big Sal's Theme! Six notes. Those bottles on the cart make the same sounds...");
        }
      },
      (0.5 + seq.length * step + 0.4) * 1000,
    );
  }

  private tapChime(c: string) {
    const b = this.chimeBottles[c];
    AudioFX.chime(c);
    // wobble + glow
    tween(0.5, (k) => {
      b.rotation.z = Math.sin(k * Math.PI * 4) * 0.09 * (1 - k);
      b.position.y = (this.named['cartTop']?.position.y ?? 0.875) + Math.sin(Math.PI * Math.min(1, k * 2)) * 0.015;
    });
    const p = b.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.42, 0));
    this.game.sparkles.burst(p, 5, new THREE.Color(CHIME_HEX[c]).getHex(), 0.6, 0.05);
    if (State.isSolved('r1.melody')) return;
    const seq = PUZZLE_BY_ID['r1.melody'].solution as string[];
    if (c === seq[this.chimeProgress]) {
      this.chimeProgress++;
      this.game.ui.noteProgress(this.chimeProgress, seq.length);
      if (this.chimeProgress === seq.length) {
        this.chimeProgress = 0;
        setTimeout(() => {
          this.game.puzzles.solve('r1.melody');
          this.game.ui.noteProgress(0, seq.length);
        }, 700);
      }
    } else {
      const had = this.chimeProgress;
      this.chimeProgress = c === seq[0] ? 1 : 0;
      this.game.ui.noteProgress(this.chimeProgress, seq.length);
      if (had >= 2) {
        setTimeout(() => AudioFX.wahwah(), 250);
        this.game.ui.say(State.flag('r1.heardTheme') ? 'Nope! Listen to the gramophone again.' : 'Pretty! But what tune should we play?');
      }
    }
  }

  // ------------------------------------------------------------------ crates
  private buildCrates() {
    const c1 = P.makeCrate(0.62, T.tex(T.crateStampCanvas('FRAGILE\nSODA POP', 'cherry')));
    at(c1, X0 + 0.42, 0, Z1 - 0.42, 0.06);
    const c2 = P.makeCrate(0.62, T.tex(T.crateStampCanvas('TOTALLY\nNOT HOOCH')));
    at(c2, X0 + 1.1, 0, Z1 - 0.4, -0.05);
    c2.rotation.y = Math.PI - 0.05;
    const c3 = P.makeCrate(0.55, T.tex(T.crateStampCanvas('THIS SIDE UP', 'moon')));
    at(c3, X0 + 0.5, 0.63, Z1 - 0.44, 0.3);
    c3.rotation.y = Math.PI / 2 + 0.2;
    this.add(sh(c1)), this.add(sh(c2)), this.add(sh(c3));
    // bottle necks poking out of the top of c2
    for (let i = 0; i < 6; i++) {
      const b = P.makeBottle({ shape: 'tall', height: 0.3, width: 0.06, glass: ['#3f8f5a', '#b5651d', '#7a2230'][i % 3], cap: '#c9a26a' });
      b.position.set(X0 + 0.92 + (i % 3) * 0.17, 0.45, Z1 - 0.52 + Math.floor(i / 3) * 0.2);
      this.add(b);
    }
    // the music crate: lid lifts, record inside
    const mc = P.makeCrate(0.56, T.tex(T.crateStampCanvas("SAL'S\nTUNES", 'note')));
    at(mc, X0 + 1.85, 0, Z1 - 0.95, 0);
    mc.rotation.y = Math.PI + 0.35;
    this.add(sh(mc));
    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.57, -0.28);
    const lid = rbox(0.6, 0.04, 0.6, P.WOOD_LIGHT(), 0.012, 1);
    lid.position.set(0, 0.0, 0.29);
    const lidStamp = plane(0.34, 0.34, new THREE.MeshStandardMaterial({ map: T.tex(T.crateStampCanvas("SAL'S\nTUNES", 'note')), roughness: 0.85 }));
    lidStamp.rotation.x = -Math.PI / 2;
    lidStamp.position.set(0, 0.022, 0.29);
    lidPivot.add(lid, lidStamp);
    mc.add(sh(this.dyn(lidPivot)));
    this.setCrateLid = (k) => (lidPivot.rotation.x = -k * 1.25);
    // straw + record
    const straw = rbox(0.5, 0.06, 0.5, M('#d9b45a', 1), 0.02, 1);
    straw.position.y = 0.5;
    mc.add(straw);
    const rec = P.makeRecord();
    rec.position.set(0, 0.56, 0.02);
    rec.rotation.set(0.12, 0, 0.06);
    rec.scale.setScalar(1.3);
    mc.add(this.dyn(rec));
    this.named['recordObj'] = rec;
    this.block(X0, X0 + 1.5, Z1 - 0.78, Z1);
    this.block(X0 + 1.5, X0 + 2.2, Z1 - 1.3, Z1 - 0.6);
    this.use(
      'crate',
      mc,
      () => (!State.flag('r1.crateOpen') ? "Crate: Sal's Tunes · open" : rec.visible ? 'Record · take' : 'Empty crate'),
      () => {
        if (!State.flag('r1.crateOpen')) {
          State.setFlag('r1.crateOpen');
          AudioFX.crate();
          tween(0.7, (k) => this.setCrateLid(ease.bounce(k)));
          this.game.ui.toast('The lid pops up. There is a record in the straw!');
        } else if (rec.visible) {
          rec.visible = false;
          this.game.takeItem('record', "A record: \"Big Sal's Theme (sung by Big Sal)\". Oh dear.");
        } else this.game.ui.toast('Just straw. It tickles.');
      },
    );
  }

  // ------------------------------------------------------------------ east wall: cork board + exit door
  private buildEastWall() {
    // cork board
    const board = new THREE.Group();
    const BW = 1.7,
      BH = 1.15;
    const cork = plane(BW, BH, new THREE.MeshStandardMaterial({ map: T.tex(T.corkTexture(), { repeat: [2, 1.4] }), roughness: 1 }));
    const fr = P.makeFrame(BW, BH, 0.06, P.WOOD_DARK(), 0.05);
    board.add(cork, sh(fr));
    const pin = (x: number, y: number, col: string) => {
      const p = sphere(0.014, M(col, 0.3), 8);
      p.position.set(x, y, 0.014);
      p.castShadow = false;
      board.add(p);
    };
    const paper = (id: string, label: string, canvas: HTMLCanvasElement, w: number, h: number, x: number, y: number, rot: number, pinCol: string) => {
      const t = T.tex(canvas);
      const p = plane(w, h, new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.12 }));
      p.position.set(x, y, 0.008 + Math.random() * 0.004);
      p.rotation.z = rot;
      board.add(p);
      pin(x, y + h / 2 - 0.03, pinCol);
      this.use(id, p, label, () => {
        AudioFX.paper();
        this.note(id);
      });
      return p;
    };
    paper('posterSal', 'Wanted poster · read', T.wantedPosterCanvas('"BIG SAL" MORETTI', 'Hat crimes. Loud singing.', 'REWARD $500', { cigar: true }), 0.42, 0.58, -0.58, 0.2, -0.04, '#c2283a');
    paper('posterLou', 'Wanted poster · read', T.wantedPosterCanvas('"LUCKY" LOU', 'Unlucky. Tells secrets.', 'REWARD $50', { skin: '#e8c39a', hat: '#2f5b4a', suit: '#4a3a2a', moustache: 'thin', band: '#f2e6c8', smirk: false }), 0.36, 0.5, -0.14, -0.24, 0.07, '#2f5b9c');
    paper('newspaper', 'Newspaper · read', T.newspaperCanvas(), 0.44, 0.55, 0.52, 0.24, 0.05, '#2f8f5a');
    paper('coded', "Tonight's password · read", T.codedNoteCanvas(PUZZLE_BY_ID['r1.door'].solution as string), 0.5, 0.33, -0.08, 0.34, -0.03, '#e3b341');
    paper('memoRosa', "Mama Rosa's memo · read", T.memoCanvas(['BOYS!', 'Dinner at 7. Nobody is late.', 'Lou: the password is NOT "password".'], '#f6f0c2', '- Mama'), 0.34, 0.34, 0.44, -0.33, -0.06, '#c2283a');
    // red string between things, like a proper plan board
    const str = cyl(0.003, 0.003, 0.62, M('#c2283a', 0.8), 4);
    str.rotation.z = 1.1;
    str.position.set(0.2, 0.3, 0.016);
    board.add(str);
    at(board, X1 - 0.04, 1.62, -1.75, -Math.PI / 2);
    this.add(board);
    const bl = new THREE.SpotLight('#ffe0b0', 7, 4.5, 0.62, 0.8, 1.5);
    bl.position.set(X1 - 1.4, 2.9, -1.75);
    bl.target.position.set(X1, 1.5, -1.75);
    this.add(bl), this.add(bl.target);

    // exit door (hinge at z = 0.3)
    const hinge = new THREE.Group();
    hinge.position.set(X1 + 0.02, 0, 0.3);
    const slab = rbox(0.07, 2.12, 1.0, M('#234a3e', 0.5), 0.02);
    slab.position.set(0, 1.06, 0.5);
    hinge.add(slab);
    for (const [y, hh] of [
      [1.62, 0.7],
      [0.62, 0.85],
    ]) {
      const panel = rbox(0.03, hh, 0.74, M('#2b5c4d', 0.45), 0.02);
      panel.position.set(-0.035, y, 0.5);
      hinge.add(panel);
    }
    // peephole slot
    const peep = rbox(0.03, 0.07, 0.26, P.DARK_METAL(), 0.01, 1);
    peep.position.set(-0.05, 1.62, 0.5);
    const peepFrame = rbox(0.025, 0.11, 0.32, P.BRASS(), 0.012, 1);
    peepFrame.position.set(-0.042, 1.62, 0.5);
    hinge.add(peepFrame, this.dyn(peep));
    this.named['peep'] = peep;
    // letter lock: brass plate with five drums
    const plate = rbox(0.03, 0.2, 0.62, P.BRASS(), 0.015, 2);
    plate.position.set(-0.05, 1.18, 0.5);
    hinge.add(plate);
    for (let i = 0; i < 5; i++) {
      const [lc, lg] = T.makeCanvas(64, 64);
      const mat = new THREE.MeshStandardMaterial({ map: T.tex(lc), roughness: 0.5 });
      const drum = rbox(0.03, 0.11, 0.095, mat, 0.012, 2);
      drum.position.set(-0.065, 1.18, 0.5 + (i - 2) * 0.112);
      drum.userData = { canvas: lc, ctx: lg };
      hinge.add(drum);
      this.doorLetters.push(drum);
    }
    this.paintDoorLetters('?????');
    const knob = sphere(0.045, P.BRASS(), 14);
    knob.position.set(-0.08, 1.0, 0.88);
    hinge.add(knob);
    sh(hinge);
    this.add(hinge);
    this.setDoor = (k) => (hinge.rotation.y = k * 1.75);
    this.use(
      'door',
      hinge,
      () => (State.isSolved('r1.door') ? 'To the casino' : 'Locked door · enter password'),
      () => {
        if (State.isSolved('r1.door')) return;
        this.game.ui.openLetterLock({
          title: "WHAT'S THE PASSWORD?",
          length: 5,
          showCoded: State.data.notesRead.includes('coded'),
          showDecoder: State.has('decoder'),
          onSubmit: (word) => {
            if (word === PUZZLE_BY_ID['r1.door'].solution) {
              this.paintDoorLetters(word);
              this.game.puzzles.solve('r1.door');
              return true;
            }
            AudioFX.peephole();
            const p0 = peep.position.x;
            tween(0.5, (k) => (peep.position.x = p0 + Math.sin(Math.PI * k) * 0.03));
            this.game.ui.say('A voice behind the door: "Wrong password, pal." ... Wait, that was a recording!');
            return false;
          },
        });
      },
    );
    // neon sign over the door
    const [nc, ng] = T.makeCanvas(512, 160);
    ng.clearRect(0, 0, 512, 160);
    ng.font = `92px ${T.FONT_DECO}`;
    ng.textAlign = 'center';
    ng.textBaseline = 'middle';
    ng.shadowColor = '#ff3b4b';
    ng.shadowBlur = 22;
    ng.fillStyle = '#ffd0d4';
    ng.fillText('CASINO', 256, 84);
    ng.strokeStyle = '#ff3b4b';
    ng.lineWidth = 3;
    ng.strokeText('CASINO', 256, 84);
    const neonTex = T.tex(nc);
    const neonMat = new THREE.MeshBasicMaterial({ map: neonTex, transparent: true, color: new THREE.Color(2.4, 0.9, 1.0), depthWrite: false });
    const neon = plane(1.0, 0.31, neonMat);
    at(neon, X1 - 0.06, 2.58, 0.8, -Math.PI / 2);
    this.add(neon);
    const nBack = rbox(0.04, 0.42, 1.12, M('#151318', 0.8), 0.02);
    nBack.position.set(X1 - 0.03, 2.58, 0.8);
    this.add(nBack);
    const nl = new THREE.PointLight('#ff3b4b', 3.5, 3.2, 2);
    nl.position.set(X1 - 0.4, 2.55, 0.8);
    this.add(nl);
    this.updaters.push((_dt, t) => {
      const flick = Math.sin(t * 2.2) > -0.93 ? 1 : 0.25 + 0.4 * Math.random();
      neonMat.color.setRGB(2.4 * flick, 0.9 * flick, 1.0 * flick);
      nl.intensity = 3.5 * flick;
    });
    // casino glow in the corridor (visible once the door opens)
    const cg1 = new THREE.PointLight('#38ff9a', 0, 5, 1.6);
    cg1.position.set(X1 + 1.2, 1.4, 0.8);
    this.add(cg1);
    this.named['corridorGlow'] = cg1;
    const [ac, ag] = T.makeCanvas(512, 256);
    ag.fillStyle = '#0e1513';
    ag.fillRect(0, 0, 512, 256);
    ag.font = `64px ${T.FONT_DECO}`;
    ag.textAlign = 'center';
    ag.shadowColor = '#38ff9a';
    ag.shadowBlur = 24;
    ag.fillStyle = '#d6ffe9';
    ag.fillText('THIS WAY', 256, 100);
    ag.fillText('TO LOSE →', 256, 190);
    const arrow = plane(1.1, 0.55, new THREE.MeshBasicMaterial({ map: T.tex(ac), color: new THREE.Color(1.6, 2.2, 1.8) }));
    at(arrow, X1 + 1.74, 1.55, 0.8, -Math.PI / 2);
    this.add(arrow);
  }

  private paintDoorLetters(word: string) {
    this.doorLetters.forEach((d, i) => {
      const g = d.userData.ctx as CanvasRenderingContext2D;
      g.fillStyle = '#f3e9cf';
      g.fillRect(0, 0, 64, 64);
      g.fillStyle = '#2a1710';
      g.font = `bold 46px ${T.FONT_UI}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(word[i] ?? '?', 32, 35);
      ((d.material as THREE.MeshStandardMaterial).map as THREE.Texture).needsUpdate = true;
    });
  }

  // ------------------------------------------------------------------ decor
  private buildDecor() {
    // rug
    const rug = plane(3.6, 2.7, new THREE.MeshStandardMaterial({ map: T.tex(T.rugTexture()), roughness: 0.95 }));
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.006, 0.35);
    this.add(rug);

    // reading corner: armchair in the moonbeam, side table, ashtray with a smoking cigar
    const arm = P.makeArmchair();
    at(arm, X0 + 0.75, 0, Z0 + 0.8, 0.75);
    this.add(arm);
    const st = P.makeSideTable(0.56, 0.26);
    at(st, X0 + 1.55, 0, Z0 + 0.62, 0);
    this.add(st);
    const ash = P.makeAshtray();
    at(ash, X0 + 1.55, 0.58, Z0 + 0.62, 2);
    this.add(ash);
    const glass = P.makeGlass(0.1, 0.04);
    at(glass, X0 + 1.42, 0.58, Z0 + 0.74, 0);
    this.add(glass);
    this.block(X0, X0 + 1.82, Z0, Z0 + 1.3);
    this.named['ashPos'] = ash;

    // coat rack with far too many hats
    const rack = P.makeCoatRack();
    at(rack, X1 - 0.5, 0, Z0 + 0.5, 0.4);
    this.add(rack);
    this.block(X1 - 0.85, X1, Z0, Z0 + 0.85);
    this.use('rack', rack, 'Hats. So many hats.', () => this.game.ui.say('Squawk! Sal has 47 hats. And he STILL stole one more.'));

    // hat shelf on the north wall
    const hs = new THREE.Group();
    const shelf = rbox(1.1, 0.05, 0.3, P.WOOD(), 0.02);
    hs.add(shelf);
    [
      ['#b58349', '#5a1620'],
      ['#22232e', '#c2283a'],
      ['#6b1f2a', '#e3b341'],
    ].forEach(([c, b], i) => {
      const h = P.makeFedora(c, b, 1.0);
      h.position.set(-0.36 + i * 0.36, 0.03, 0.02);
      h.rotation.y = 0.3 - i * 0.3;
      hs.add(h);
    });
    const hsSign = plane(0.52, 0.13, new THREE.MeshStandardMaterial({ map: T.tex(T.signCanvas('DO NOT TOUCH MY HATS', 640, 150, '#f3e9cf', '#a3222f')), roughness: 0.8 }));
    hsSign.position.set(0, -0.14, 0.01);
    hs.add(hsSign);
    at(hs, 2.55, 1.9, Z0 + 0.17, 0);
    this.add(sh(hs));
    this.use('hatSign', hs, 'Hat shelf · read sign', () => this.note('hatSign'));

    // "employee of the month" frame
    const aw = new THREE.Group();
    const [ec, eg] = T.makeCanvas(384, 480);
    eg.fillStyle = '#f3e9cf';
    eg.fillRect(0, 0, 384, 480);
    T.drawMug(eg, 192, 250, 250, { cigar: false, wink: true });
    eg.fillStyle = '#2a1710';
    eg.font = `30px ${T.FONT_DECO}`;
    eg.textAlign = 'center';
    eg.fillText('EMPLOYEE', 192, 48);
    eg.fillText('OF THE MONTH', 192, 84);
    eg.fillStyle = '#a3222f';
    eg.fillText('(AGAIN)', 192, 456);
    const awT = T.tex(ec);
    aw.add(plane(0.48, 0.6, new THREE.MeshStandardMaterial({ map: awT, roughness: 0.7, emissive: '#fff', emissiveMap: awT, emissiveIntensity: 0.1 })), sh(P.makeFrame(0.48, 0.6, 0.045, P.WOOD_DARK(), 0.04)));
    at(aw, -2.35, 1.85, Z0 + 0.04, 0);
    this.add(aw);
    this.use('award', aw, 'Award · read', () => this.note('award'), { range: 3.2 });

    // the door you came through (south wall), no handle
    const bd = new THREE.Group();
    const bslab = rbox(1.0, 2.1, 0.06, M('#3a2418', 0.6), 0.02);
    bslab.position.y = 1.05;
    bd.add(bslab);
    for (const y of [0.5, 1.05, 1.6]) {
      const plank = rbox(1.25, 0.14, 0.04, P.WOOD_LIGHT(), 0.015, 1);
      plank.position.set(0, y, 0.05);
      plank.rotation.z = (y - 1.05) * 0.18;
      bd.add(plank);
    }
    const bf = P.makeFrame(1.0, 2.1, 0.1, P.WOOD_DARK(), 0.1);
    bf.position.y = 1.05;
    bd.add(bf);
    at(bd, 2.7, 0, Z1 - 0.03, Math.PI);
    this.add(sh(bd));
    this.use('backDoor', bd, 'The door you came through', () => this.note('backDoor'));

    // barrels + plant in the south-east corner
    const b1 = P.makeBarrel();
    at(b1, X1 - 0.45, 0, Z1 - 0.45, 0);
    const b2 = P.makeBarrel(0.28, 0.75);
    at(b2, X1 - 0.42, 0, Z1 - 1.12, 0.5);
    this.add(sh(b1)), this.add(sh(b2));
    const lantern = P.makeBottle({ shape: 'jug', height: 0.3, width: 0.12, glass: '#8b5a2b', labelColor: '#efe2c0' });
    at(lantern, X1 - 0.45, 0.85, Z1 - 0.45, 0);
    this.add(sh(lantern));
    this.block(X1 - 0.82, X1, Z1 - 1.45, Z1);
    const plant = P.makePlant();
    plant.scale.setScalar(1.25);
    at(plant, 1.8, 0, Z1 - 0.35, 0);
    this.add(plant);
    this.block(1.55, 2.05, Z1 - 0.6, Z1);

    // bonus secret-ink doodles for curious players with the violet light
    const doodle = (text: string[], w: number, h: number, x: number, y: number, z: number, ry: number) => {
      const [c, g] = T.makeCanvas(512, Math.round((512 * h) / w));
      g.fillStyle = '#fff';
      g.shadowColor = '#fff';
      g.shadowBlur = 12;
      g.font = `52px ${T.FONT_TYPE}`;
      g.textAlign = 'center';
      text.forEach((l, i) => g.fillText(l, 256, 70 + i * 64));
      const m = plane(w, h, this.game.makeInkMaterial(T.tex(c)));
      at(m, x, y, z, ry);
      m.renderOrder = 3;
      this.add(m);
    };
    doodle(['LOU WAS HERE', '(sorry Mama)'], 1.0, 0.35, 2.7, 2.45, Z1 - 0.02, Math.PI);
    doodle(['HATS: 47', 'SOON: 48 !!!'], 0.9, 0.32, 2.55, 2.45, Z0 + 0.02, 0);
    doodle(['PARROT = SNITCH?'], 1.1, 0.2, X0 + 0.02, 2.5, 0.1, Math.PI / 2);
  }

  // ------------------------------------------------------------------ Pistachio
  private buildParrot() {
    const perch = P.makePerch(1.22);
    at(perch, 1.72, 0, -1.55, 0.5);
    this.add(perch);
    this.block(1.58, 1.86, -1.69, -1.41);
    const parrot = (this.parrot = P.makeParrot());
    parrot.scale.setScalar(1.35);
    parrot.position.set(1.72, 1.235, -1.55);
    this.dyn(parrot);
    this.add(parrot);
    this.use('parrot', parrot, 'Pistachio · ask for a hint (H)', () => this.game.hint(), { range: 3 });
    const head = parrot.userData.head as THREE.Object3D;
    const wings = parrot.userData.wings as THREE.Object3D[];
    const tmp = new THREE.Vector3();
    this.updaters.push((dt, t) => {
      // face the player, bob, blink-ish head tilts
      tmp.copy(this.game.player.pos).sub(parrot.position);
      const want = Math.atan2(tmp.x, tmp.z);
      let d = want - parrot.rotation.y;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      parrot.rotation.y += d * Math.min(1, dt * 3);
      parrot.position.y = 1.235 + Math.abs(Math.sin(t * 2.2)) * 0.012;
      head.rotation.z = Math.sin(t * 0.7) * 0.18;
      head.rotation.x = Math.sin(t * 1.3) * 0.06;
      this.parrotTalk = Math.max(0, this.parrotTalk - dt);
      const talk = this.parrotTalk > 0 ? 1 : 0;
      head.position.y = 0.235 + talk * Math.abs(Math.sin(t * 18)) * 0.02;
      wings.forEach((w, i) => (w.rotation.z = (i ? 1 : -1) * (0.12 + talk * (0.5 + 0.5 * Math.sin(t * 22)) * 0.9)));
    });
  }
  onParrotTalk(seconds: number) {
    this.parrotTalk = seconds;
  }

  // ------------------------------------------------------------------ atmosphere
  private buildAtmosphere() {
    const ps = this.game.rend.particleScale;
    // haze drifting through the moonbeam
    const haze = new Smoke({ count: Math.round(26 * ps) + 4, origin: new THREE.Vector3(-2.75, 1.5, -1.95), spread: new THREE.Vector3(2.0, 2.0, 1.1), rise: 0.03, size: [0.6, 1.3], life: [7, 13], color: 0xb9cdf5, opacity: 0.085, drift: new THREE.Vector3(0.03, 0, 0.015) });
    this.add(haze.group);
    // warm haze under the lamp
    const haze2 = new Smoke({ count: Math.round(16 * ps) + 3, origin: new THREE.Vector3(0, 2.15, -0.2), spread: new THREE.Vector3(3.5, 0.7, 3), rise: 0.01, size: [1.0, 1.8], life: [9, 16], color: 0xffc58a, opacity: 0.05 });
    this.add(haze2.group);
    // thin curls from the two cigars
    const curl = (p: THREE.Vector3) => {
      const s = new Smoke({ count: Math.round(10 * ps) + 3, origin: p, spread: new THREE.Vector3(0.02, 0.02, 0.02), rise: 0.2, size: [0.05, 0.12], life: [2.5, 4.5], color: 0xe8e6f0, opacity: 0.28 });
      this.add(s.group);
      return s;
    };
    const s1 = curl(new THREE.Vector3(X0 + 1.5, 0.66, Z0 + 0.6));
    const s2 = curl(new THREE.Vector3(0.42, 0.87, -2.1));
    const dust = new Dust(Math.round(220 * ps), new THREE.Vector3(-3.6, 0.3, -3.2), new THREE.Vector3(-0.8, 2.9, -0.6), 0xcfe0ff, 0.022);
    this.add(dust.points);
    const dust2 = new Dust(Math.round(160 * ps), new THREE.Vector3(-1.8, 0.8, -1.8), new THREE.Vector3(1.8, 2.5, 1.8), 0xffd9a0, 0.018);
    this.add(dust2.points);
    this.updaters.push((dt, t) => {
      haze.update(dt);
      haze2.update(dt);
      s1.update(dt);
      s2.update(dt);
      dust.update(t);
      dust2.update(t);
    });
  }

  // ------------------------------------------------------------------ puzzle events
  onSolved(id: string, instant = false) {
    if (instant) return this.sync();
    const g = this.game;
    switch (id) {
      case 'r1.record':
        break;
      case 'r1.melody': {
        AudioFX.solved();
        AudioFX.drawer();
        tween(0.9, (k) => this.setDrawer(ease.back(k)));
        const p = this.named['drawer'].getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.05, 0.35));
        setTimeout(() => g.sparkles.burst(p, 36, 0xffd76a, 1.5), 300);
        g.ui.say('Click! A secret drawer popped out of the desk. Go look!');
        break;
      }
      case 'r1.portrait': {
        AudioFX.solved();
        g.sparkles.burst(this.portraitCentre.clone().add(new THREE.Vector3(0, 0, 0.2)), 30, 0xb98cff, 1.2, 0.8);
        g.ui.say('Secret ink! Four pictures in a row... I saw those pictures on the bottles on the shelf!');
        break;
      }
      case 'r1.safe': {
        AudioFX.safeOpen();
        if (!this.portraitOpen) {
          this.portraitOpen = true;
          this.setPortrait(1);
        }
        tween(1.1, (k) => this.setSafeDoor(ease.inOut(k)), undefined, 0.45);
        setTimeout(() => g.sparkles.burst(new THREE.Vector3(0, 2.0, Z0 + 0.3), 50, 0xffd76a, 1.8, 0.3), 700);
        g.ui.say('Ka-chunk! The safe is open. Grab the loot!');
        break;
      }
      case 'r1.door': {
        AudioFX.doorOpen();
        setTimeout(() => AudioFX.roomUnlock(), 350);
        tween(1.6, (k) => this.setDoor(ease.inOut(k)), undefined, 0.3);
        const glow = this.named['corridorGlow'] as THREE.PointLight;
        tween(1.6, (k) => (glow.intensity = 14 * k), undefined, 0.3);
        const dp = new THREE.Vector3(X1 - 0.2, 1.3, 0.8);
        for (let i = 0; i < 4; i++) setTimeout(() => g.sparkles.burst(dp.clone().add(new THREE.Vector3(0, (i - 1.5) * 0.5, 0)), 28, i % 2 ? 0x7dffb5 : 0xffd76a, 2.0, 0.6), 400 + i * 220);
        this.openDoorway();
        g.ui.say('TANGO! The door is open. Chips ahoy! Walk on through, detective.');
        break;
      }
    }
  }

  private openDoorway() {
    const p = this.game.player;
    p.bounds = { minX: X0, maxX: X1 + 1.5, minZ: Z0, maxZ: Z1 };
    if (!this.colliders.some((c) => c.minX === X1 && c.minZ === Z0)) {
      this.colliders.push({ minX: X1 - 0.02, maxX: X1 + 2, minZ: Z0, maxZ: 0.36 });
      this.colliders.push({ minX: X1 - 0.02, maxX: X1 + 2, minZ: 1.24, maxZ: Z1 });
    }
  }

  /** Put every stateful object where the save says it should be (no animation). */
  sync() {
    const s = State;
    this.setDrawer(s.isSolved('r1.melody') ? 1 : 0);
    this.portraitOpen = s.flag('r1.portraitOpen') || s.isSolved('r1.safe');
    this.setPortrait(this.portraitOpen ? 1 : 0);
    this.setSafeDoor(s.isSolved('r1.safe') ? 1 : 0);
    this.setDoor(s.isSolved('r1.door') ? 1 : 0);
    this.setCrateLid(s.flag('r1.crateOpen') ? 1 : 0);
    this.setHumidor(s.flag('r1.humidorOpen') ? 1 : 0);
    const recordGone = s.has('record') || s.flag('r1.recordPlaced');
    this.named['recordObj'].visible = !recordGone;
    (this.gramo.userData.record as THREE.Object3D).visible = s.flag('r1.recordPlaced');
    this.named['lensObj'].visible = !(s.has('lens') || s.flag('uv'));
    this.named['diaryObj'].visible = !s.has('diary');
    this.named['safeLoot'].visible = !s.flag('r1.safeLooted');
    this.named['humChips'].visible = !s.data.hiddenChipsFound.includes('r1.humidor');
    (this.named['corridorGlow'] as THREE.PointLight).intensity = s.isSolved('r1.door') ? 14 : 0;
    this.game.player.bounds = { minX: X0, maxX: X1, minZ: Z0, maxZ: Z1 };
    if (s.isSolved('r1.door')) {
      this.paintDoorLetters(PUZZLE_BY_ID['r1.door'].solution as string);
      this.openDoorway();
    } else this.paintDoorLetters('?????');
    this.completed = false;
  }

  // ------------------------------------------------------------------ per-frame
  update(dt: number, t: number) {
    for (const u of this.updaters) u(dt, t);
    this.exitGlow.intensity = 1.4 + Math.sin(t * 1.7) * 0.5;

    // secret ink: has the violet light been on the portrait long enough?
    const fl = this.game.flash;
    this.uvAimed = false;
    if (fl.on && fl.uv && !this.portraitOpen) {
      const cam = this.game.rend.camera;
      const to = this.portraitCentre.clone().sub(cam.position);
      const dist = to.length();
      const fwd = cam.getWorldDirection(new THREE.Vector3());
      this.uvAimed = dist < 5.5 && fwd.dot(to.normalize()) > 0.93;
    }
    if (this.uvAimed && !State.isSolved('r1.portrait')) {
      if (this.uvHold === 0) AudioFX.uvHum();
      this.uvHold += dt;
      if (this.uvHold > 1.1) this.game.puzzles.solve('r1.portrait');
    } else this.uvHold = 0;

    // walked through the open door?
    if (!this.completed && State.isSolved('r1.door') && this.game.player.pos.x > X1 + 0.75) {
      this.completed = true;
      this.game.completeRoom(1);
    }
  }
}
