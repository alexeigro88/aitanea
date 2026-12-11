import * as THREE from 'three';
import * as P from '../art/props';
import { makeCanvas } from '../art/textures';
import { State } from '../core/State';

export interface ItemDef {
  id: string;
  name: string | (() => string);
  desc: string | (() => string);
  note?: string; // opens a readable card
  model?: () => THREE.Object3D; // opens the 3D inspector
  scale?: number;
}

export const ITEMS: Record<string, ItemDef> = {
  flashlight: {
    id: 'flashlight',
    name: () => (State.flag('uv') ? 'Violet flashlight' : 'Flashlight'),
    desc: () => (State.flag('uv') ? 'Your flashlight with the violet lens on. Press F. Secret ink glows in this light!' : 'Your trusty flashlight. Press F to turn it on and off.'),
    model: () => P.makeFlashlightModel(State.flag('uv')),
    scale: 2.2,
  },
  record: {
    id: 'record',
    name: 'Record',
    desc: '"Big Sal\'s Theme (sung by Big Sal)". It belongs on a gramophone.',
    model: () => {
      const r = P.makeRecord();
      r.rotation.x = 1.1;
      return r;
    },
    scale: 1.4,
  },
  lens: {
    id: 'lens',
    name: 'Violet lens',
    desc: 'A round violet glass. It looks like it fits on the front of a lamp.',
    model: () => P.makeLensModel(),
    scale: 3,
  },
  diary: { id: 'diary', name: "Sal's diary", desc: "Big Sal's private diary. Very private. Let's read it.", note: 'diary' },
  decoder: { id: 'decoder', name: 'Decoder card', desc: "The gang's secret alphabet.", note: 'decoder' },
  clipping: { id: 'clipping', name: 'News clipping', desc: 'A page torn from the newspaper.', note: 'clipping' },
};

export const itemName = (id: string) => {
  const n = ITEMS[id]?.name;
  return typeof n === 'function' ? n() : (n ?? id);
};
export const itemDesc = (id: string) => {
  const d = ITEMS[id]?.desc;
  return typeof d === 'function' ? d() : (d ?? '');
};

/** Combine rules: order does not matter. Returns a message, or null if they do not go together. */
export function combine(a: string, b: string): string | null {
  const pair = [a, b].sort().join('+');
  if (pair === 'flashlight+lens' && !State.flag('uv')) {
    State.removeItem('lens');
    State.setFlag('uv');
    return 'Click! The violet lens fits on the flashlight. Now it shines violet. Press F!';
  }
  return null;
}

// ---- little drawn icons for the bag
const cache: Record<string, string> = {};
export function itemIcon(id: string): string {
  const key = id + (id === 'flashlight' && State.flag('uv') ? '-uv' : '');
  if (cache[key]) return cache[key];
  const [c, g] = makeCanvas(128, 128);
  g.lineJoin = g.lineCap = 'round';
  g.strokeStyle = '#2a1710';
  g.lineWidth = 6;
  g.translate(64, 64);
  switch (id) {
    case 'flashlight': {
      g.rotate(-0.6);
      const uv = State.flag('uv');
      g.fillStyle = uv ? 'rgba(176,107,255,0.55)' : 'rgba(255,240,170,0.6)';
      g.beginPath();
      g.moveTo(26, -14);
      g.lineTo(62, -34);
      g.lineTo(62, 34);
      g.lineTo(26, 14);
      g.fill();
      g.fillStyle = '#c9ced6';
      g.beginPath();
      g.roundRect(-50, -13, 60, 26, 8);
      g.fill();
      g.stroke();
      g.beginPath();
      g.moveTo(8, -13);
      g.lineTo(28, -22);
      g.lineTo(28, 22);
      g.lineTo(8, 13);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = uv ? '#a45bf0' : '#c2283a';
      g.fillRect(-30, -18, 16, 8);
      break;
    }
    case 'record': {
      g.fillStyle = '#1c1b22';
      g.beginPath();
      g.arc(0, 0, 50, 0, 7);
      g.fill();
      g.stroke();
      g.strokeStyle = '#44424e';
      g.lineWidth = 2;
      for (const r of [28, 36, 44]) {
        g.beginPath();
        g.arc(0, 0, r, 0, 7);
        g.stroke();
      }
      g.fillStyle = '#c2283a';
      g.beginPath();
      g.arc(0, 0, 19, 0, 7);
      g.fill();
      g.fillStyle = '#f5d27a';
      g.beginPath();
      g.arc(0, 0, 4, 0, 7);
      g.fill();
      break;
    }
    case 'lens': {
      g.fillStyle = '#a45bf0';
      g.beginPath();
      g.arc(0, 0, 40, 0, 7);
      g.fill();
      g.strokeStyle = '#d9a441';
      g.lineWidth = 10;
      g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.7)';
      g.lineWidth = 6;
      g.beginPath();
      g.arc(0, 0, 26, 3.4, 4.6);
      g.stroke();
      break;
    }
    case 'diary': {
      g.fillStyle = '#7d1f2b';
      g.beginPath();
      g.roundRect(-36, -48, 72, 96, 8);
      g.fill();
      g.stroke();
      g.fillStyle = '#e3b341';
      g.fillRect(-36, 10, 72, 12);
      g.beginPath();
      g.arc(0, -16, 14, 0, 7);
      g.fill();
      break;
    }
    case 'decoder': {
      g.rotate(-0.12);
      g.fillStyle = '#f6efd8';
      g.beginPath();
      g.roundRect(-50, -34, 100, 68, 8);
      g.fill();
      g.stroke();
      g.font = '34px serif';
      g.textAlign = 'center';
      g.fillStyle = '#1c1b19';
      g.fillText('♠', -28, 12);
      g.fillStyle = '#c2283a';
      g.fillText('♥', 0, 12);
      g.fillStyle = '#1c1b19';
      g.fillText('♣', 28, 12);
      break;
    }
    case 'clipping': {
      g.rotate(0.1);
      g.fillStyle = '#e9e4d4';
      g.beginPath();
      g.moveTo(-40, -50);
      g.lineTo(38, -46);
      g.lineTo(42, 48);
      g.lineTo(-36, 50);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = '#1c1b19';
      g.fillRect(-28, -36, 58, 12);
      g.fillStyle = 'rgba(28,27,25,0.5)';
      for (let i = 0; i < 6; i++) g.fillRect(-28, -14 + i * 10, 58 - (i % 3) * 10, 4);
      break;
    }
  }
  return (cache[key] = c.toDataURL());
}
