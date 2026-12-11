// Atmosphere: smoke, dust and sparkle bursts.
import * as THREE from 'three';
import { softDot, starSprite, tex } from './textures';

let smokeTex: THREE.Texture, starTex: THREE.Texture, dustTex: THREE.Texture;
function ensure() {
  if (smokeTex) return;
  smokeTex = tex(softDot('rgba(255,255,255,0.9)'));
  starTex = tex(starSprite());
  dustTex = tex(softDot('rgba(255,240,200,1)'));
}

interface Puff {
  s: THREE.Sprite;
  age: number;
  life: number;
  vel: THREE.Vector3;
  size: number;
  spin: number;
}

/** Slow drifting smoke puffs inside a box, or rising from a point. */
export class Smoke {
  group = new THREE.Group();
  private puffs: Puff[] = [];
  constructor(
    private opts: {
      count: number;
      origin: THREE.Vector3;
      spread: THREE.Vector3;
      rise: number;
      size: [number, number];
      life: [number, number];
      color: number;
      opacity: number;
      drift?: THREE.Vector3;
    },
  ) {
    ensure();
    for (let i = 0; i < opts.count; i++) {
      const m = new THREE.SpriteMaterial({ map: smokeTex, color: opts.color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.NormalBlending, fog: false });
      const s = new THREE.Sprite(m);
      s.renderOrder = 5;
      const p: Puff = { s, age: 0, life: 1, vel: new THREE.Vector3(), size: 1, spin: 0 };
      this.spawn(p, true);
      this.puffs.push(p);
      this.group.add(s);
    }
  }
  private spawn(p: Puff, randomAge = false) {
    const o = this.opts;
    p.s.position.set(o.origin.x + (Math.random() - 0.5) * o.spread.x, o.origin.y + (Math.random() - 0.5) * o.spread.y, o.origin.z + (Math.random() - 0.5) * o.spread.z);
    p.life = o.life[0] + Math.random() * (o.life[1] - o.life[0]);
    p.age = randomAge ? Math.random() * p.life : 0;
    p.size = o.size[0] + Math.random() * (o.size[1] - o.size[0]);
    p.vel.set((Math.random() - 0.5) * 0.05, o.rise * (0.6 + Math.random() * 0.8), (Math.random() - 0.5) * 0.05);
    if (o.drift) p.vel.add(o.drift);
    p.spin = (Math.random() - 0.5) * 0.3;
    p.s.material.rotation = Math.random() * 6;
  }
  update(dt: number) {
    for (const p of this.puffs) {
      p.age += dt;
      if (p.age > p.life) this.spawn(p);
      const k = p.age / p.life;
      p.s.position.addScaledVector(p.vel, dt);
      const sc = p.size * (0.5 + k * 1.1);
      p.s.scale.set(sc, sc, 1);
      p.s.material.opacity = this.opts.opacity * Math.sin(Math.PI * k);
      p.s.material.rotation += p.spin * dt;
    }
  }
}

/** Dust motes floating in a volume (one draw call). */
export class Dust {
  points: THREE.Points;
  private base: Float32Array;
  private phase: Float32Array;
  constructor(count: number, min: THREE.Vector3, max: THREE.Vector3, color = 0xffe2a8, size = 0.03) {
    ensure();
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    this.phase = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = min.x + Math.random() * (max.x - min.x);
      pos[i * 3 + 1] = min.y + Math.random() * (max.y - min.y);
      pos[i * 3 + 2] = min.z + Math.random() * (max.z - min.z);
      this.phase[i] = Math.random() * 100;
    }
    this.base = pos.slice();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.points = new THREE.Points(g, new THREE.PointsMaterial({ map: dustTex, color, size, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    this.points.frustumCulled = false;
  }
  update(t: number) {
    const a = this.points.geometry.attributes.position as THREE.BufferAttribute;
    const arr = a.array as Float32Array;
    for (let i = 0; i < this.phase.length; i++) {
      const p = this.phase[i];
      arr[i * 3] = this.base[i * 3] + Math.sin(t * 0.13 + p) * 0.25;
      arr[i * 3 + 1] = this.base[i * 3 + 1] + Math.sin(t * 0.09 + p * 1.7) * 0.2;
      arr[i * 3 + 2] = this.base[i * 3 + 2] + Math.cos(t * 0.11 + p * 0.6) * 0.25;
    }
    a.needsUpdate = true;
  }
}

interface Spark {
  s: THREE.Sprite;
  vel: THREE.Vector3;
  age: number;
  life: number;
  size: number;
}
/** One-shot sparkle bursts for unlock moments. */
export class Sparkles {
  group = new THREE.Group();
  private live: Spark[] = [];
  constructor() {
    ensure();
  }
  burst(at: THREE.Vector3, count = 30, color = 0xffd76a, power = 1.6, spread = 0.2) {
    for (let i = 0; i < count; i++) {
      const m = new THREE.SpriteMaterial({ map: starTex, color, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
      const s = new THREE.Sprite(m);
      s.renderOrder = 20;
      s.position.copy(at).add(new THREE.Vector3((Math.random() - 0.5) * spread, (Math.random() - 0.5) * spread, (Math.random() - 0.5) * spread));
      const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.9, Math.random() - 0.5).normalize();
      this.live.push({ s, vel: dir.multiplyScalar(power * (0.3 + Math.random() * 0.7)), age: 0, life: 0.7 + Math.random() * 0.9, size: 0.05 + Math.random() * 0.12 });
      this.group.add(s);
    }
  }
  update(dt: number) {
    for (let i = this.live.length - 1; i >= 0; i--) {
      const p = this.live[i];
      p.age += dt;
      if (p.age >= p.life) {
        this.group.remove(p.s);
        p.s.material.dispose();
        this.live.splice(i, 1);
        continue;
      }
      p.vel.y -= dt * 1.6;
      p.vel.multiplyScalar(Math.exp(-dt * 1.5));
      p.s.position.addScaledVector(p.vel, dt);
      const k = p.age / p.life;
      const sc = p.size * (1 - k * 0.6) * (0.8 + 0.4 * Math.sin(p.age * 30));
      p.s.scale.set(sc, sc, 1);
      p.s.material.opacity = 1 - k * k;
      p.s.material.rotation += dt * 2;
    }
  }
}

/** Tiny tween helper. */
type Tw = { t: number; dur: number; fn: (k: number) => void; done?: () => void; delay: number };
const tweens: Tw[] = [];
export const ease = {
  out: (k: number) => 1 - Math.pow(1 - k, 3),
  inOut: (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
  back: (k: number) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2),
  bounce: (k: number) => {
    const n = 7.5625,
      d = 2.75;
    if (k < 1 / d) return n * k * k;
    if (k < 2 / d) return n * (k -= 1.5 / d) * k + 0.75;
    if (k < 2.5 / d) return n * (k -= 2.25 / d) * k + 0.9375;
    return n * (k -= 2.625 / d) * k + 0.984375;
  },
};
export function tween(dur: number, fn: (k: number) => void, done?: () => void, delay = 0) {
  tweens.push({ t: 0, dur, fn, done, delay });
}
export function updateTweens(dt: number) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    if (tw.delay > 0) {
      tw.delay -= dt;
      continue;
    }
    tw.t += dt;
    const k = Math.min(1, tw.t / tw.dur);
    tw.fn(k);
    if (k >= 1) {
      tweens.splice(i, 1);
      tw.done?.();
    }
  }
}
