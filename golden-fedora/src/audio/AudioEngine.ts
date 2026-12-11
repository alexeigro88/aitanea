// Everything you hear is synthesized here with the Web Audio API. No audio files.
import { State } from '../core/State';

const NOTE: Record<string, number> = {};
{
  const names = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  for (let o = 0; o < 8; o++) names.forEach((n, i) => (NOTE[n + o] = 440 * Math.pow(2, (i - 9 + (o - 4) * 12) / 12)));
}
export const hz = (n: string) => NOTE[n] ?? 440;

// chime bottle notes (C major pentatonic)
export const CHIME_NOTE: Record<string, string> = { green: 'C5', blue: 'D5', red: 'E5', gold: 'G5', purple: 'A5' };

class Audio {
  ctx: AudioContext | null = null;
  master!: GainNode;
  musicBus!: GainNode;
  sfxBus!: GainNode;
  private noiseBuf!: AudioBuffer;
  private musicTimer: number | null = null;
  private nextStep = 0;
  private seqStep = 0;
  private musicStyle: 'office' | 'none' = 'none';
  private duck = 1;

  /** Must be called from a user gesture. */
  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    const ctx = (this.ctx = new AC());
    this.master = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    this.master.connect(comp).connect(ctx.destination);
    this.musicBus = ctx.createGain();
    this.sfxBus = ctx.createGain();
    // a tiny room reverb for warmth
    const conv = ctx.createConvolver();
    conv.buffer = this.impulse(1.6, 2.6);
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    this.musicBus.connect(this.master);
    this.sfxBus.connect(this.master);
    this.musicBus.connect(conv);
    this.sfxBus.connect(conv);
    conv.connect(wet).connect(this.master);
    this.noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.applyVolume();
    State.on((ev) => ev === 'settings' && this.applyVolume());
  }

  applyVolume() {
    if (!this.ctx) return;
    this.master.gain.value = State.settings.volume;
    this.musicBus.gain.value = State.settings.music * 0.55 * this.duck;
    this.sfxBus.gain.value = 0.9;
  }
  /** Lower the music for a moment (gramophone tune, jingles). */
  duckMusic(seconds: number) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const g = this.musicBus.gain;
    const base = State.settings.music * 0.55;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(base * 0.12, t, 0.15);
    g.setTargetAtTime(base, t + seconds, 0.6);
  }

  private impulse(seconds: number, decay: number) {
    const ctx = this.ctx!;
    const len = ctx.sampleRate * seconds;
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  // ---------- building blocks
  private tone(
    freq: number,
    t: number,
    dur: number,
    opt: { type?: OscillatorType; gain?: number; attack?: number; bus?: GainNode; slideTo?: number; filter?: number; q?: number; detune?: number } = {},
  ) {
    const ctx = this.ctx;
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = opt.type ?? 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (opt.detune) o.detune.value = opt.detune;
    if (opt.slideTo) o.frequency.exponentialRampToValueAtTime(opt.slideTo, t + dur);
    const peak = opt.gain ?? 0.2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + (opt.attack ?? 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node: AudioNode = o;
    if (opt.filter) {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = opt.filter;
      f.Q.value = opt.q ?? 0.7;
      node.connect(f);
      node = f;
    }
    node.connect(g).connect(opt.bus ?? this.sfxBus);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  private noise(t: number, dur: number, opt: { gain?: number; type?: BiquadFilterType; freq?: number; q?: number; bus?: GainNode; sweepTo?: number; attack?: number } = {}) {
    const ctx = this.ctx;
    if (!ctx) return;
    const s = ctx.createBufferSource();
    s.buffer = this.noiseBuf;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = opt.type ?? 'bandpass';
    f.frequency.setValueAtTime(opt.freq ?? 2000, t);
    if (opt.sweepTo) f.frequency.exponentialRampToValueAtTime(opt.sweepTo, t + dur);
    f.Q.value = opt.q ?? 1;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(opt.gain ?? 0.2, t + (opt.attack ?? 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(opt.bus ?? this.sfxBus);
    s.start(t, Math.random());
    s.stop(t + dur + 0.05);
  }

  get now() {
    return this.ctx ? this.ctx.currentTime : 0;
  }

  // ---------- sound effects
  click() {
    const t = this.now;
    this.tone(900, t, 0.05, { type: 'triangle', gain: 0.12 });
    this.noise(t, 0.03, { freq: 3000, gain: 0.08 });
  }
  hover() {
    this.tone(1400, this.now, 0.04, { type: 'sine', gain: 0.03 });
  }
  pickup() {
    const t = this.now;
    this.tone(660, t, 0.09, { type: 'triangle', gain: 0.15 });
    this.tone(990, t + 0.07, 0.14, { type: 'triangle', gain: 0.15 });
  }
  paper() {
    const t = this.now;
    this.noise(t, 0.18, { freq: 4500, q: 0.6, gain: 0.12, sweepTo: 2500 });
    this.noise(t + 0.1, 0.12, { freq: 6000, q: 0.8, gain: 0.07 });
  }
  bonk() {
    const t = this.now;
    this.tone(220, t, 0.18, { type: 'sine', gain: 0.3, slideTo: 90 });
    this.tone(330, t, 0.08, { type: 'square', gain: 0.05, filter: 900 });
  }
  wahwah() {
    const t = this.now;
    const notes = [hz('D#4'), hz('D4'), hz('C#4'), hz('C4')];
    notes.forEach((f, i) => {
      const st = t + i * 0.32;
      const dur = i === 3 ? 0.9 : 0.3;
      this.brass(f, st, dur, 0.16, true);
    });
  }
  /** muted-trumpet-ish voice */
  brass(freq: number, t: number, dur: number, gain = 0.14, wah = false, bus?: GainNode) {
    const ctx = this.ctx;
    if (!ctx) return;
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(freq * 0.97, t);
    o.frequency.linearRampToValueAtTime(freq, t + 0.05);
    const vib = ctx.createOscillator();
    vib.frequency.value = 5.5;
    const vg = ctx.createGain();
    vg.gain.setValueAtTime(0, t);
    vg.gain.linearRampToValueAtTime(freq * 0.012, t + dur * 0.6);
    vib.connect(vg).connect(o.frequency);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 2.2;
    f.frequency.setValueAtTime(wah ? 500 : 1300, t);
    if (wah) {
      f.frequency.linearRampToValueAtTime(1500, t + dur * 0.35);
      f.frequency.linearRampToValueAtTime(450, t + dur);
    }
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.03);
    g.gain.setValueAtTime(gain, t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f).connect(g).connect(bus ?? this.sfxBus);
    o.start(t);
    vib.start(t);
    o.stop(t + dur + 0.05);
    vib.stop(t + dur + 0.05);
  }
  /** glassy bottle chime */
  chime(color: string, when = 0) {
    const t = this.now + when;
    const f = hz(CHIME_NOTE[color] ?? 'C5');
    this.tone(f, t, 1.1, { type: 'sine', gain: 0.28, attack: 0.002 });
    this.tone(f * 2.76, t, 0.35, { type: 'sine', gain: 0.07, attack: 0.001 });
    this.tone(f * 5.4, t, 0.12, { type: 'sine', gain: 0.04, attack: 0.001 });
    this.noise(t, 0.02, { freq: 5000, gain: 0.08 });
  }
  /** scratchy gramophone voice for one note */
  gramoNote(color: string, when: number, dur = 0.42) {
    const t = this.now + when;
    const f = hz(CHIME_NOTE[color] ?? 'C5') / 2;
    this.brass(f, t, dur, 0.2);
    this.tone(f * 2, t, dur, { type: 'triangle', gain: 0.05 });
  }
  crackle(seconds: number) {
    const t = this.now;
    this.noise(t, seconds, { type: 'highpass', freq: 5000, gain: 0.018, attack: 0.1 });
    for (let i = 0; i < seconds * 9; i++) this.noise(t + Math.random() * seconds, 0.008, { freq: 2500 + Math.random() * 3000, gain: 0.09, q: 3 });
  }
  needleDrop() {
    const t = this.now;
    this.noise(t, 0.25, { freq: 800, gain: 0.2, sweepTo: 3000, q: 0.5 });
    this.tone(120, t, 0.12, { gain: 0.2, slideTo: 60 });
  }
  clink() {
    const t = this.now;
    const f = 2200 + Math.random() * 900;
    this.tone(f, t, 0.25, { type: 'sine', gain: 0.12, attack: 0.001 });
    this.tone(f * 1.52, t, 0.12, { type: 'sine', gain: 0.07, attack: 0.001 });
  }
  chips(count = 5) {
    const t = this.now;
    for (let i = 0; i < Math.min(count, 14); i++) {
      const st = t + i * 0.055 + Math.random() * 0.02;
      const f = 3200 + Math.random() * 1600;
      this.tone(f, st, 0.07, { type: 'triangle', gain: 0.1, attack: 0.001 });
      this.noise(st, 0.03, { freq: 6000, gain: 0.07, q: 2 });
    }
  }
  drawer() {
    const t = this.now;
    this.noise(t, 0.55, { type: 'lowpass', freq: 500, gain: 0.3, sweepTo: 260, attack: 0.05 });
    this.tone(90, t + 0.5, 0.14, { gain: 0.35, slideTo: 55 });
  }
  squeak() {
    const t = this.now;
    this.tone(900, t, 0.5, { type: 'sawtooth', gain: 0.045, slideTo: 1500, filter: 2600, q: 6 });
    this.tone(1300, t + 0.45, 0.35, { type: 'sawtooth', gain: 0.035, slideTo: 800, filter: 2600, q: 6 });
  }
  lidOpen() {
    const t = this.now;
    this.noise(t, 0.2, { type: 'lowpass', freq: 900, gain: 0.2, sweepTo: 400 });
    this.tone(180, t + 0.16, 0.1, { gain: 0.2, slideTo: 120 });
  }
  crate() {
    const t = this.now;
    this.noise(t, 0.3, { type: 'lowpass', freq: 1200, gain: 0.3, sweepTo: 300 });
    this.tone(140, t, 0.12, { type: 'square', gain: 0.1, filter: 500, slideTo: 80 });
    this.tone(110, t + 0.18, 0.15, { type: 'square', gain: 0.1, filter: 500, slideTo: 70 });
  }
  keyBeep(n = 0) {
    this.tone(700 + n * 45, this.now, 0.09, { type: 'square', gain: 0.07, filter: 2400 });
  }
  safeBuzz() {
    const t = this.now;
    this.tone(110, t, 0.35, { type: 'sawtooth', gain: 0.14, filter: 700 });
    this.tone(117, t, 0.35, { type: 'sawtooth', gain: 0.14, filter: 700 });
  }
  dialTick() {
    const t = this.now;
    this.noise(t, 0.025, { freq: 2600, q: 4, gain: 0.25 });
    this.tone(1800, t, 0.03, { type: 'square', gain: 0.04 });
  }
  thunk() {
    const t = this.now;
    this.tone(120, t, 0.25, { gain: 0.5, slideTo: 45 });
    this.noise(t, 0.12, { type: 'lowpass', freq: 600, gain: 0.3 });
  }
  safeOpen() {
    const t = this.now;
    for (let i = 0; i < 4; i++) this.noise(t + i * 0.11, 0.03, { freq: 2200, q: 5, gain: 0.25 });
    this.tone(95, t + 0.5, 0.4, { gain: 0.5, slideTo: 50 });
    this.noise(t + 0.5, 0.2, { type: 'lowpass', freq: 500, gain: 0.35 });
    this.sparkle(0.75);
  }
  sparkle(delay = 0) {
    const t = this.now + delay;
    const ns = ['E6', 'G6', 'B6', 'E7', 'G7'];
    ns.forEach((n, i) => this.tone(hz(n), t + i * 0.06, 0.5, { type: 'sine', gain: 0.09, attack: 0.002 }));
  }
  /** short happy fanfare for a solved puzzle */
  solved() {
    const t = this.now + 0.05;
    const seq: [string, number, number][] = [
      ['C5', 0, 0.14],
      ['E5', 0.13, 0.14],
      ['G5', 0.26, 0.14],
      ['C6', 0.39, 0.5],
    ];
    seq.forEach(([n, st, d]) => {
      this.brass(hz(n), t + st, d, 0.13);
      this.tone(hz(n), t + st, d + 0.2, { type: 'triangle', gain: 0.1 });
    });
    this.sparkle(0.5);
  }
  /** big room-unlock jingle */
  roomUnlock() {
    this.duckMusic(4);
    const t = this.now + 0.1;
    const mel: [string, number, number][] = [
      ['G4', 0, 0.16],
      ['C5', 0.16, 0.16],
      ['E5', 0.32, 0.16],
      ['G5', 0.48, 0.3],
      ['E5', 0.8, 0.14],
      ['G5', 0.96, 0.9],
    ];
    mel.forEach(([n, st, d]) => {
      this.brass(hz(n), t + st, d, 0.16);
      this.brass(hz(n) * 1.5, t + st, d, 0.06);
    });
    [
      ['C3', 0],
      ['G2', 0.48],
      ['C3', 0.96],
    ].forEach(([n, st]) => this.tone(hz(n as string), t + (st as number), 0.5, { type: 'triangle', gain: 0.3 }));
    for (let i = 0; i < 10; i++) this.tone(1800 + Math.random() * 2600, t + 1 + i * 0.07, 0.4, { gain: 0.05, attack: 0.002 });
    this.noise(t + 0.96, 1.2, { type: 'highpass', freq: 6000, gain: 0.08, attack: 0.01 });
  }
  doorOpen() {
    const t = this.now;
    this.thunk();
    this.tone(300, t + 0.3, 1.2, { type: 'sawtooth', gain: 0.03, slideTo: 520, filter: 1400, q: 8 });
    this.noise(t + 0.3, 1.1, { type: 'lowpass', freq: 400, gain: 0.1, attack: 0.3 });
  }
  peephole() {
    const t = this.now;
    this.noise(t, 0.08, { freq: 1500, gain: 0.3, q: 2 });
    this.noise(t + 0.5, 0.08, { freq: 1100, gain: 0.3, q: 2 });
  }
  flashlight(on: boolean) {
    this.tone(on ? 1500 : 1000, this.now, 0.04, { type: 'square', gain: 0.07, filter: 3000 });
  }
  uvHum() {
    const t = this.now;
    this.tone(hz('A5'), t, 1.4, { gain: 0.05, attack: 0.3 });
    this.tone(hz('E6'), t + 0.2, 1.4, { gain: 0.04, attack: 0.3 });
    this.tone(hz('C#7'), t + 0.4, 1.2, { gain: 0.03, attack: 0.3 });
  }
  step() {
    const t = this.now;
    this.noise(t, 0.07, { type: 'lowpass', freq: 240 + Math.random() * 120, gain: 0.16 });
  }
  /** parrot talk: a few quick pitched chirps */
  parrot(len = 6) {
    const t = this.now;
    for (let i = 0; i < len; i++) {
      const st = t + i * 0.075;
      const f = 900 + Math.random() * 900;
      this.tone(f, st, 0.06, { type: 'square', gain: 0.045, slideTo: f * (0.7 + Math.random() * 0.8), filter: 3500 });
    }
  }
  squawk() {
    const t = this.now;
    this.tone(1200, t, 0.22, { type: 'sawtooth', gain: 0.09, slideTo: 2100, filter: 3200, q: 4 });
    this.noise(t, 0.2, { freq: 2600, q: 2, gain: 0.07 });
  }
  uiOpen() {
    this.tone(520, this.now, 0.08, { type: 'triangle', gain: 0.1, slideTo: 780 });
  }
  uiClose() {
    this.tone(680, this.now, 0.08, { type: 'triangle', gain: 0.08, slideTo: 440 });
  }
  wink() {
    this.tone(1900, this.now, 0.12, { gain: 0.05, slideTo: 2600 });
  }

  // ---------- music: a small swing sequencer
  startMusic(style: 'office') {
    if (!this.ctx || this.musicStyle === style) return;
    this.musicStyle = style;
    this.nextStep = this.ctx.currentTime + 0.2;
    this.seqStep = 0;
    if (this.musicTimer) clearInterval(this.musicTimer);
    this.musicTimer = window.setInterval(() => this.schedule(), 60);
  }
  stopMusic() {
    this.musicStyle = 'none';
    if (this.musicTimer) clearInterval(this.musicTimer);
    this.musicTimer = null;
  }

  // 12-bar minor blues in C, slow and smoky. 8 swung eighths per bar.
  private readonly bars = ['Cm', 'Cm', 'Cm', 'Cm', 'Fm', 'Fm', 'Cm', 'Cm', 'G7', 'Fm', 'Cm', 'G7'];
  private readonly chordTones: Record<string, string[]> = {
    Cm: ['C', 'D#', 'G', 'A#'],
    Fm: ['F', 'G#', 'C', 'D#'],
    G7: ['G', 'B', 'D', 'F'],
  };
  private readonly walk: Record<string, string[]> = {
    Cm: ['C2', 'D#2', 'G2', 'A2'],
    Fm: ['F2', 'G#2', 'C3', 'D3'],
    G7: ['G2', 'B2', 'D3', 'F2'],
  };
  private readonly licks: (string | null)[][] = [
    ['G4', null, 'A#4', 'C5', null, 'D#5', 'C5', null],
    ['C5', null, null, 'A#4', 'G4', null, 'F4', 'G4'],
    [null, 'D#5', 'D5', 'C5', null, 'A#4', null, 'C5'],
    ['G4', 'A#4', null, 'G4', 'F4', 'D#4', null, 'C4'],
    [null, null, 'C5', null, 'D#5', null, 'F5', 'D#5'],
  ];
  private lick: (string | null)[] | null = null;

  private schedule() {
    const ctx = this.ctx;
    if (!ctx || this.musicStyle === 'none') return;
    const bpm = 104;
    const beat = 60 / bpm;
    while (this.nextStep < ctx.currentTime + 0.25) {
      const s = this.seqStep;
      const bar = Math.floor(s / 8) % 12;
      const e = s % 8; // eighth index in bar
      const beatIdx = Math.floor(e / 2);
      const off = e % 2 === 1;
      const t = this.nextStep;
      const chord = this.bars[bar];
      const bus = this.musicBus;

      // walking bass on the beats
      if (!off) {
        const n = this.walk[chord][beatIdx];
        this.tone(hz(n), t, beat * 0.95, { type: 'triangle', gain: 0.34, bus, attack: 0.01 });
        this.tone(hz(n) * 2, t, beat * 0.4, { type: 'sine', gain: 0.06, bus });
      } else if (Math.random() < 0.12) {
        const n = this.walk[chord][beatIdx];
        this.tone(hz(n) * 1.06, t, beat * 0.3, { type: 'triangle', gain: 0.16, bus });
      }
      // brushes: ride pattern ding, ding-a-ding
      if (!off || beatIdx % 2 === 1) this.noise(t, off ? 0.05 : 0.09, { type: 'highpass', freq: 7000, gain: off ? 0.035 : 0.06, bus });
      if (!off && beatIdx % 2 === 1) this.noise(t, 0.16, { type: 'bandpass', freq: 1800, q: 0.6, gain: 0.07, bus, attack: 0.02 });
      // piano comping: off-beat stabs
      if ((e === 3 || e === 6) && Math.random() < 0.8) {
        const tones = this.chordTones[chord];
        tones.forEach((n, i) => this.tone(hz(n + (i < 2 ? '4' : '4')), t, 0.28, { type: 'triangle', gain: 0.05, bus, filter: 1800 }));
      }
      // lead: a lazy muted trumpet lick, every other bar or so
      if (e === 0) this.lick = bar % 2 === 0 && Math.random() < 0.75 ? this.licks[Math.floor(Math.random() * this.licks.length)] : null;
      if (this.lick && this.lick[e]) {
        let n = this.lick[e]!;
        if (chord === 'Fm') n = n.replace('G4', 'G#4').replace('G5', 'G#5');
        if (chord === 'G7') n = n.replace('D#', 'D').replace('A#', 'B').replace('C5', 'B4').replace('C4', 'D4');
        this.brass(hz(n), t, beat * (off ? 0.45 : 0.6), 0.055, false, bus);
      }

      // swing: long-short eighths
      this.nextStep += off ? beat * 0.36 : beat * 0.64;
      this.seqStep++;
    }
  }
}

export const AudioFX = new Audio();
