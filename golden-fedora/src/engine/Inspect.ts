import * as THREE from 'three';
import type { Renderer } from './Renderer';

export interface InspectOpts {
  make: () => THREE.Object3D;
  title: string;
  text: string;
  scale?: number;
}

/** Pick up and rotate an object in front of the camera. Rendered on its own layer above the room. */
export class Inspect {
  active = false;
  private holder = new THREE.Group();
  private obj: THREE.Object3D | null = null;
  private dragging = false;
  private zoom = 1;
  private spin = 0.5;
  onOpen: (o: InspectOpts) => void = () => {};

  constructor(
    private rend: Renderer,
    private surface: HTMLElement,
  ) {
    const s = rend.overlayScene;
    const cam = rend.overlayCamera;
    cam.position.set(0, 0, 1.4);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshBasicMaterial({ color: '#120a10', transparent: true, opacity: 0.78, depthWrite: false }));
    back.position.z = -3;
    back.renderOrder = -1;
    s.add(back);
    s.add(new THREE.HemisphereLight('#fff1d6', '#3a2030', 1.5));
    const key = new THREE.DirectionalLight('#fff2dc', 2.6);
    key.position.set(1.5, 2, 2.5);
    s.add(key);
    const rim = new THREE.PointLight('#ffb45a', 8, 6);
    rim.position.set(-1.6, 0.6, -0.6);
    s.add(rim);
    s.add(this.holder);
    surface.addEventListener('pointerdown', (e) => {
      if (!this.active) return;
      this.dragging = true;
      surface.setPointerCapture(e.pointerId);
    });
    surface.addEventListener('pointerup', () => (this.dragging = false));
    surface.addEventListener('pointermove', (e) => {
      if (!this.active || !this.dragging || !this.obj) return;
      this.holder.rotation.y += e.movementX * 0.012;
      this.holder.rotation.x = Math.max(-1.2, Math.min(1.2, this.holder.rotation.x + e.movementY * 0.012));
      this.spin = 0;
    });
    surface.addEventListener(
      'wheel',
      (e) => {
        if (!this.active) return;
        this.zoom = Math.max(0.6, Math.min(2.2, this.zoom * (e.deltaY > 0 ? 0.9 : 1.1)));
      },
      { passive: true },
    );
  }

  show(o: InspectOpts) {
    this.clear();
    this.obj = o.make();
    this.obj.traverse((c) => {
      c.castShadow = false;
    });
    const sc = o.scale ?? 1;
    this.obj.scale.multiplyScalar(sc);
    this.holder.add(this.obj);
    this.holder.rotation.set(0.1, -0.4, 0);
    this.zoom = 1;
    this.spin = 0.5;
    this.active = true;
    this.rend.overlayActive = true;
    this.onOpen(o);
  }
  close() {
    this.clear();
    this.active = false;
    this.rend.overlayActive = false;
  }
  private clear() {
    if (this.obj) this.holder.remove(this.obj);
    this.obj = null;
  }
  update(dt: number) {
    if (!this.active) return;
    this.holder.rotation.y += this.spin * dt;
    const s = this.holder.scale.x + (this.zoom - this.holder.scale.x) * Math.min(1, dt * 10);
    this.holder.scale.setScalar(s);
  }
}
