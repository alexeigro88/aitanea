// All textures are painted with the 2D canvas at load time. Original art only.
import * as THREE from 'three';
import { encodeLetter, type ShelfBottle } from '../puzzles/config';

export const FONT_DECO = 'Limelight, Georgia, serif';
export const FONT_TYPE = '"Special Elite", "Courier New", monospace';
export const FONT_UI = 'Nunito, "Trebuchet MS", sans-serif';

type Ctx = CanvasRenderingContext2D;

export function makeCanvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

export function tex(c: HTMLCanvasElement, opts: { repeat?: [number, number]; srgb?: boolean } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = opts.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (opts.repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(opts.repeat[0], opts.repeat[1]);
  }
  return t;
}

let seed = 1234;
function rnd() {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
}

// ---------- surfaces
export function woodTexture(base = '#6b3a1f', dark = '#4a2512', planks = 0, w = 512, h = 512) {
  const [c, g] = makeCanvas(w, h);
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  // soft painted grain streaks
  for (let i = 0; i < 90; i++) {
    const y = rnd() * h;
    g.strokeStyle = rnd() > 0.35 ? dark : '#ffd9a8';
    g.globalAlpha = 0.04 + rnd() * 0.07;
    g.lineWidth = 1 + rnd() * 4;
    g.beginPath();
    g.moveTo(0, y);
    const a = rnd() * 8;
    for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * 0.02 + i) * a);
    g.stroke();
  }
  g.globalAlpha = 1;
  if (planks > 0) {
    const ph = h / planks;
    for (let p = 0; p < planks; p++) {
      g.fillStyle = `rgba(${p % 2 ? 255 : 0},${p % 2 ? 220 : 0},${p % 2 ? 180 : 0},${0.03 + rnd() * 0.05})`;
      g.fillRect(0, p * ph, w, ph);
      g.fillStyle = 'rgba(20,8,2,0.55)';
      g.fillRect(0, p * ph, w, 3);
      const jx = rnd() * w;
      g.fillRect(jx, p * ph, 3, ph);
      g.fillStyle = 'rgba(255,230,190,0.08)';
      g.fillRect(0, p * ph + 3, w, 2);
    }
  }
  return c;
}

export function wallpaperTexture() {
  const w = 256,
    h = 256;
  const [c, g] = makeCanvas(w, h);
  g.fillStyle = '#7a2230';
  g.fillRect(0, 0, w, h);
  // wide stripes
  for (let i = 0; i < 4; i++) {
    g.fillStyle = i % 2 ? 'rgba(0,0,0,0.10)' : 'rgba(255,190,120,0.05)';
    g.fillRect(i * 64, 0, 64, h);
  }
  // deco fans
  const fan = (cx: number, cy: number) => {
    g.save();
    g.translate(cx, cy);
    g.strokeStyle = 'rgba(232,180,90,0.42)';
    g.lineWidth = 2.5;
    for (let r = 10; r <= 34; r += 8) {
      g.beginPath();
      g.arc(0, 0, r, Math.PI, 0);
      g.stroke();
    }
    for (let a = 0; a <= 4; a++) {
      const an = Math.PI + (a * Math.PI) / 4;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(an) * 34, Math.sin(an) * 34);
      g.stroke();
    }
    g.fillStyle = 'rgba(232,180,90,0.5)';
    g.beginPath();
    g.arc(0, -46, 4, 0, 7);
    g.fill();
    g.restore();
  };
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) fan(64 + x * 128, 110 + y * 128), fan(x * 128, 46 + y * 128), fan(256, 46 + y * 128);
  return c;
}

export function rugTexture() {
  const w = 512,
    h = 384;
  const [c, g] = makeCanvas(w, h);
  g.fillStyle = '#1f4f46';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d9a441';
  g.lineWidth = 14;
  g.strokeRect(22, 22, w - 44, h - 44);
  g.strokeStyle = '#8c2a33';
  g.lineWidth = 8;
  g.strokeRect(44, 44, w - 88, h - 88);
  // central diamond pattern
  g.save();
  g.beginPath();
  g.rect(56, 56, w - 112, h - 112);
  g.clip();
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 10; x++) {
      const cx = 30 + x * 56 + (y % 2) * 28,
        cy = 40 + y * 48;
      g.fillStyle = (x + y) % 2 ? '#2b6a5c' : '#18403a';
      g.beginPath();
      g.moveTo(cx, cy - 22);
      g.lineTo(cx + 26, cy);
      g.lineTo(cx, cy + 22);
      g.lineTo(cx - 26, cy);
      g.fill();
      g.fillStyle = '#d9a441';
      g.beginPath();
      g.arc(cx, cy, 3.5, 0, 7);
      g.fill();
    }
  g.restore();
  // fringe hint
  g.fillStyle = '#a8996a';
  for (let x = 4; x < w; x += 10) {
    g.fillRect(x, 0, 4, 12);
    g.fillRect(x, h - 12, 4, 12);
  }
  return c;
}

export function feltTexture(color = '#1c5b3c') {
  const [c, g] = makeCanvas(128, 128);
  g.fillStyle = color;
  g.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.06)';
    g.fillRect(rnd() * 128, rnd() * 128, 2, 2);
  }
  return c;
}

export function corkTexture() {
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = '#b98852';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = ['rgba(90,55,25,0.35)', 'rgba(230,190,140,0.3)', 'rgba(120,80,40,0.3)'][Math.floor(rnd() * 3)];
    g.beginPath();
    g.ellipse(rnd() * 256, rnd() * 256, 1 + rnd() * 4, 1 + rnd() * 3, rnd() * 3, 0, 7);
    g.fill();
  }
  return c;
}

export function plasterTexture(base = '#d8c9a8') {
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 400; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(60,30,0,0.05)';
    g.beginPath();
    g.ellipse(rnd() * 256, rnd() * 256, 4 + rnd() * 18, 3 + rnd() * 10, rnd() * 3, 0, 7);
    g.fill();
  }
  return c;
}

/** soft round sprite for smoke / dust / sparkles */
export function softDot(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  const [c, g] = makeCanvas(64, 64);
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, inner);
  gr.addColorStop(0.4, inner.replace(/[\d.]+\)$/, '0.35)'));
  gr.addColorStop(1, outer);
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return c;
}
export function starSprite() {
  const [c, g] = makeCanvas(64, 64);
  g.translate(32, 32);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 30);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.25, 'rgba(255,240,180,0.6)');
  gr.addColorStop(1, 'rgba(255,220,120,0)');
  g.fillStyle = gr;
  g.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? 5 : 30;
    const a = (i * Math.PI) / 4;
    g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  g.fill();
  return c;
}

// ---------- cartoon icons (used on labels, secret ink, UI)
export function drawIcon(g: Ctx, icon: string, cx: number, cy: number, s: number, color = '#222', stroke?: string) {
  g.save();
  g.translate(cx, cy);
  g.scale(s / 100, s / 100);
  g.fillStyle = color;
  g.strokeStyle = stroke ?? color;
  g.lineWidth = 7;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const fillOrStroke = () => (stroke ? g.stroke() : g.fill());
  switch (icon) {
    case 'cherry': {
      g.beginPath();
      g.arc(-22, 22, 20, 0, 7);
      fillOrStroke();
      g.beginPath();
      g.arc(24, 28, 20, 0, 7);
      fillOrStroke();
      g.beginPath();
      g.moveTo(-20, 4);
      g.quadraticCurveTo(-8, -38, 12, -44);
      g.quadraticCurveTo(22, -20, 24, 10);
      g.stroke();
      g.beginPath();
      g.ellipse(26, -44, 16, 8, -0.4, 0, 7);
      fillOrStroke();
      break;
    }
    case 'hat': {
      g.beginPath();
      g.ellipse(0, 22, 50, 13, 0, 0, 7);
      fillOrStroke();
      g.beginPath();
      g.moveTo(-30, 20);
      g.quadraticCurveTo(-34, -30, -14, -34);
      g.quadraticCurveTo(0, -24, 14, -34);
      g.quadraticCurveTo(34, -30, 30, 20);
      g.closePath();
      fillOrStroke();
      if (!stroke) {
        g.fillStyle = 'rgba(0,0,0,0.35)';
        g.fillRect(-31, 4, 62, 11);
      } else {
        g.beginPath();
        g.moveTo(-31, 6);
        g.lineTo(31, 6);
        g.stroke();
      }
      break;
    }
    case 'crow': {
      g.beginPath();
      g.ellipse(-4, 10, 30, 22, -0.3, 0, 7);
      fillOrStroke();
      g.beginPath();
      g.arc(20, -16, 16, 0, 7);
      fillOrStroke();
      g.beginPath();
      g.moveTo(34, -20);
      g.lineTo(54, -12);
      g.lineTo(34, -8);
      g.closePath();
      fillOrStroke();
      g.beginPath();
      g.moveTo(-28, 8);
      g.lineTo(-54, -6);
      g.lineTo(-48, 14);
      g.lineTo(-30, 22);
      g.closePath();
      fillOrStroke();
      g.beginPath();
      g.moveTo(-6, 30);
      g.lineTo(-10, 46);
      g.moveTo(6, 30);
      g.lineTo(8, 46);
      g.stroke();
      if (!stroke) {
        g.fillStyle = '#fff';
        g.beginPath();
        g.arc(24, -19, 4, 0, 7);
        g.fill();
      }
      break;
    }
    case 'moon': {
      g.beginPath();
      g.arc(0, 0, 38, 0.6, Math.PI * 2 - 0.6 + 1.2);
      g.arc(18, -6, 30, Math.PI * 2 - 1.1 + 1.0, 0.75, true);
      g.closePath();
      fillOrStroke();
      break;
    }
    case 'goat': {
      g.beginPath();
      g.ellipse(0, 6, 24, 30, 0, 0, 7);
      fillOrStroke();
      g.beginPath();
      g.moveTo(-14, -18);
      g.quadraticCurveTo(-36, -44, -18, -48);
      g.moveTo(14, -18);
      g.quadraticCurveTo(36, -44, 18, -48);
      g.stroke();
      g.beginPath();
      g.moveTo(-6, 34);
      g.lineTo(0, 50);
      g.lineTo(6, 34);
      fillOrStroke();
      if (!stroke) {
        g.fillStyle = '#fff';
        g.fillRect(-14, -4, 9, 4);
        g.fillRect(5, -4, 9, 4);
      }
      break;
    }
    case 'clover': {
      for (let i = 0; i < 3; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 3;
        g.beginPath();
        g.arc(Math.cos(a) * 20, Math.sin(a) * 20 - 6, 19, 0, 7);
        fillOrStroke();
      }
      g.beginPath();
      g.moveTo(0, 6);
      g.quadraticCurveTo(4, 30, 16, 46);
      g.stroke();
      break;
    }
    case 'note': {
      g.beginPath();
      g.ellipse(-16, 28, 16, 12, -0.3, 0, 7);
      g.fill();
      g.fillRect(-4, -40, 7, 68);
      g.beginPath();
      g.moveTo(-4, -40);
      g.quadraticCurveTo(30, -34, 30, -4);
      g.quadraticCurveTo(22, -22, 3, -22);
      g.fill();
      break;
    }
  }
  g.restore();
}

// ---------- cartoon gangster painter (portraits, posters)
export interface MugOpts {
  skin?: string;
  suit?: string;
  hat?: string;
  band?: string;
  wink?: boolean;
  cigar?: boolean;
  glass?: boolean;
  moustache?: 'big' | 'thin' | 'none';
  smirk?: boolean;
}
export function drawMug(g: Ctx, cx: number, cy: number, s: number, o: MugOpts = {}) {
  const skin = o.skin ?? '#f0b98c';
  const suit = o.suit ?? '#2c2a4a';
  const hat = o.hat ?? '#3b2f5b';
  g.save();
  g.translate(cx, cy);
  g.scale(s / 400, s / 400);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const ol = '#2a1710';
  // body
  g.fillStyle = suit;
  g.strokeStyle = ol;
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(-230, 330);
  g.quadraticCurveTo(-220, 120, -90, 100);
  g.lineTo(90, 100);
  g.quadraticCurveTo(220, 120, 230, 330);
  g.closePath();
  g.fill();
  g.stroke();
  // pinstripes
  g.save();
  g.clip();
  g.strokeStyle = 'rgba(255,255,255,0.22)';
  g.lineWidth = 3;
  for (let x = -240; x < 240; x += 26) {
    g.beginPath();
    g.moveTo(x, 90);
    g.lineTo(x - 20, 340);
    g.stroke();
  }
  g.restore();
  // shirt + tie
  g.fillStyle = '#f7f1e3';
  g.beginPath();
  g.moveTo(-60, 100);
  g.lineTo(0, 240);
  g.lineTo(60, 100);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = '#c2283a';
  g.beginPath();
  g.moveTo(-18, 120);
  g.lineTo(18, 120);
  g.lineTo(26, 250);
  g.lineTo(0, 285);
  g.lineTo(-26, 250);
  g.closePath();
  g.fill();
  g.stroke();
  // lapel flower
  g.fillStyle = '#ffd24a';
  g.beginPath();
  g.arc(-120, 180, 20, 0, 7);
  g.fill();
  g.stroke();
  // head
  g.fillStyle = skin;
  g.beginPath();
  g.ellipse(0, -20, 150, 140, 0, 0, 7);
  g.fill();
  g.stroke();
  // chin shadow / double chin
  g.strokeStyle = 'rgba(120,60,30,0.5)';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(0, 30, 96, 0.5, Math.PI - 0.5);
  g.stroke();
  // ears
  g.strokeStyle = ol;
  g.lineWidth = 8;
  g.fillStyle = skin;
  for (const sx of [-1, 1]) {
    g.beginPath();
    g.ellipse(sx * 150, -20, 22, 34, 0, 0, 7);
    g.fill();
    g.stroke();
  }
  // cheeks
  g.fillStyle = 'rgba(230,90,80,0.35)';
  g.beginPath();
  g.ellipse(-86, 22, 32, 22, 0, 0, 7);
  g.ellipse(86, 22, 32, 22, 0, 0, 7);
  g.fill();
  // eyes
  g.fillStyle = '#fff';
  g.strokeStyle = ol;
  g.lineWidth = 6;
  if (o.wink) {
    g.beginPath();
    g.arc(-58, -36, 24, 0.15, Math.PI - 0.15);
    g.stroke();
  } else {
    g.beginPath();
    g.ellipse(-58, -40, 26, 30, 0, 0, 7);
    g.fill();
    g.stroke();
    g.fillStyle = ol;
    g.beginPath();
    g.arc(-52, -36, 11, 0, 7);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(-48, -41, 4, 0, 7);
    g.fill();
  }
  g.fillStyle = '#fff';
  g.beginPath();
  g.ellipse(58, -40, 26, 30, 0, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = ol;
  g.beginPath();
  g.arc(64, -36, 11, 0, 7);
  g.fill();
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(68, -41, 4, 0, 7);
  g.fill();
  // eyebrows: one raised, smug
  g.strokeStyle = ol;
  g.lineWidth = 12;
  g.beginPath();
  g.moveTo(-92, -78);
  g.quadraticCurveTo(-58, -92, -28, -74);
  g.moveTo(28, -92);
  g.quadraticCurveTo(60, -112, 94, -88);
  g.stroke();
  // nose
  g.fillStyle = '#e59a72';
  g.lineWidth = 6;
  g.beginPath();
  g.ellipse(0, 6, 34, 28, 0, 0, 7);
  g.fill();
  g.stroke();
  // mouth
  g.lineWidth = 8;
  g.beginPath();
  if (o.smirk ?? true) {
    g.moveTo(-50, 66);
    g.quadraticCurveTo(10, 100, 62, 58);
  } else {
    g.moveTo(-40, 74);
    g.lineTo(40, 74);
  }
  g.stroke();
  // moustache
  const m = o.moustache ?? 'big';
  g.fillStyle = ol;
  if (m === 'big') {
    g.beginPath();
    g.moveTo(0, 36);
    g.quadraticCurveTo(-50, 26, -96, 62);
    g.quadraticCurveTo(-50, 70, 0, 54);
    g.quadraticCurveTo(50, 70, 96, 62);
    g.quadraticCurveTo(50, 26, 0, 36);
    g.fill();
  } else if (m === 'thin') {
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(-60, 52);
    g.quadraticCurveTo(0, 36, 60, 52);
    g.stroke();
  }
  // cigar
  if (o.cigar) {
    g.save();
    g.translate(58, 70);
    g.rotate(0.2);
    g.fillStyle = '#7a4a22';
    g.strokeStyle = ol;
    g.lineWidth = 6;
    g.beginPath();
    g.roundRect(0, -12, 110, 24, 12);
    g.fill();
    g.stroke();
    g.fillStyle = '#ff7a2a';
    g.beginPath();
    g.roundRect(96, -12, 18, 24, 8);
    g.fill();
    g.fillStyle = '#e8c56a';
    g.fillRect(30, -12, 12, 24);
    g.restore();
  }
  // hat
  g.fillStyle = hat;
  g.strokeStyle = ol;
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(-126, -112);
  g.quadraticCurveTo(-140, -290, -50, -280);
  g.quadraticCurveTo(0, -250, 50, -280);
  g.quadraticCurveTo(140, -290, 126, -112);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = o.band ?? '#e3b341';
  g.beginPath();
  g.moveTo(-130, -150);
  g.lineTo(130, -150);
  g.lineTo(127, -108);
  g.lineTo(-127, -108);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = hat;
  g.beginPath();
  g.ellipse(0, -106, 220, 34, -0.04, 0, 7);
  g.fill();
  g.stroke();
  // glass in hand
  if (o.glass) {
    g.save();
    g.translate(-170, 210);
    g.rotate(-0.15);
    g.fillStyle = skin;
    g.beginPath();
    g.ellipse(0, 40, 46, 40, 0, 0, 7);
    g.fill();
    g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.75)';
    g.beginPath();
    g.moveTo(-36, -70);
    g.lineTo(36, -70);
    g.lineTo(28, 30);
    g.lineTo(-28, 30);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#d98a2b';
    g.beginPath();
    g.moveTo(-33, -30);
    g.lineTo(33, -30);
    g.lineTo(28, 30);
    g.lineTo(-28, 30);
    g.closePath();
    g.fill();
    g.restore();
  }
  g.restore();
}

// ---------- Big Sal portrait (two frames: normal + wink)
export function portraitCanvas(wink: boolean) {
  const w = 768,
    h = 960;
  const [c, g] = makeCanvas(w, h);
  const bg = g.createRadialGradient(w / 2, h * 0.4, 60, w / 2, h / 2, h * 0.7);
  bg.addColorStop(0, '#8a5a2c');
  bg.addColorStop(0.6, '#4b2a1a');
  bg.addColorStop(1, '#1e100b');
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  // swishy painterly strokes
  for (let i = 0; i < 60; i++) {
    g.strokeStyle = `rgba(${200 + rnd() * 55},${140 + rnd() * 60},${60 + rnd() * 40},${0.04 + rnd() * 0.05})`;
    g.lineWidth = 10 + rnd() * 30;
    g.beginPath();
    const x = rnd() * w,
      y = rnd() * h;
    g.moveTo(x, y);
    g.quadraticCurveTo(x + 80, y - 60 + rnd() * 120, x + 160, y + rnd() * 40);
    g.stroke();
  }
  // curtain
  g.fillStyle = '#7d1f2b';
  g.beginPath();
  g.moveTo(0, 0);
  g.lineTo(190, 0);
  g.quadraticCurveTo(150, 300, 40, 520);
  g.lineTo(0, 560);
  g.fill();
  g.strokeStyle = 'rgba(0,0,0,0.25)';
  g.lineWidth = 6;
  for (let i = 0; i < 4; i++) {
    g.beginPath();
    g.moveTo(30 + i * 40, 0);
    g.quadraticCurveTo(20 + i * 30, 250, 10 + i * 10, 480);
    g.stroke();
  }
  drawMug(g, w / 2 + 20, h * 0.56, 520, { wink, cigar: true, glass: true, hat: '#34295a', suit: '#27254a' });
  // name plate
  g.fillStyle = '#d9a441';
  g.strokeStyle = '#5c3c0e';
  g.lineWidth = 5;
  g.beginPath();
  g.roundRect(w / 2 - 190, h - 96, 380, 66, 12);
  g.fill();
  g.stroke();
  g.fillStyle = '#3a2408';
  g.font = `38px ${FONT_DECO}`;
  g.textAlign = 'center';
  g.fillText('"BIG SAL" MORETTI', w / 2, h - 50);
  // varnish vignette
  const v = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.45)');
  g.fillStyle = v;
  g.fillRect(0, 0, w, h);
  return c;
}

/** The secret-ink layer on the portrait: cherry -> hat -> crow -> moon, "LAST NUMBER OF EACH" */
export function secretInkCanvas() {
  const w = 768,
    h = 960;
  const [c, g] = makeCanvas(w, h);
  g.clearRect(0, 0, w, h);
  const col = '#ffffff';
  g.shadowColor = '#ffffff';
  g.shadowBlur = 18;
  g.font = `64px ${FONT_TYPE}`;
  g.textAlign = 'center';
  g.fillStyle = col;
  g.fillText('MY SAFE CODE', w / 2, 120);
  const icons = ['cherry', 'hat', 'crow', 'moon'];
  const pos = [
    [150, 310],
    [600, 310],
    [150, 590],
    [600, 590],
  ];
  icons.forEach((ic, i) => {
    g.lineWidth = 6;
    g.strokeStyle = col;
    g.beginPath();
    g.arc(pos[i][0], pos[i][1], 100, 0, 7);
    g.stroke();
    drawIcon(g, ic, pos[i][0], pos[i][1], 110, col);
    g.font = `70px ${FONT_TYPE}`;
    g.fillText(String(i + 1), pos[i][0] + (i % 2 ? 90 : -90), pos[i][1] - 90);
  });
  // arrows 1->2, 2->3, 3->4
  const arrow = (x1: number, y1: number, x2: number, y2: number) => {
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
    const a = Math.atan2(y2 - y1, x2 - x1);
    g.beginPath();
    g.moveTo(x2, y2);
    g.lineTo(x2 - 34 * Math.cos(a - 0.45), y2 - 34 * Math.sin(a - 0.45));
    g.lineTo(x2 - 34 * Math.cos(a + 0.45), y2 - 34 * Math.sin(a + 0.45));
    g.closePath();
    g.fill();
  };
  arrow(280, 310, 470, 310);
  arrow(510, 395, 250, 515);
  arrow(280, 590, 470, 590);
  g.font = `56px ${FONT_TYPE}`;
  g.fillText('LAST NUMBER', w / 2, 770);
  g.fillText('OF EACH YEAR', w / 2, 832);
  return c;
}

// ---------- bottle label (wraps the front of the bottle)
export function labelCanvas(b: ShelfBottle) {
  const w = 512,
    h = 384;
  const [c, g] = makeCanvas(w, h);
  g.fillStyle = b.label;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = b.glass;
  g.lineWidth = 14;
  g.strokeRect(12, 12, w - 24, h - 24);
  g.lineWidth = 3;
  g.strokeRect(28, 28, w - 56, h - 56);
  drawIcon(g, b.icon, 110, 150, 130, b.glass);
  g.fillStyle = '#2a1710';
  g.textAlign = 'center';
  const words = b.name.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const wd of words) {
    if ((cur + ' ' + wd).trim().length > 11 && cur) {
      lines.push(cur);
      cur = wd;
    } else cur = (cur + ' ' + wd).trim();
  }
  lines.push(cur);
  g.font = `${lines.length > 2 ? 40 : 48}px ${FONT_DECO}`;
  lines.forEach((l, i) => g.fillText(l, 340, 100 + i * (lines.length > 2 ? 46 : 56) - (lines.length - 2) * 10));
  // big year
  g.fillStyle = b.glass;
  g.beginPath();
  g.roundRect(96, 258, 320, 92, 16);
  g.fill();
  g.fillStyle = '#fffaf0';
  g.font = `bold 84px ${FONT_DECO}`;
  g.fillText(String(b.year), 256, 334);
  return c;
}

// ---------- paper props for the cork board
function paperBase(w: number, h: number, color = '#efe2c0'): [HTMLCanvasElement, Ctx] {
  const [c, g] = makeCanvas(w, h);
  g.fillStyle = color;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 60; i++) {
    g.fillStyle = `rgba(120,80,30,${rnd() * 0.05})`;
    g.beginPath();
    g.ellipse(rnd() * w, rnd() * h, 10 + rnd() * 50, 6 + rnd() * 30, rnd() * 3, 0, 7);
    g.fill();
  }
  g.strokeStyle = 'rgba(90,60,20,0.35)';
  g.lineWidth = 6;
  g.strokeRect(3, 3, w - 6, h - 6);
  return [c, g];
}

export function wantedPosterCanvas(name: string, crime: string, reward: string, mug: MugOpts) {
  const w = 512,
    h = 704;
  const [c, g] = paperBase(w, h, '#ead9ad');
  g.fillStyle = '#2a1710';
  g.textAlign = 'center';
  g.font = `92px ${FONT_DECO}`;
  g.fillText('WANTED', w / 2, 104);
  g.fillRect(50, 122, w - 100, 6);
  g.fillStyle = '#cdb98a';
  g.fillRect(86, 148, w - 172, 300);
  g.save();
  g.beginPath();
  g.rect(86, 148, w - 172, 300);
  g.clip();
  drawMug(g, w / 2, 330, 300, mug);
  g.restore();
  g.strokeStyle = '#2a1710';
  g.lineWidth = 6;
  g.strokeRect(86, 148, w - 172, 300);
  g.fillStyle = '#2a1710';
  g.font = `44px ${FONT_DECO}`;
  g.fillText(name, w / 2, 506);
  g.font = `30px ${FONT_TYPE}`;
  wrapText(g, crime, w / 2, 554, w - 90, 36);
  g.fillStyle = '#a3222f';
  g.font = `40px ${FONT_DECO}`;
  g.fillText(reward, w / 2, 668);
  return c;
}

export function newspaperCanvas() {
  const w = 640,
    h = 800;
  const [c, g] = paperBase(w, h, '#e9e4d4');
  g.fillStyle = '#1c1b19';
  g.textAlign = 'center';
  g.font = `58px ${FONT_DECO}`;
  g.fillText('THE CITY TOOTER', w / 2, 76);
  g.fillRect(30, 92, w - 60, 5);
  g.font = `20px ${FONT_TYPE}`;
  g.fillText('FRIDAY EDITION  ·  1931  ·  TWO CENTS', w / 2, 122);
  g.fillRect(30, 134, w - 60, 2);
  g.font = `bold 78px ${FONT_UI}`;
  g.fillText('GOLDEN FEDORA', w / 2, 222);
  g.fillText('STOLEN!', w / 2, 302);
  g.font = `28px ${FONT_TYPE}`;
  g.fillText('Museum guard: "I only blinked once!"', w / 2, 350);
  // picture: the fedora on its stand
  g.fillStyle = '#cfc8b4';
  g.fillRect(60, 380, 250, 230);
  g.strokeStyle = '#1c1b19';
  g.lineWidth = 4;
  g.strokeRect(60, 380, 250, 230);
  drawIcon(g, 'hat', 185, 480, 170, '#3a382f');
  g.fillStyle = '#3a382f';
  g.fillRect(175, 520, 20, 60);
  g.fillRect(135, 578, 100, 12);
  g.font = `18px ${FONT_TYPE}`;
  g.fillStyle = '#1c1b19';
  g.fillText('The hat, before it went missing.', 185, 636);
  // fake columns of text
  g.fillStyle = 'rgba(28,27,25,0.55)';
  for (let col = 0; col < 2; col++)
    for (let i = 0; i < 26; i++) {
      const x = 340 + col * 0,
        y = 386 + i * 15;
      if (col === 0) g.fillRect(x, y, 240 - (i % 7 === 6 ? 90 : rnd() * 30), 6);
    }
  for (let i = 0; i < 8; i++) g.fillRect(60, 664 + i * 15, w - 120 - rnd() * 60, 6);
  return c;
}

export function codedNoteCanvas(word: string) {
  const w = 640,
    h = 420;
  const [c, g] = paperBase(w, h, '#f4ecd0');
  g.fillStyle = '#2a1710';
  g.textAlign = 'center';
  g.font = `40px ${FONT_TYPE}`;
  g.fillText("TONIGHT'S PASSWORD", w / 2, 70);
  g.font = `24px ${FONT_TYPE}`;
  g.fillText('Do NOT tell Lou. He tells everybody.', w / 2, 112);
  const n = word.length;
  const cw = 108;
  const x0 = w / 2 - (n * cw) / 2 + cw / 2;
  for (let i = 0; i < n; i++) drawSymbol(g, word[i], x0 + i * cw, 230, 92);
  g.font = `30px ${FONT_TYPE}`;
  g.fillStyle = '#a3222f';
  g.textAlign = 'right';
  g.fillText('- Mama Rosa', w - 50, 380);
  return c;
}

export function drawSymbol(g: Ctx, letter: string, cx: number, cy: number, size: number) {
  const { suit, dots } = encodeLetter(letter);
  g.save();
  g.fillStyle = '#fbf6e6';
  g.strokeStyle = '#2a1710';
  g.lineWidth = 4;
  g.beginPath();
  g.roundRect(cx - size / 2, cy - size * 0.75, size, size * 1.5, 12);
  g.fill();
  g.stroke();
  g.fillStyle = suit === '♥' || suit === '♦' ? '#c2283a' : suit === '★' ? '#c58a12' : '#1c1b19';
  g.textAlign = 'center';
  g.font = `${size * 0.72}px serif`;
  g.fillText(suit, cx, cy + size * 0.02);
  const r = size * 0.065;
  const gap = size * 0.2;
  const perRow = 3;
  for (let i = 0; i < dots; i++) {
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, dots - row * perRow);
    const col = i % perRow;
    const x = cx + (col - (inRow - 1) / 2) * gap;
    const y = cy + size * 0.3 + row * gap * 0.9;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  }
  g.restore();
}

export function memoCanvas(lines: string[], color = '#f6f0c2', sig = '') {
  const w = 512,
    h = 512;
  const [c, g] = paperBase(w, h, color);
  g.fillStyle = '#2a1710';
  g.font = `34px ${FONT_TYPE}`;
  g.textAlign = 'left';
  let y = 80;
  for (const l of lines) {
    y = wrapText(g, l, 50, y, w - 100, 44, 'left') + 20;
  }
  if (sig) {
    g.fillStyle = '#a3222f';
    g.textAlign = 'right';
    g.fillText(sig, w - 50, h - 50);
  }
  return c;
}

export function recordLabelCanvas() {
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = '#c2283a';
  g.beginPath();
  g.arc(128, 128, 128, 0, 7);
  g.fill();
  g.strokeStyle = '#f5d27a';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(128, 128, 114, 0, 7);
  g.stroke();
  g.fillStyle = '#fff3cf';
  g.textAlign = 'center';
  g.font = `34px ${FONT_DECO}`;
  g.fillText("BIG SAL'S", 128, 84);
  g.fillText('THEME', 128, 200);
  g.fillStyle = '#1c1b19';
  g.beginPath();
  g.arc(128, 128, 12, 0, 7);
  g.fill();
  return c;
}

export function clockFaceCanvas() {
  const [c, g] = makeCanvas(256, 256);
  g.fillStyle = '#f3e9cf';
  g.beginPath();
  g.arc(128, 128, 128, 0, 7);
  g.fill();
  g.fillStyle = '#2a1710';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `30px ${FONT_DECO}`;
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    g.fillText(String(i), 128 + Math.cos(a) * 98, 130 + Math.sin(a) * 98);
  }
  return c;
}

export function crateStampCanvas(text: string, icon?: string) {
  const [c, g] = makeCanvas(256, 256);
  g.drawImage(woodTexture('#a8773f', '#6b4520', 4, 256, 256), 0, 0);
  g.strokeStyle = 'rgba(60,30,10,0.7)';
  g.lineWidth = 14;
  g.strokeRect(7, 7, 242, 242);
  g.fillStyle = 'rgba(40,20,8,0.8)';
  g.textAlign = 'center';
  if (icon) drawIcon(g, icon, 128, 100, 110, 'rgba(40,20,8,0.8)');
  g.font = `30px ${FONT_DECO}`;
  const ls = text.split('\n');
  ls.forEach((l, i) => g.fillText(l, 128, (icon ? 190 : 120) + i * 34));
  return c;
}

export function signCanvas(text: string, w = 512, h = 128, bg = '#1c1b19', fg = '#e3b341') {
  const [c, g] = makeCanvas(w, h);
  g.fillStyle = bg;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = fg;
  g.lineWidth = 6;
  g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.font = `${h * 0.42}px ${FONT_DECO}`;
  g.fillText(text, w / 2, h / 2 + 4);
  return c;
}

export function wrapText(g: Ctx, text: string, x: number, y: number, maxW: number, lh: number, align: CanvasTextAlign = 'center') {
  g.textAlign = align;
  const words = text.split(' ');
  let line = '';
  for (const wd of words) {
    const test = line ? line + ' ' + wd : wd;
    if (g.measureText(test).width > maxW && line) {
      g.fillText(line, x, y);
      line = wd;
      y += lh;
    } else line = test;
  }
  if (line) g.fillText(line, x, y);
  return y;
}

/** Pistachio the parrot, for the HUD */
export function parrotAvatar(size = 160) {
  const [c, g] = makeCanvas(size, size);
  g.translate(size / 2, size / 2);
  g.scale(size / 200, size / 200);
  g.lineJoin = 'round';
  g.strokeStyle = '#1e3a1a';
  g.lineWidth = 6;
  // body
  g.fillStyle = '#6cc24a';
  g.beginPath();
  g.ellipse(0, 30, 58, 66, 0, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = '#d7f29a';
  g.beginPath();
  g.ellipse(4, 46, 34, 42, 0, 0, 7);
  g.fill();
  // head
  g.fillStyle = '#7bd257';
  g.beginPath();
  g.arc(0, -36, 50, 0, 7);
  g.fill();
  g.stroke();
  // crest
  g.fillStyle = '#ff6b4a';
  g.beginPath();
  g.moveTo(-14, -80);
  g.quadraticCurveTo(-10, -112, 8, -96);
  g.quadraticCurveTo(22, -116, 26, -88);
  g.quadraticCurveTo(12, -78, -14, -80);
  g.fill();
  g.stroke();
  // eyes
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(-18, -42, 15, 0, 7);
  g.arc(22, -42, 15, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = '#1c1b19';
  g.beginPath();
  g.arc(-14, -40, 7, 0, 7);
  g.arc(26, -40, 7, 0, 7);
  g.fill();
  // beak
  g.fillStyle = '#ffb52e';
  g.beginPath();
  g.moveTo(-10, -26);
  g.quadraticCurveTo(4, -34, 18, -26);
  g.quadraticCurveTo(14, 4, 2, 8);
  g.quadraticCurveTo(-6, -4, -10, -26);
  g.fill();
  g.stroke();
  // tiny detective hat
  g.fillStyle = '#5a4630';
  g.beginPath();
  g.ellipse(0, -78, 52, 10, -0.1, 0, 7);
  g.fill();
  g.stroke();
  return c;
}
