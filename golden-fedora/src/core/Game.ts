import * as THREE from 'three';
import { Renderer } from '../engine/Renderer';
import { Player } from '../engine/Player';
import { Interaction } from '../engine/Interaction';
import { Inspect } from '../engine/Inspect';
import { UI } from '../ui/UI';
import { PuzzleManager } from '../puzzles/PuzzleManager';
import { PUZZLES } from '../puzzles/config';
import { Sparkles, updateTweens } from '../art/fx';
import { AudioFX } from '../audio/AudioEngine';
import { State } from './State';
import { Room1Office } from '../rooms/Room1Office';
import { itemName } from '../inventory/items';
import { setRecordLabel } from '../art/props';
import { recordLabelCanvas, tex } from '../art/textures';

export type Mode = 'menu' | 'play' | 'modal' | 'pause';

export class Game {
  rend: Renderer;
  player: Player;
  interaction: Interaction;
  inspect: Inspect;
  ui: UI;
  puzzles = new PuzzleManager();
  sparkles = new Sparkles();
  room!: Room1Office;
  mode: Mode = 'menu';
  inGame = false;
  flash = { on: false, uv: false };
  time = 0;
  fps = 60;
  private flashLight: THREE.SpotLight;
  private uvUniforms = { uLightPos: { value: new THREE.Vector3() }, uLightDir: { value: new THREE.Vector3(0, 0, -1) }, uOn: { value: 0 } };
  private mouse = new THREE.Vector2(0, 0);
  private mousePx = { x: 0, y: 0 };
  private pauseAt = 0;
  private saveAcc = 0;
  private last = performance.now();

  constructor(private canvas: HTMLCanvasElement) {
    this.rend = new Renderer(canvas);
    this.player = new Player(this.rend.camera, canvas);
    this.interaction = new Interaction(this.rend.camera);
    this.ui = new UI(this);
    this.inspect = new Inspect(this.rend, this.ui.inspectSurface);
    this.inspect.onOpen = (o) => this.ui.showInspect(o.title, o.text, () => this.inspect.close());
    setRecordLabel(tex(recordLabelCanvas()));

    // flashlight rides on the camera
    this.flashLight = new THREE.SpotLight('#fff1d0', 0, 9, 0.42, 0.5, 1.4);
    this.flashLight.position.set(0.18, -0.12, 0.05);
    this.flashLight.target.position.set(0, 0, -1);
    this.rend.camera.add(this.flashLight, this.flashLight.target);

    this.room = new Room1Office(this);
    this.rend.scene.add(this.room.group, this.sparkles.group);
    this.rend.setGrade(this.room.grade);
    this.player.colliders = this.room.colliders;
    this.interaction.setItems(this.room.interactables);
    this.puzzles.onSolved = (id) => {
      this.room.onSolved(id);
      this.refreshGoal();
    };

    this.bindInput();
    this.player.onLockChange = (locked) => {
      if (!locked && this.inGame && this.mode === 'play') this.pause();
    };
    this.ui.showStart();
    requestAnimationFrame(() => this.loop());
  }

  // ---------------------------------------------------------------- flow
  start(kind: 'new' | 'continue' | 'challenge') {
    AudioFX.init();
    AudioFX.startMusic('office');
    if (kind === 'continue') State.load();
    else State.reset(kind === 'challenge');
    this.flash.on = false;
    this.flash.uv = State.flag('uv');
    this.room.sync();
    this.ui.updateChips(0);
    const s = this.room.spawn;
    this.player.teleport(s.x, s.z, s.yaw, s.pitch);
    if (kind === 'continue') this.begin(false);
    else this.ui.showIntro(() => this.begin(true));
  }
  private begin(fresh: boolean) {
    this.inGame = true;
    this.ui.setHudVisible(true);
    this.ui.closeModal(true);
    this.mode = 'play';
    this.player.enabled = true;
    this.player.lock();
    this.refreshGoal();
    if (fresh) setTimeout(() => this.ui.say("Psst, detective! I'm Pistachio. The gang fed me stale crackers, so I'm on YOUR side. Press H if you get stuck!"), 1400);
    else setTimeout(() => this.ui.say('Welcome back, detective! Press H if you forgot where we were.'), 900);
  }
  onModal(open: boolean, kind: string) {
    if (!this.inGame) return;
    if (open) {
      this.mode = kind === 'menu' ? 'pause' : 'modal';
      this.player.enabled = false;
      this.player.unlock();
      this.ui.setLook(null);
      this.rend.setOutlined([]);
    } else {
      this.mode = 'play';
      this.player.enabled = true;
      this.player.lock();
    }
  }
  pause() {
    if (!this.inGame || this.mode !== 'play') return;
    this.pauseAt = performance.now();
    State.save();
    this.ui.showPause();
  }
  resume() {
    this.ui.closeModal();
  }
  toMenu() {
    State.data.time = Math.round(State.data.time);
    State.save();
    this.inGame = false;
    this.mode = 'menu';
    this.player.enabled = false;
    this.flash.on = false;
    this.ui.closeModal(true);
    this.ui.setHudVisible(false);
    this.ui.showStart();
  }
  completeRoom(room: number) {
    if (!State.data.finishedRooms.includes(room)) State.data.finishedRooms.push(room);
    State.save();
    AudioFX.sparkle();
    const n = this.ui.storyNoteCount();
    this.ui.showRoomComplete(room, { time: State.data.time, hints: State.data.hintsUsed, chips: State.data.chips, notes: n.read, notesTotal: n.total, challenge: State.data.challenge });
  }
  backIntoRoom() {
    this.player.teleport(3.0, 0.8, Math.PI / 2 + Math.PI, 0);
    this.ui.closeModal();
  }

  // ---------------------------------------------------------------- helpers used by rooms
  refreshGoal() {
    const p = this.puzzles.active();
    this.ui.setGoal(p ? p.goal : 'The door is open. Walk through to the casino!');
  }
  giveChips(n: number, at?: THREE.Vector3) {
    State.addChips(n);
    AudioFX.chips(n);
    if (at) this.sparkles.burst(at, 18, 0xffd76a, 1.2, 0.1);
  }
  takeItem(id: string, toast?: string, silent = false) {
    State.addItem(id);
    AudioFX.pickup();
    if (!silent) {
      this.ui.toast(toast ?? `You got: ${itemName(id)}.`);
      this.ui.flashBag(itemName(id));
    }
  }
  onCombined() {
    this.flash.uv = State.flag('uv');
    this.refreshGoal();
  }
  hint() {
    const h = this.puzzles.nextHint();
    if (!h) this.ui.say('We cracked this room! Walk through the open door, detective.');
    else this.ui.say(`Hint ${h.level} of 3: ${h.text}`);
  }
  makeInkMaterial(map: THREE.Texture) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uMap: { value: map }, ...this.uvUniforms, uTime: { value: 0 } },
      vertexShader: /* glsl */ `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: /* glsl */ `uniform sampler2D uMap; uniform vec3 uLightPos; uniform vec3 uLightDir; uniform float uOn; varying vec2 vUv; varying vec3 vW;
        void main(){ float a = texture2D(uMap, vUv).a; vec3 d = normalize(vW - uLightPos);
          float c = dot(d, normalize(uLightDir)); float r = smoothstep(0.925, 0.975, c) * uOn;
          vec3 col = vec3(0.25, 1.0, 0.8);
          gl_FragColor = vec4(col * a * r * 2.4, 1.0); }`,
    });
  }
  toggleFlashlight() {
    this.flash.on = !this.flash.on;
    AudioFX.flashlight(this.flash.on);
  }

  // ---------------------------------------------------------------- input
  private bindInput() {
    window.addEventListener('mousemove', (e) => {
      this.mousePx = { x: e.clientX, y: e.clientY };
      this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    });
    this.canvas.addEventListener('click', () => {
      AudioFX.init();
      if (this.mode !== 'play') return;
      if (!this.player.locked && !this.player.usingFallback) {
        this.player.lock();
        return;
      }
      this.interact();
    });
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Tab') e.preventDefault();
      if (e.repeat) return;
      const typing = this.ui.modalKind === 'lock' || this.ui.modalKind === 'keypad';
      switch (e.code) {
        case 'Escape':
          if (this.ui.inspectOpen) this.ui.closeInspect();
          else if (this.ui.modalOpen) {
            if (this.ui.modalKind === 'menu') {
              if (this.mode === 'pause' && performance.now() - this.pauseAt > 400) this.resume();
            } else if (this.ui.modalKind !== 'complete') this.ui.closeModal();
          } else if (this.mode === 'play') this.pause();
          break;
        case 'KeyP':
          if (this.mode === 'play') this.pause();
          break;
        case 'KeyE':
        case 'Space':
          if (this.mode === 'play') this.interact();
          else if (!typing && (this.ui.modalKind === 'note' || this.ui.modalKind === 'bag')) this.ui.closeModal();
          else if (this.ui.inspectOpen) this.ui.closeInspect();
          break;
        case 'KeyF':
          if (this.mode === 'play') this.toggleFlashlight();
          break;
        case 'Tab':
        case 'KeyI':
          if (e.code === 'KeyI' && typing) break;
          if (this.mode === 'play') this.ui.openInventory();
          else if (this.ui.modalKind === 'bag') this.ui.closeModal();
          break;
        case 'KeyH':
          if (this.mode === 'play') this.hint();
          break;
      }
    });
  }
  interact() {
    const it = this.interaction.current;
    if (it) it.onUse();
  }

  // ---------------------------------------------------------------- test / debug helpers
  /** Stand at (x,z) and look at a named object (tries a few points on it until the reticle really hits it). */
  aimAt(name: string, x?: number, z?: number) {
    const o = this.room.get(name);
    if (!o) return false;
    const box = new THREE.Box3().setFromObject(o);
    const c = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const px = x ?? this.player.pos.x,
      pz = z ?? this.player.pos.z;
    const look = (t: THREE.Vector3) => {
      const dx = t.x - px,
        dz = t.z - pz,
        dy = t.y - this.player.eye;
      this.player.teleport(px, pz, Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz)));
      this.rend.camera.updateMatrixWorld(true);
    };
    const tries = [0, -0.25, 0.25, -0.4, 0.4];
    for (const fy of tries)
      for (const fx of tries)
        for (const fz of tries) {
          look(new THREE.Vector3(c.x + fx * size.x, c.y + fy * size.y, c.z + fz * size.z));
          const hit = this.interaction.pick();
          if (hit && (hit.object === o || hit.id === name)) return true;
        }
    look(c);
    return true;
  }

  // ---------------------------------------------------------------- loop
  private loop() {
    requestAnimationFrame(() => this.loop());
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.fps += (1 / Math.max(0.001, (now - this.last) / 1000) - this.fps) * 0.05;
    this.last = now;
    this.time += dt;
    const t = this.time;

    if (!this.inGame) {
      // attract mode: a slow look around the office behind the menu
      const a = Math.sin(t * 0.12) * 0.55;
      this.rend.camera.position.set(0.3 + Math.sin(t * 0.1) * 0.5, 1.6, 2.3);
      this.rend.camera.rotation.set(0.04, a, 0, 'YXZ');
    } else {
      this.player.update(dt);
      if (this.mode === 'play') {
        State.data.time += dt;
        this.saveAcc += dt;
        if (this.saveAcc > 10) {
          this.saveAcc = 0;
          State.save();
        }
        const useMouse = !this.player.locked && this.player.usingFallback;
        const it = this.interaction.update(useMouse ? this.mouse : undefined);
        this.ui.setLook(it ? this.interaction.labelOf(it) : null, useMouse ? this.mousePx.x : undefined, useMouse ? this.mousePx.y : undefined);
        // no outline on the painting while the violet light is on it: the secret ink must stay easy to read
        this.rend.setOutlined(it && !(it.id === 'portrait' && this.flash.on && this.flash.uv) ? (it.outline ?? [it.object]) : []);
        this.ui.setBanner(!this.player.locked && !this.player.usingFallback);
        this.ui.setTimer(State.data.challenge ? State.data.time : null);
      } else this.ui.setBanner(false);
    }

    // flashlight + secret ink
    const fl = this.flashLight;
    const on = this.flash.on && this.inGame;
    const target = on ? (this.flash.uv ? 9 : 26) : 0;
    fl.intensity += (target - fl.intensity) * Math.min(1, dt * 18);
    fl.color.set(this.flash.uv ? '#8f4dff' : '#fff1d0');
    fl.angle = this.flash.uv ? 0.36 : 0.44;
    this.rend.camera.getWorldPosition(this.uvUniforms.uLightPos.value);
    this.rend.camera.getWorldDirection(this.uvUniforms.uLightDir.value);
    this.uvUniforms.uOn.value += ((on && this.flash.uv ? 1 : 0) - this.uvUniforms.uOn.value) * Math.min(1, dt * 10);

    document.body.classList.toggle('playing', this.mode === 'play');
    this.room.update(dt, t);
    updateTweens(dt);
    this.sparkles.update(dt);
    this.inspect.update(dt);
    this.rend.render(dt);
  }

  /** used by the automated walkthrough to fast-forward animations */
  __dbg = { updateTweens };

  get puzzleList() {
    return PUZZLES;
  }
}
