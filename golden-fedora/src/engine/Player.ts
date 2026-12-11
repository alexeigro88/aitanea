import * as THREE from 'three';
import { State } from '../core/State';
import { AudioFX } from '../audio/AudioEngine';

export interface Collider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/** First-person walker: pointer lock (or drag-to-look as a fallback), WASD, box collisions. */
export class Player {
  yaw = 0;
  pitch = 0;
  pos = new THREE.Vector3(0, 0, 0);
  eye = 1.52;
  radius = 0.3;
  colliders: Collider[] = [];
  bounds: Collider = { minX: -4, maxX: 4, minZ: -3.5, maxZ: 3.5 };
  enabled = false;
  locked = false;
  private keys = new Set<string>();
  private vel = new THREE.Vector3();
  private bob = 0;
  private stepAcc = 0;
  private dragging = false;
  private breath = 0; // clock for the idle breathing sway
  private idle = 0; // 0 = walking, 1 = standing still (eased)
  private lockFailed = false;
  private everLocked = false;
  onLockChange: (locked: boolean) => void = () => {};

  constructor(
    private camera: THREE.PerspectiveCamera,
    private dom: HTMLElement,
  ) {
    document.addEventListener('keydown', (e) => {
      this.keys.add(e.code);
    });
    document.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
    document.addEventListener('mousemove', (e) => {
      if (!this.enabled) return;
      if (this.locked || this.dragging) this.look(e.movementX, e.movementY);
    });
    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === this.dom;
      if (this.locked) this.everLocked = true;
      this.onLockChange(this.locked);
    });
    document.addEventListener('pointerlockerror', () => this.failed());
    // fallback: hold right mouse button (or any button if lock is not available) to look
    dom.addEventListener('mousedown', (e) => {
      if (!this.locked && (e.button === 2 || this.lockFailed)) this.dragging = true;
    });
    document.addEventListener('mouseup', () => (this.dragging = false));
    dom.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  get usingFallback() {
    return this.lockFailed;
  }

  lock() {
    if (this.locked) return;
    try {
      const p = this.dom.requestPointerLock() as unknown as Promise<void> | undefined;
      if (p && typeof p.catch === 'function') p.catch(() => this.failed());
    } catch {
      this.failed();
    }
  }
  /** Only fall back to drag-to-look if the pointer has never locked (e.g. an embedded frame that forbids it). */
  private failed() {
    if (!this.everLocked) this.lockFailed = true;
  }
  unlock() {
    if (document.pointerLockElement) document.exitPointerLock();
  }

  look(dx: number, dy: number) {
    const s = 0.0022 * State.settings.sensitivity;
    this.yaw -= dx * s;
    this.pitch -= dy * s;
    this.pitch = Math.max(-1.35, Math.min(1.35, this.pitch));
  }

  teleport(x: number, z: number, yaw: number, pitch = 0) {
    this.pos.set(x, 0, z);
    this.yaw = yaw;
    this.pitch = pitch;
    this.vel.set(0, 0, 0);
    this.apply(0);
  }

  update(dt: number) {
    let moving = false;
    if (this.enabled) {
      const f = (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) - (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0);
      const r = (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) - (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0);
      const speed = this.keys.has('ShiftLeft') ? 3.4 : 2.3;
      const sin = Math.sin(this.yaw),
        cos = Math.cos(this.yaw);
      const wish = new THREE.Vector3(-sin * f + cos * r, 0, -cos * f - sin * r);
      if (wish.lengthSq() > 0) wish.normalize().multiplyScalar(speed);
      this.vel.lerp(wish, 1 - Math.exp(-dt * 12));
      moving = wish.lengthSq() > 0.1;
    } else {
      this.vel.multiplyScalar(Math.exp(-dt * 12));
    }
    // move with axis-separated collision
    this.pos.x += this.vel.x * dt;
    this.resolve('x');
    this.pos.z += this.vel.z * dt;
    this.resolve('z');
    if (moving) {
      this.bob += dt * this.vel.length() * 3.2;
      this.stepAcc += dt * this.vel.length();
      if (this.stepAcc > 1.15) {
        this.stepAcc = 0;
        AudioFX.step();
      }
    }
    this.breath += dt;
    this.idle += ((moving ? 0 : 1) - this.idle) * (1 - Math.exp(-dt * (moving ? 8 : 1.5)));
    this.apply(Math.sin(this.bob) * 0.022 * (1 - this.idle));
  }

  private resolve(axis: 'x' | 'z') {
    const r = this.radius;
    const b = this.bounds;
    this.pos.x = Math.max(b.minX + r, Math.min(b.maxX - r, this.pos.x));
    this.pos.z = Math.max(b.minZ + r, Math.min(b.maxZ - r, this.pos.z));
    for (const c of this.colliders) {
      if (this.pos.x > c.minX - r && this.pos.x < c.maxX + r && this.pos.z > c.minZ - r && this.pos.z < c.maxZ + r) {
        if (axis === 'x') {
          const mid = (c.minX + c.maxX) / 2;
          this.pos.x = this.pos.x < mid ? c.minX - r : c.maxX + r;
          this.vel.x = 0;
        } else {
          const mid = (c.minZ + c.maxZ) / 2;
          this.pos.z = this.pos.z < mid ? c.minZ - r : c.maxZ + r;
          this.vel.z = 0;
        }
      }
    }
  }

  private apply(bobY: number) {
    // Breathing: a slow rise and fall of the chest, plus a tiny body sway while standing still.
    const b = this.breath;
    const k = this.idle;
    const inhale = Math.sin(b * 1.55); // about one breath every 4 seconds
    const breathY = (inhale * 0.011 + Math.sin(b * 3.1 + 0.6) * 0.002) * k;
    const swayX = Math.sin(b * 0.62) * 0.006 * k;
    const swayPitch = (inhale * 0.0045 + Math.sin(b * 0.83 + 1.3) * 0.002) * k;
    const swayYaw = Math.sin(b * 0.47 + 0.4) * 0.003 * k;
    const swayRoll = Math.sin(b * 0.62 + 0.9) * 0.0035 * k;
    const cos = Math.cos(this.yaw),
      sin = Math.sin(this.yaw);
    this.camera.position.set(this.pos.x + cos * swayX, this.eye + bobY + breathY, this.pos.z - sin * swayX);
    this.camera.rotation.set(this.pitch + swayPitch, this.yaw + swayYaw, swayRoll, 'YXZ');
  }
}
