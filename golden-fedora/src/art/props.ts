// Chunky, rounded, cartoon props. Everything is built from code.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { tex, woodTexture, feltTexture } from './textures';

// ---------- materials
const matCache = new Map<string, THREE.MeshStandardMaterial>();
export function M(color: string | number, rough = 0.7, metal = 0, extra: THREE.MeshStandardMaterialParameters = {}) {
  const key = JSON.stringify([color, rough, metal, extra]);
  const hasExtra = Object.keys(extra).length > 0;
  if (!hasExtra && matCache.has(key)) return matCache.get(key)!;
  const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
  if (!hasExtra) matCache.set(key, m);
  return m;
}
export const BRASS = () => M('#d9a441', 0.28, 0.9);
export const DARK_METAL = () => M('#2b2a30', 0.45, 0.8);
export const GOLD = () => M('#ffc94a', 0.22, 1);

let _wood: THREE.MeshStandardMaterial, _woodDark: THREE.MeshStandardMaterial, _woodLight: THREE.MeshStandardMaterial, _felt: THREE.MeshStandardMaterial;
export function WOOD() {
  return (_wood ??= new THREE.MeshStandardMaterial({ map: tex(woodTexture('#7a3f22', '#3e1d0e')), roughness: 0.48, color: '#ffffff' }));
}
export function WOOD_DARK() {
  return (_woodDark ??= new THREE.MeshStandardMaterial({ map: tex(woodTexture('#4a2616', '#22100a')), roughness: 0.42 }));
}
export function WOOD_LIGHT() {
  return (_woodLight ??= new THREE.MeshStandardMaterial({ map: tex(woodTexture('#b58349', '#6e4a22')), roughness: 0.7 }));
}
export function FELT() {
  return (_felt ??= new THREE.MeshStandardMaterial({ map: tex(feltTexture(), { repeat: [3, 2] }), roughness: 0.95 }));
}

// ---------- geometry helpers
export function sh<T extends THREE.Object3D>(o: T, cast = true, receive = true): T {
  o.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.castShadow = cast;
      c.receiveShadow = receive;
    }
  });
  return o;
}
export function rbox(w: number, h: number, d: number, mat: THREE.Material, r = 0.03, seg = 3) {
  const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, Math.max(rr, 0.001)), mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export function cyl(rt: number, rb: number, h: number, mat: THREE.Material, seg = 24, open = false) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export function sphere(r: number, mat: THREE.Material, seg = 20) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, seg * 0.7)), mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export function lathe(pts: [number, number][], mat: THREE.Material, seg = 28) {
  const m = new THREE.Mesh(
    new THREE.LatheGeometry(
      pts.map(([x, y]) => new THREE.Vector2(x, y)),
      seg,
    ),
    mat,
  );
  m.castShadow = m.receiveShadow = true;
  return m;
}
export function plane(w: number, h: number, mat: THREE.Material) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.receiveShadow = true;
  return m;
}
export function at<T extends THREE.Object3D>(o: T, x: number, y: number, z: number, ry = 0): T {
  o.position.set(x, y, z);
  o.rotation.y = ry;
  return o;
}
export function group(...children: THREE.Object3D[]) {
  const g = new THREE.Group();
  for (const c of children) g.add(c);
  return g;
}
export function texMat(c: HTMLCanvasElement, rough = 0.8, extra: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ map: tex(c), roughness: rough, ...extra });
}

// ---------- bottles
export type BottleShape = 'tall' | 'round' | 'square' | 'jug' | 'flask';
const profiles: Record<BottleShape, [number, number][]> = {
  tall: [
    [0, 0],
    [0.38, 0],
    [0.42, 0.04],
    [0.42, 0.58],
    [0.34, 0.68],
    [0.14, 0.76],
    [0.12, 0.95],
    [0.15, 0.96],
    [0.15, 1.0],
    [0, 1.0],
  ],
  round: [
    [0, 0],
    [0.4, 0],
    [0.56, 0.1],
    [0.6, 0.3],
    [0.52, 0.5],
    [0.2, 0.64],
    [0.14, 0.72],
    [0.13, 0.95],
    [0.16, 0.96],
    [0.16, 1.0],
    [0, 1.0],
  ],
  square: [
    [0, 0],
    [0.46, 0],
    [0.5, 0.04],
    [0.5, 0.6],
    [0.44, 0.68],
    [0.18, 0.72],
    [0.15, 0.94],
    [0.18, 0.95],
    [0.18, 1.0],
    [0, 1.0],
  ],
  jug: [
    [0, 0],
    [0.44, 0],
    [0.58, 0.12],
    [0.6, 0.4],
    [0.5, 0.62],
    [0.24, 0.74],
    [0.2, 0.9],
    [0.24, 0.92],
    [0.24, 1.0],
    [0, 1.0],
  ],
  flask: [
    [0, 0],
    [0.3, 0],
    [0.5, 0.2],
    [0.46, 0.5],
    [0.2, 0.7],
    [0.13, 0.78],
    [0.13, 0.95],
    [0.16, 0.96],
    [0.16, 1.0],
    [0, 1.0],
  ],
};
export interface BottleOpts {
  shape?: BottleShape;
  height?: number;
  width?: number;
  glass?: string;
  label?: THREE.Texture | null;
  labelColor?: string;
  cap?: string;
  fill?: number; // 0..1 liquid level (shown as a darker inner body)
  liquid?: string;
}
export function makeBottle(o: BottleOpts = {}) {
  const shape = o.shape ?? 'tall';
  const h = o.height ?? 0.34;
  const wScale = (o.width ?? 0.085) / 0.42;
  const pts = profiles[shape].map(([x, y]) => [x * wScale, y * h] as [number, number]);
  const g = new THREE.Group();
  const glassMat = new THREE.MeshStandardMaterial({
    color: o.glass ?? '#3f8f5a',
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: o.fill !== undefined ? 0.28 : 0.9,
    envMapIntensity: 5,
    emissive: new THREE.Color(o.glass ?? '#3f8f5a'),
    emissiveIntensity: 0.12,
  });
  const body = lathe(pts, glassMat, shape === 'square' ? 4 : 24);
  if (shape === 'square') body.rotation.y = Math.PI / 4;
  body.castShadow = true;
  g.add(body);
  if (o.fill !== undefined) {
    const lh = h * 0.62 * o.fill;
    const liq = cyl(wScale * 0.36, wScale * 0.36, Math.max(lh, 0.005), new THREE.MeshStandardMaterial({ color: o.liquid ?? o.glass ?? '#fff', roughness: 0.2, emissive: new THREE.Color(o.liquid ?? o.glass ?? '#fff'), emissiveIntensity: 0.35 }), 20);
    liq.position.y = 0.012 + lh / 2;
    liq.castShadow = false;
    g.add(liq);
  }
  // cap / cork
  const cap = cyl(wScale * 0.17, wScale * 0.15, h * 0.07, M(o.cap ?? '#c9a26a', 0.6), 14);
  cap.position.y = h * 1.02;
  g.add(cap);
  // label on the front: sits just outside the widest part of the glass at that height
  if (o.label || o.labelColor) {
    const round = shape === 'round' || shape === 'jug';
    const lh = h * (round ? 0.3 : 0.4);
    const ly = h * (round ? 0.3 : 0.32);
    let maxR = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i],
        [x1, y1] = pts[i + 1];
      for (const yy of [ly - lh / 2, ly, ly + lh / 2]) {
        if (yy >= Math.min(y0, y1) && yy <= Math.max(y0, y1) && y1 !== y0) maxR = Math.max(maxR, x0 + ((x1 - x0) * (yy - y0)) / (y1 - y0));
      }
    }
    const lm = new THREE.MeshStandardMaterial({ map: o.label ?? null, color: o.label ? '#ffffff' : o.labelColor, roughness: 0.85, side: THREE.DoubleSide });
    let lab: THREE.Mesh;
    if (shape === 'square') {
      lab = new THREE.Mesh(new THREE.PlaneGeometry(maxR * 1.25, lh), lm);
      lab.position.set(0, ly, maxR * 0.7072 + 0.0015);
    } else {
      const lr = maxR + 0.0015;
      const arc = 2.1;
      lab = new THREE.Mesh(new THREE.CylinderGeometry(lr, lr, lh, 20, 1, true, -arc / 2, arc), lm);
      lab.position.y = ly;
    }
    lab.name = 'label';
    g.add(lab);
  }
  g.userData.height = h;
  return g;
}

export function makeGlass(h = 0.09, r = 0.035) {
  const g = lathe(
    [
      [0, 0],
      [r * 0.8, 0],
      [r, h],
      [r * 0.92, h],
      [r * 0.72, 0.012],
      [0, 0.012],
    ],
    new THREE.MeshStandardMaterial({ color: '#dff2ff', roughness: 0.05, transparent: true, opacity: 0.35, envMapIntensity: 5, side: THREE.DoubleSide }),
    16,
  );
  g.castShadow = false;
  return g;
}

// ---------- fedora
export function makeFedora(color = '#3b2f5b', band = '#e3b341', scale = 1, gold = false) {
  const mat = gold ? GOLD() : M(color, 0.85);
  const g = new THREE.Group();
  const crown = lathe(
    [
      [0, 0.15],
      [0.06, 0.16],
      [0.1, 0.165],
      [0.118, 0.15],
      [0.125, 0.1],
      [0.13, 0.02],
      [0.13, 0],
    ],
    mat,
    24,
  );
  crown.scale.set(1, 1, 1.15);
  const brim = lathe(
    [
      [0.125, 0.012],
      [0.2, 0.0],
      [0.245, 0.012],
      [0.25, 0.024],
      [0.24, 0.03],
      [0.2, 0.02],
      [0.125, 0.03],
    ],
    mat,
    28,
  );
  brim.scale.set(1, 1, 1.1);
  const b = cyl(0.132, 0.134, 0.04, M(band, 0.5), 24, true);
  b.scale.set(1, 1, 1.15);
  b.position.y = 0.045;
  g.add(crown, brim, b);
  g.scale.setScalar(scale);
  return sh(g);
}

// ---------- furniture
export function makeDesk() {
  const g = new THREE.Group();
  const W = 2.0,
    D = 0.95,
    H = 0.8;
  const top = rbox(W + 0.12, 0.07, D + 0.1, WOOD(), 0.03);
  top.position.y = H - 0.035;
  const pad = rbox(1.0, 0.012, 0.6, FELT(), 0.005, 1);
  pad.position.set(0, H + 0.004, 0.05);
  const L = rbox(0.56, H - 0.08, D - 0.06, WOOD_DARK(), 0.03);
  L.position.set(-W / 2 + 0.3, (H - 0.08) / 2, 0);
  const R = L.clone();
  R.position.x = W / 2 - 0.3;
  const back = rbox(W - 0.5, H - 0.25, 0.05, WOOD_DARK(), 0.02);
  back.position.set(0, (H - 0.25) / 2 + 0.17, -D / 2 + 0.08);
  g.add(top, pad, L, R, back);
  // side drawer fronts with brass knobs (on the side facing the room: +z)
  for (const sx of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const f = rbox(0.46, 0.19, 0.03, WOOD(), 0.02);
      f.position.set(sx * (W / 2 - 0.3), 0.14 + i * 0.22, D / 2 - 0.025);
      const k = sphere(0.022, BRASS(), 12);
      k.position.set(sx * (W / 2 - 0.3), 0.14 + i * 0.22, D / 2 + 0.0);
      g.add(f, k);
    }
  // the secret middle drawer
  const drawer = new THREE.Group();
  const front = rbox(0.82, 0.13, 0.035, WOOD(), 0.02);
  const tray = rbox(0.76, 0.02, 0.5, WOOD_LIGHT(), 0.008, 1);
  tray.position.set(0, -0.05, -0.26);
  const sideL = rbox(0.02, 0.09, 0.5, WOOD_LIGHT(), 0.005, 1);
  sideL.position.set(-0.37, -0.01, -0.26);
  const sideR = sideL.clone();
  sideR.position.x = 0.37;
  const lining = rbox(0.7, 0.006, 0.46, M('#7d1f2b', 0.95), 0.002, 1);
  lining.position.set(0, -0.037, -0.26);
  // brass plate with a music note: this drawer has no handle
  const plate = rbox(0.14, 0.07, 0.012, BRASS(), 0.006, 1);
  plate.position.set(0, 0, 0.02);
  drawer.add(front, tray, sideL, sideR, lining, plate);
  drawer.position.set(0, H - 0.15, D / 2 - 0.02);
  drawer.name = 'drawer';
  g.add(drawer);
  g.userData = { W, D, H, drawer };
  return g;
}

export function makeBossChair() {
  const g = new THREE.Group();
  const leather = M('#5a1620', 0.45);
  const seat = rbox(0.62, 0.14, 0.6, leather, 0.06, 4);
  seat.position.y = 0.5;
  const backr = rbox(0.66, 0.7, 0.14, leather, 0.07, 4);
  backr.position.set(0, 0.87, -0.27);
  backr.rotation.x = -0.08;
  const top = rbox(0.74, 0.12, 0.18, WOOD_DARK(), 0.05);
  top.position.set(0, 1.25, -0.29);
  for (const sx of [-1, 1]) {
    const arm = rbox(0.09, 0.07, 0.5, WOOD_DARK(), 0.03);
    arm.position.set(sx * 0.36, 0.74, -0.02);
    const post = rbox(0.07, 0.3, 0.07, WOOD_DARK(), 0.02);
    post.position.set(sx * 0.36, 0.6, 0.18);
    g.add(arm, post);
  }
  // buttons
  for (let y = 0; y < 3; y++)
    for (let x = 0; x < 3; x++) {
      const b = sphere(0.018, BRASS(), 8);
      b.position.set((x - 1) * 0.18, 0.72 + y * 0.17, -0.195 - y * 0.013);
      g.add(b);
    }
  const base = cyl(0.06, 0.08, 0.42, DARK_METAL(), 12);
  base.position.y = 0.22;
  const foot = cyl(0.3, 0.32, 0.04, DARK_METAL(), 20);
  foot.position.y = 0.02;
  g.add(seat, backr, top, base, foot);
  return g;
}

export function makeBankerLamp() {
  const g = new THREE.Group();
  const base = cyl(0.09, 0.11, 0.03, BRASS(), 20);
  base.position.y = 0.015;
  const stem = cyl(0.012, 0.012, 0.3, BRASS(), 10);
  stem.position.y = 0.17;
  const shadeMat = new THREE.MeshStandardMaterial({ color: '#1f8f4e', roughness: 0.25, emissive: new THREE.Color('#2fd070'), emissiveIntensity: 0.55, side: THREE.DoubleSide });
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.3, 20, 1, false, 0, Math.PI), shadeMat);
  shade.rotation.z = Math.PI / 2;
  shade.rotation.y = Math.PI / 2;
  shade.position.set(0, 0.33, 0.02);
  const bulb = sphere(0.03, new THREE.MeshBasicMaterial({ color: '#c9b884' }), 10);
  bulb.position.set(0, 0.31, 0.02);
  bulb.castShadow = false;
  const chain = cyl(0.003, 0.003, 0.09, BRASS(), 5);
  chain.position.set(0.1, 0.25, 0.04);
  g.add(base, stem, shade, bulb, chain);
  return g;
}

export function makeCeilingLamp() {
  // pivot at the top; hangs down
  const g = new THREE.Group();
  const cord = cyl(0.008, 0.008, 0.6, DARK_METAL(), 6);
  cord.position.y = -0.3;
  const shadeMat = new THREE.MeshStandardMaterial({ color: '#1e5c45', roughness: 0.35, metalness: 0.2, side: THREE.DoubleSide });
  const shade = lathe(
    [
      [0.04, 0],
      [0.07, -0.03],
      [0.3, -0.2],
      [0.33, -0.22],
    ],
    shadeMat,
    28,
  );
  shade.position.y = -0.58;
  const inner = lathe(
    [
      [0.05, -0.02],
      [0.29, -0.195],
    ],
    new THREE.MeshBasicMaterial({ color: '#d9b06a', side: THREE.BackSide }),
    28,
  );
  inner.position.y = -0.585;
  inner.castShadow = false;
  const bulb = sphere(0.055, new THREE.MeshBasicMaterial({ color: '#ffe9b8' }), 12);
  bulb.position.y = -0.74;
  bulb.castShadow = false;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.012, 8, 32), BRASS());
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -0.8;
  g.add(cord, shade, inner, bulb, rim);
  shade.castShadow = false;
  return g;
}

export function makeSconce() {
  const g = new THREE.Group();
  const plate = cyl(0.07, 0.07, 0.02, BRASS(), 16);
  plate.rotation.x = Math.PI / 2;
  const arm = cyl(0.012, 0.012, 0.14, BRASS(), 8);
  arm.rotation.x = Math.PI / 2;
  arm.position.z = 0.07;
  const cup = lathe(
    [
      [0.02, 0],
      [0.06, 0.03],
      [0.085, 0.14],
    ],
    new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: new THREE.Color('#ffb45a'), emissiveIntensity: 0.55, roughness: 0.4, side: THREE.DoubleSide }),
    18,
  );
  cup.position.set(0, -0.02, 0.14);
  cup.castShadow = false;
  g.add(plate, arm, cup);
  return g;
}

export function makeCrate(size = 0.6, faceTex?: THREE.Texture) {
  const g = new THREE.Group();
  const body = rbox(size, size, size, WOOD_LIGHT(), 0.015, 1);
  body.position.y = size / 2;
  g.add(body);
  const slat = M('#8a5f2e', 0.8);
  for (const s of [-1, 1]) {
    for (const yy of [0.08, size - 0.08]) {
      const a = rbox(size + 0.03, 0.09, 0.03, slat, 0.01, 1);
      a.position.set(0, yy, s * (size / 2));
      const b = rbox(0.03, 0.09, size + 0.03, slat, 0.01, 1);
      b.position.set(s * (size / 2), yy, 0);
      g.add(a, b);
    }
    for (const xx of [-1, 1]) {
      const v = rbox(0.09, size, 0.03, slat, 0.01, 1);
      v.position.set(xx * (size / 2 - 0.045), size / 2, s * (size / 2 + 0.002));
      g.add(v);
    }
  }
  if (faceTex) {
    const f = plane(size * 0.62, size * 0.62, new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.85 }));
    f.position.set(0, size / 2, size / 2 + 0.019);
    g.add(f);
  }
  return g;
}

export function makeBarrel(r = 0.32, h = 0.85) {
  const g = new THREE.Group();
  const body = lathe(
    [
      [0, 0],
      [r * 0.82, 0],
      [r * 0.95, h * 0.2],
      [r, h * 0.5],
      [r * 0.95, h * 0.8],
      [r * 0.82, h],
      [0, h],
    ],
    WOOD(),
    20,
  );
  g.add(body);
  for (const k of [0.14, 0.38, 0.62, 0.86]) {
    const rr = r * (0.84 + 0.16 * Math.sin(Math.PI * k)) + 0.006;
    const hoop = cyl(rr, rr, 0.035, DARK_METAL(), 20, true);
    hoop.position.y = h * k;
    g.add(hoop);
  }
  return g;
}

export function makeGramophone() {
  const g = new THREE.Group();
  const box = rbox(0.46, 0.2, 0.46, WOOD(), 0.03);
  box.position.y = 0.1;
  const trim = rbox(0.5, 0.03, 0.5, WOOD_DARK(), 0.012);
  trim.position.y = 0.2;
  const platter = cyl(0.18, 0.18, 0.02, M('#35323a', 0.5, 0.5), 28);
  platter.position.y = 0.225;
  const felt = cyl(0.165, 0.165, 0.006, M('#7d1f2b', 0.95), 28);
  felt.position.y = 0.238;
  const spindle = cyl(0.008, 0.008, 0.04, BRASS(), 8);
  spindle.position.y = 0.25;
  // crank
  const crank = new THREE.Group();
  const c1 = cyl(0.01, 0.01, 0.12, BRASS(), 8);
  c1.rotation.z = Math.PI / 2;
  c1.position.x = 0.06;
  const c2 = cyl(0.01, 0.01, 0.08, BRASS(), 8);
  c2.position.set(0.12, -0.04, 0);
  const c3 = cyl(0.02, 0.02, 0.06, WOOD_DARK(), 10);
  c3.rotation.z = Math.PI / 2;
  c3.position.set(0.15, -0.08, 0);
  crank.add(c1, c2, c3);
  crank.position.set(0.23, 0.11, 0.05);
  // horn: big flaring brass flower
  const hornMat = new THREE.MeshStandardMaterial({ color: '#e0a93f', roughness: 0.22, metalness: 0.95, side: THREE.DoubleSide, emissive: new THREE.Color('#000000'), emissiveIntensity: 1 });
  const hornPts: [number, number][] = [];
  for (let i = 0; i <= 14; i++) {
    const k = i / 14;
    hornPts.push([0.02 + Math.pow(k, 2.6) * 0.34, k * 0.62]);
  }
  const horn = lathe(hornPts, hornMat, 32);
  // petals: scalloped rim
  const rimPts = 32;
  const pos = horn.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y > 0.45) {
      const a = Math.atan2(pos.getZ(i), pos.getX(i));
      const s = 1 + 0.05 * Math.cos(a * 8) * ((y - 0.45) / 0.17);
      pos.setX(i, pos.getX(i) * s);
      pos.setZ(i, pos.getZ(i) * s);
    }
  }
  void rimPts;
  horn.geometry.computeVertexNormals();
  const hornPivot = new THREE.Group();
  hornPivot.add(horn);
  hornPivot.position.set(-0.17, 0.3, -0.15);
  hornPivot.rotation.set(0.95, 0, 0.5);
  hornPivot.rotation.order = 'YXZ';
  hornPivot.rotation.y = -0.6;
  const neck = cyl(0.022, 0.03, 0.14, BRASS(), 10);
  neck.position.set(-0.17, 0.25, -0.15);
  // tone arm
  const arm = new THREE.Group();
  const a1 = cyl(0.012, 0.016, 0.24, BRASS(), 8);
  a1.rotation.z = Math.PI / 2;
  a1.position.x = 0.12;
  const head = cyl(0.03, 0.03, 0.02, BRASS(), 14);
  head.rotation.x = Math.PI / 2;
  head.position.set(0.24, -0.01, 0);
  arm.add(a1, head);
  arm.position.set(-0.17, 0.3, -0.15);
  arm.rotation.y = -0.2; // parked
  // record slot (hidden until a record is placed)
  const rec = makeRecord();
  rec.position.y = 0.247;
  rec.visible = false;
  g.add(box, trim, platter, felt, spindle, crank, hornPivot, neck, arm, rec);
  const light = new THREE.PointLight('#ffffff', 0, 3.5, 2);
  light.position.set(0.05, 0.7, 0.25);
  g.add(light);
  g.userData = { horn, hornMat, arm, record: rec, crank, light, platter };
  return sh(g);
}

let recordLabelTex: THREE.Texture | null = null;
export function setRecordLabel(t: THREE.Texture) {
  recordLabelTex = t;
}
export function makeRecord() {
  const g = new THREE.Group();
  const disc = cyl(0.15, 0.15, 0.006, M('#141318', 0.3, 0.3), 36);
  const groove = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.145, 36, 6), new THREE.MeshStandardMaterial({ color: '#2a2930', roughness: 0.18, metalness: 0.6 }));
  groove.rotation.x = -Math.PI / 2;
  groove.position.y = 0.0035;
  const lab = new THREE.Mesh(new THREE.CircleGeometry(0.055, 28), new THREE.MeshStandardMaterial({ map: recordLabelTex, color: recordLabelTex ? '#ffffff' : '#c2283a', roughness: 0.7 }));
  lab.rotation.x = -Math.PI / 2;
  lab.position.y = 0.004;
  const lab2 = lab.clone();
  lab2.rotation.x = Math.PI / 2;
  lab2.position.y = -0.004;
  g.add(disc, groove, lab, lab2);
  return sh(g);
}

export function makeBarCart() {
  const g = new THREE.Group();
  const W = 0.95,
    D = 0.45;
  for (const y of [0.25, 0.86]) {
    const tray = rbox(W, 0.03, D, WOOD(), 0.012);
    tray.position.y = y;
    const railF = cyl(0.01, 0.01, W, BRASS(), 8);
    railF.rotation.z = Math.PI / 2;
    railF.position.set(0, y + 0.07, D / 2 - 0.01);
    const railB = railF.clone();
    railB.position.z = -D / 2 + 0.01;
    g.add(tray, railF, railB);
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const leg = cyl(0.014, 0.014, 0.9, BRASS(), 8);
      leg.position.set(sx * (W / 2 - 0.02), 0.5, sz * (D / 2 - 0.02));
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 8, 16), DARK_METAL());
      wheel.rotation.y = Math.PI / 2;
      wheel.position.set(sx * (W / 2 - 0.02), 0.06, sz * (D / 2 - 0.02));
      g.add(leg, wheel);
    }
  const handle = cyl(0.012, 0.012, D, BRASS(), 8);
  handle.rotation.x = Math.PI / 2;
  handle.position.set(W / 2 + 0.05, 0.95, 0);
  g.add(handle);
  g.userData = { topY: 0.875, W, D };
  return sh(g);
}

export function makeShelfUnit(w = 2.0, h = 2.2, d = 0.34, shelves = [0.42, 0.98, 1.54]) {
  const g = new THREE.Group();
  const back = rbox(w, h, 0.04, WOOD_DARK(), 0.01, 1);
  back.position.set(0, h / 2, -d / 2 + 0.02);
  const sideL = rbox(0.06, h, d, WOOD(), 0.015);
  sideL.position.set(-w / 2 + 0.03, h / 2, 0);
  const sideR = sideL.clone();
  sideR.position.x = w / 2 - 0.03;
  const top = rbox(w + 0.1, 0.08, d + 0.06, WOOD(), 0.03);
  top.position.set(0, h, 0.01);
  const base = rbox(w, 0.12, d, WOOD_DARK(), 0.02);
  base.position.set(0, 0.06, 0);
  g.add(back, sideL, sideR, top, base);
  for (const y of shelves) {
    const s = rbox(w - 0.1, 0.04, d - 0.03, WOOD(), 0.012);
    s.position.set(0, y, 0.005);
    g.add(s);
  }
  g.userData = { shelves, w, d };
  return sh(g);
}

export function makeHumidor() {
  const g = new THREE.Group();
  const body = rbox(0.34, 0.1, 0.22, WOOD_DARK(), 0.015);
  body.position.y = 0.05;
  const inner = rbox(0.3, 0.02, 0.18, M('#c9a26a', 0.8), 0.004, 1);
  inner.position.y = 0.095;
  const lid = new THREE.Group();
  const lidBox = rbox(0.35, 0.045, 0.23, WOOD(), 0.015);
  lidBox.position.set(0, 0.022, 0.115);
  const inlay = rbox(0.2, 0.006, 0.1, BRASS(), 0.002, 1);
  inlay.position.set(0, 0.046, 0.115);
  lid.add(lidBox, inlay);
  lid.position.set(0, 0.1, -0.115);
  const clasp = rbox(0.04, 0.035, 0.012, BRASS(), 0.004, 1);
  clasp.position.set(0, 0.085, 0.112);
  // cigars
  const cigars = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const c = makeCigar();
    c.rotation.y = Math.PI / 2 + (Math.random() - 0.5) * 0.06;
    c.position.set(-0.11 + i * 0.044, 0.112, 0);
    cigars.add(c);
  }
  g.add(body, inner, lid, clasp, cigars);
  g.userData = { lid, cigars };
  return sh(g);
}

export function makeCigar(lit = false) {
  const g = new THREE.Group();
  const body = cyl(0.011, 0.012, 0.13, M('#6b4020', 0.8), 10);
  body.rotation.z = Math.PI / 2;
  const band = cyl(0.0125, 0.0125, 0.018, M('#d9a441', 0.4, 0.6), 10);
  band.rotation.z = Math.PI / 2;
  band.position.x = -0.025;
  g.add(body, band);
  if (lit) {
    const ash = cyl(0.011, 0.011, 0.02, M('#9a958c', 1), 10);
    ash.rotation.z = Math.PI / 2;
    ash.position.x = 0.074;
    const ember = cyl(0.0112, 0.0112, 0.006, new THREE.MeshBasicMaterial({ color: '#ff6a1f' }), 10);
    ember.rotation.z = Math.PI / 2;
    ember.position.x = 0.064;
    g.add(ash, ember);
  }
  return g;
}

export function makeAshtray() {
  const g = new THREE.Group();
  const dish = lathe(
    [
      [0, 0],
      [0.07, 0],
      [0.085, 0.03],
      [0.07, 0.03],
      [0.06, 0.012],
      [0, 0.012],
    ],
    new THREE.MeshStandardMaterial({ color: '#b7e0d0', roughness: 0.1, transparent: true, opacity: 0.8, envMapIntensity: 4 }),
    20,
  );
  const cigar = makeCigar(true);
  cigar.position.set(0.03, 0.036, 0);
  cigar.rotation.set(0, 0.5, 0.1);
  g.add(dish, cigar);
  return sh(g);
}

export function makePhone() {
  const g = new THREE.Group();
  const black = M('#1c1b20', 0.3, 0.3);
  const base = cyl(0.07, 0.085, 0.03, black, 18);
  base.position.y = 0.015;
  const stem = cyl(0.014, 0.018, 0.24, black, 10);
  stem.position.y = 0.15;
  const mouth = lathe(
    [
      [0.012, 0],
      [0.02, 0.02],
      [0.045, 0.05],
    ],
    M('#1c1b20', 0.3, 0.3, { side: THREE.DoubleSide }),
    14,
  );
  mouth.rotation.x = Math.PI / 2 - 0.3;
  mouth.position.set(0, 0.27, 0.01);
  const hook = cyl(0.006, 0.006, 0.1, BRASS(), 6);
  hook.rotation.z = Math.PI / 2;
  hook.position.set(-0.05, 0.2, 0);
  const ear = cyl(0.022, 0.032, 0.12, black, 12);
  ear.position.set(-0.1, 0.16, 0);
  const dial = cyl(0.05, 0.05, 0.008, BRASS(), 18);
  dial.rotation.x = Math.PI / 2 - 0.5;
  dial.position.set(0, 0.04, 0.07);
  g.add(base, stem, mouth, hook, ear, dial);
  return sh(g);
}

export function makeCoatRack() {
  const g = new THREE.Group();
  const pole = cyl(0.025, 0.03, 1.85, WOOD_DARK(), 10);
  pole.position.y = 0.925;
  const foot = cyl(0.2, 0.24, 0.05, WOOD_DARK(), 18);
  foot.position.y = 0.025;
  const knob = sphere(0.05, BRASS(), 12);
  knob.position.y = 1.88;
  g.add(pole, foot, knob);
  const hats: [string, string][] = [
    ['#3b2f5b', '#e3b341'],
    ['#6b1f2a', '#1c1b19'],
    ['#2f5b4a', '#f2e6c8'],
    ['#b58349', '#5a1620'],
    ['#22232e', '#c2283a'],
  ];
  hats.forEach(([c, b], i) => {
    const a = (i / hats.length) * Math.PI * 2 + 0.4;
    const yy = 1.72 - (i % 2) * 0.22;
    const peg = cyl(0.012, 0.012, 0.2, BRASS(), 6);
    peg.rotation.z = Math.PI / 2 - 0.4;
    peg.rotation.y = -a;
    peg.position.set(Math.cos(a) * 0.09, yy, Math.sin(a) * 0.09);
    const hat = makeFedora(c, b, 0.95);
    hat.position.set(Math.cos(a) * 0.2, yy + 0.04, Math.sin(a) * 0.2);
    hat.rotation.set(Math.sin(a) * 0.45, -a, -Math.cos(a) * 0.45);
    g.add(peg, hat);
  });
  // a pinstripe coat: just a soft drape
  const coat = rbox(0.34, 0.9, 0.12, M('#27254a', 0.9), 0.06, 4);
  coat.position.set(0, 1.05, 0.12);
  coat.rotation.x = 0.06;
  g.add(coat);
  return sh(g);
}

export function makeArmchair() {
  const g = new THREE.Group();
  const lea = M('#2f5b4a', 0.5);
  const seat = rbox(0.7, 0.22, 0.7, lea, 0.09, 4);
  seat.position.y = 0.36;
  const cushion = rbox(0.56, 0.12, 0.56, M('#3a6f5b', 0.55), 0.06, 4);
  cushion.position.set(0, 0.5, 0.04);
  const back = rbox(0.74, 0.75, 0.2, lea, 0.1, 4);
  back.position.set(0, 0.72, -0.3);
  back.rotation.x = -0.12;
  g.add(seat, cushion, back);
  for (const sx of [-1, 1]) {
    const arm = rbox(0.18, 0.4, 0.72, lea, 0.09, 4);
    arm.position.set(sx * 0.42, 0.52, 0);
    g.add(arm);
    for (const sz of [-1, 1]) {
      const leg = cyl(0.03, 0.02, 0.16, WOOD_DARK(), 8);
      leg.position.set(sx * 0.34, 0.08, sz * 0.28);
      g.add(leg);
    }
  }
  return sh(g);
}

export function makeSideTable(h = 0.55, r = 0.28) {
  const g = new THREE.Group();
  const top = cyl(r, r, 0.035, WOOD(), 24);
  top.position.y = h;
  const stem = lathe(
    [
      [0.03, 0],
      [0.05, h * 0.2],
      [0.025, h * 0.5],
      [0.045, h * 0.8],
      [0.03, h],
    ],
    WOOD_DARK(),
    12,
  );
  const foot = cyl(r * 0.7, r * 0.75, 0.03, WOOD_DARK(), 20);
  foot.position.y = 0.015;
  g.add(top, stem, foot);
  return sh(g);
}

export function makePlant() {
  const g = new THREE.Group();
  const pot = lathe(
    [
      [0, 0],
      [0.11, 0],
      [0.15, 0.22],
      [0.165, 0.24],
      [0.14, 0.24],
      [0, 0.22],
    ],
    M('#b8552f', 0.8),
    18,
  );
  g.add(pot);
  const leafMat = M('#2e8b57', 0.6, 0, { side: THREE.DoubleSide });
  const leafMat2 = M('#3fae6a', 0.6, 0, { side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + Math.random() * 0.3;
    const len = 0.35 + Math.random() * 0.25;
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), i % 2 ? leafMat : leafMat2);
    leaf.scale.set(0.07, len / 2, 0.012);
    const piv = new THREE.Group();
    leaf.position.y = len / 2;
    piv.add(leaf);
    piv.position.y = 0.22;
    piv.rotation.set(0.35 + Math.random() * 0.5, a, 0, 'YXZ');
    g.add(piv);
  }
  return sh(g);
}

export function makeWallClock(face: THREE.Texture) {
  const g = new THREE.Group();
  const rim = cyl(0.24, 0.24, 0.06, WOOD_DARK(), 32);
  rim.rotation.x = Math.PI / 2;
  const f = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), new THREE.MeshStandardMaterial({ map: face, roughness: 0.6, emissive: '#fff', emissiveMap: face, emissiveIntensity: 0.12 }));
  f.position.z = 0.032;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.015, 8, 32), BRASS());
  ring.position.z = 0.03;
  const hour = rbox(0.018, 0.11, 0.008, M('#1c1b19', 0.5), 0.003, 1);
  hour.geometry.translate(0, 0.045, 0);
  hour.position.z = 0.04;
  const min = rbox(0.012, 0.16, 0.008, M('#1c1b19', 0.5), 0.003, 1);
  min.geometry.translate(0, 0.07, 0);
  min.position.z = 0.045;
  const pend = new THREE.Group();
  const rod = cyl(0.005, 0.005, 0.3, BRASS(), 6);
  rod.position.y = -0.15;
  const bob = cyl(0.045, 0.045, 0.012, BRASS(), 18);
  bob.rotation.x = Math.PI / 2;
  bob.position.y = -0.3;
  pend.add(rod, bob);
  pend.position.set(0, -0.22, 0.01);
  g.add(rim, f, ring, hour, min, pend);
  g.userData = { hour, min, pend };
  return sh(g);
}

/** picture frame around a w x h canvas, facing +z */
export function makeFrame(w: number, h: number, t = 0.07, mat: THREE.Material = GOLD(), depth = 0.05) {
  const g = new THREE.Group();
  const mk = (bw: number, bh: number, x: number, y: number) => {
    const b = rbox(bw, bh, depth, mat, 0.018, 2);
    b.position.set(x, y, 0);
    g.add(b);
  };
  mk(w + t * 2, t, 0, h / 2 + t / 2);
  mk(w + t * 2, t, 0, -h / 2 - t / 2);
  mk(t, h, -w / 2 - t / 2, 0);
  mk(t, h, w / 2 + t / 2, 0);
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) {
      const c = sphere(t * 0.5, mat, 10);
      c.scale.z = 0.5;
      c.position.set(sx * (w / 2 + t / 2), sy * (h / 2 + t / 2), 0.012);
      g.add(c);
    }
  return g;
}

export function makeSafe() {
  // faces +z, origin at the centre of the door plane
  const g = new THREE.Group();
  const steel = M('#55606b', 0.38, 0.85);
  const dark = M('#2c3239', 0.5, 0.8);
  const S = 0.62;
  const rim = makeFrame(S - 0.08, S - 0.08, 0.06, dark, 0.08);
  // interior box
  const inner = new THREE.Group();
  const backWall = plane(S - 0.08, S - 0.08, M('#3a1c22', 0.95));
  backWall.position.z = -0.34;
  const floor = plane(S - 0.08, 0.34, M('#7d1f2b', 0.95));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, -(S - 0.08) / 2 + 0.001, -0.17);
  const ceil = plane(S - 0.08, 0.34, M('#22262b', 0.8));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, (S - 0.08) / 2, -0.17);
  const wl = plane(0.34, S - 0.08, M('#2c3239', 0.8));
  wl.rotation.y = Math.PI / 2;
  wl.position.set(-(S - 0.08) / 2, 0, -0.17);
  const wr = wl.clone();
  wr.rotation.y = -Math.PI / 2;
  wr.position.x = (S - 0.08) / 2;
  inner.add(backWall, floor, ceil, wl, wr);
  // door, hinged on the right
  const door = new THREE.Group();
  const slab = rbox(S - 0.09, S - 0.09, 0.06, steel, 0.02);
  slab.position.set(-(S - 0.09) / 2, 0, 0);
  const plate = rbox(0.2, 0.26, 0.015, dark, 0.01, 1);
  plate.position.set(-(S - 0.09) / 2 - 0.1, 0.02, 0.035);
  // keypad buttons
  for (let i = 0; i < 12; i++) {
    const b = rbox(0.04, 0.035, 0.012, i === 9 ? M('#b33', 0.5) : i === 11 ? M('#3a3', 0.5) : M('#e8e2d0', 0.5), 0.006, 1);
    b.position.set(-(S - 0.09) / 2 - 0.1 + ((i % 3) - 1) * 0.052, 0.07 - Math.floor(i / 3) * 0.046, 0.046);
    door.add(b);
  }
  const screen = rbox(0.16, 0.04, 0.01, new THREE.MeshStandardMaterial({ color: '#0c1a10', emissive: new THREE.Color('#39ff88'), emissiveIntensity: 0.35, roughness: 0.3 }), 0.004, 1);
  screen.position.set(-(S - 0.09) / 2 - 0.1, 0.125, 0.044);
  const wheel = new THREE.Group();
  const hub = cyl(0.035, 0.035, 0.03, BRASS(), 16);
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);
  for (let i = 0; i < 3; i++) {
    const sp = cyl(0.009, 0.009, 0.2, BRASS(), 6);
    sp.rotation.z = (i * Math.PI) / 3;
    const k1 = sphere(0.016, BRASS(), 8);
    k1.position.set(Math.sin((i * Math.PI) / 3) * -0.1, Math.cos((i * Math.PI) / 3) * 0.1, 0);
    const k2 = k1.clone();
    k2.position.multiplyScalar(-1);
    wheel.add(sp, k1, k2);
  }
  wheel.position.set(-(S - 0.09) / 2 + 0.13, 0, 0.05);
  door.add(slab, plate, screen, wheel);
  for (const y of [-0.18, 0.18]) {
    const hinge = cyl(0.018, 0.018, 0.08, BRASS(), 10);
    hinge.position.set(0.0, y, 0.03);
    door.add(hinge);
  }
  door.position.set((S - 0.09) / 2, 0, 0.0);
  const glow = new THREE.PointLight('#ffcf66', 0, 2.2, 2);
  glow.position.set(0, 0, -0.12);
  g.add(rim, inner, door, glow);
  g.userData = { door, wheel, glow, S, floorY: -(S - 0.08) / 2 };
  return sh(g);
}

export function makeChipStack(n = 6, colors = ['#c2283a', '#f2e6c8', '#2f5b9c', '#2f8f5a', '#1c1b19']) {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const c = colors[i % colors.length];
    const chip = cyl(0.021, 0.021, 0.0055, M(c, 0.45), 18);
    chip.position.set((Math.random() - 0.5) * 0.004, 0.003 + i * 0.006, (Math.random() - 0.5) * 0.004);
    chip.rotation.y = Math.random() * 3;
    const edge = cyl(0.0213, 0.0213, 0.002, M('#fff8e6', 0.5), 8);
    edge.position.copy(chip.position);
    edge.rotation.y = Math.random() * 3;
    g.add(chip, edge);
  }
  return sh(g);
}

export function makeFlashlightModel(uv = false) {
  const g = new THREE.Group();
  const body = cyl(0.022, 0.022, 0.16, M('#b8bcc4', 0.3, 0.9), 16);
  body.rotation.x = Math.PI / 2;
  const head = lathe(
    [
      [0.022, 0],
      [0.036, 0.03],
      [0.038, 0.06],
    ],
    M('#b8bcc4', 0.3, 0.9, { side: THREE.DoubleSide }),
    18,
  );
  head.rotation.x = -Math.PI / 2;
  head.position.z = -0.08;
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.035, 18), new THREE.MeshBasicMaterial({ color: uv ? '#b06bff' : '#fff6d0' }));
  lens.position.z = -0.141;
  lens.rotation.y = Math.PI;
  const sw = rbox(0.012, 0.008, 0.03, M('#c2283a', 0.5), 0.003, 1);
  sw.position.set(0, 0.024, 0);
  g.add(body, head, lens, sw);
  return sh(g);
}
export function makeLensModel() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.007, 10, 28), BRASS());
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.04, 24), new THREE.MeshStandardMaterial({ color: '#9a4dff', emissive: new THREE.Color('#7a2dff'), emissiveIntensity: 1.2, transparent: true, opacity: 0.75, side: THREE.DoubleSide, roughness: 0.05 }));
  g.add(ring, glass);
  return g;
}

/** a flat sheet of paper lying on a surface */
export function makePaper(w: number, h: number, t: THREE.Texture | string) {
  const mat = typeof t === 'string' ? M(t, 0.9) : new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
  const p = plane(w, h, mat);
  p.rotation.x = -Math.PI / 2;
  return p;
}

/** a small leather book */
export function makeBook(color = '#5a1620') {
  const g = new THREE.Group();
  const cover = rbox(0.16, 0.03, 0.22, M(color, 0.6), 0.008, 2);
  const pages = rbox(0.145, 0.022, 0.2, M('#efe6cc', 0.9), 0.003, 1);
  pages.position.x = 0.006;
  const band = rbox(0.165, 0.032, 0.02, GOLD(), 0.004, 1);
  band.position.z = 0.06;
  g.add(cover, pages, band);
  return sh(g);
}

// ---------- Pistachio the parrot
export function makeParrot() {
  const g = new THREE.Group();
  const green = M('#62c247', 0.6);
  const lime = M('#d7f29a', 0.7);
  const body = sphere(0.085, green, 18);
  body.scale.set(1, 1.25, 1);
  body.position.y = 0.11;
  const belly = sphere(0.062, lime, 14);
  belly.scale.set(1, 1.2, 0.8);
  belly.position.set(0, 0.1, 0.04);
  const head = new THREE.Group();
  const skull = sphere(0.07, M('#74d455', 0.6), 18);
  const beakTop = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.07, 12), M('#ffb52e', 0.4));
  beakTop.rotation.x = Math.PI / 2 + 0.7;
  beakTop.position.set(0, -0.012, 0.068);
  const beakLow = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.035, 10), M('#e8931a', 0.4));
  beakLow.rotation.x = Math.PI / 2 + 1.2;
  beakLow.position.set(0, -0.034, 0.05);
  for (const sx of [-1, 1]) {
    const eye = sphere(0.021, M('#ffffff', 0.3), 12);
    eye.position.set(sx * 0.036, 0.018, 0.052);
    const pupil = sphere(0.011, M('#1c1b19', 0.2), 10);
    pupil.position.set(sx * 0.04, 0.018, 0.068);
    head.add(eye, pupil);
  }
  for (let i = 0; i < 3; i++) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.07, 6), M('#ff6b4a', 0.6));
    f.position.set(0, 0.08, -0.02 - i * 0.022);
    f.rotation.x = -0.5 - i * 0.3;
    head.add(f);
  }
  // tiny detective cap
  const hat = makeFedora('#5a4630', '#1c1b19', 0.36);
  hat.position.set(0, 0.058, 0.004);
  hat.rotation.z = 0.12;
  head.add(skull, beakTop, beakLow, hat);
  head.position.y = 0.235;
  const wings: THREE.Mesh[] = [];
  for (const sx of [-1, 1]) {
    const w = sphere(0.06, M('#3f9e3a', 0.6), 12);
    w.scale.set(0.3, 1.15, 0.85);
    w.position.set(sx * 0.082, 0.12, -0.005);
    w.rotation.z = sx * 0.12;
    const tip = sphere(0.035, M('#2a7bd1', 0.6), 10);
    tip.scale.set(0.35, 1.1, 0.8);
    tip.position.set(0, -0.6, -0.1);
    w.add(tip);
    wings.push(w);
    g.add(w);
  }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.2, 8), M('#e8423a', 0.6));
  tail.scale.z = 0.4;
  tail.position.set(0, 0.0, -0.09);
  tail.rotation.x = 2.6;
  for (const sx of [-1, 1]) {
    const foot = cyl(0.01, 0.012, 0.035, M('#ffb52e', 0.5), 6);
    foot.position.set(sx * 0.03, 0.005, 0.01);
    g.add(foot);
  }
  g.add(body, belly, head, tail);
  g.userData = { head, wings, body };
  return sh(g);
}

export function makePerch(h = 1.25) {
  const g = new THREE.Group();
  const foot = cyl(0.17, 0.2, 0.04, WOOD_DARK(), 20);
  foot.position.y = 0.02;
  const pole = cyl(0.016, 0.02, h, BRASS(), 10);
  pole.position.y = h / 2;
  const bar = cyl(0.016, 0.016, 0.4, WOOD_LIGHT(), 10);
  bar.rotation.z = Math.PI / 2;
  bar.position.y = h;
  const cup = cyl(0.04, 0.03, 0.035, BRASS(), 12);
  cup.position.set(-0.17, h + 0.025, 0);
  g.add(foot, pole, bar, cup);
  return sh(g);
}
