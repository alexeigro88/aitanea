import * as THREE from 'three';

export interface Interactable {
  id: string;
  object: THREE.Object3D;
  label: string | (() => string);
  onUse: () => void;
  enabled?: () => boolean;
  /** objects to outline instead of `object` */
  outline?: THREE.Object3D[];
  range?: number;
}

/** Finds what the player is looking at and lets them use it. */
export class Interaction {
  items: Interactable[] = [];
  current: Interactable | null = null;
  private ray = new THREE.Raycaster();
  private centre = new THREE.Vector2(0, 0);
  private lookup = new Map<THREE.Object3D, Interactable>();

  constructor(private camera: THREE.Camera) {}

  setItems(items: Interactable[]) {
    this.items = items;
    this.lookup.clear();
    for (const it of items) this.lookup.set(it.object, it);
  }

  private find(o: THREE.Object3D | null): Interactable | null {
    while (o) {
      const it = this.lookup.get(o);
      if (it) return it;
      o = o.parent;
    }
    return null;
  }

  /** ndc: where to cast from (screen centre when the pointer is locked) */
  pick(ndc: THREE.Vector2 = this.centre): Interactable | null {
    this.ray.setFromCamera(ndc, this.camera);
    this.ray.far = 4;
    const roots = this.items.filter((i) => i.object.visible && (!i.enabled || i.enabled())).map((i) => i.object);
    const hits = this.ray.intersectObjects(roots, true);
    for (const h of hits) {
      if (!isVisible(h.object)) continue;
      const it = this.find(h.object);
      if (!it) continue;
      if (h.distance > (it.range ?? 2.7)) return null;
      return it;
    }
    return null;
  }

  update(ndc?: THREE.Vector2) {
    this.current = this.pick(ndc);
    return this.current;
  }

  labelOf(it: Interactable) {
    return typeof it.label === 'function' ? it.label() : it.label;
  }
}

function isVisible(o: THREE.Object3D | null) {
  while (o) {
    if (!o.visible) return false;
    o = o.parent;
  }
  return true;
}
