// Single source of truth for progress + settings. Saved to localStorage (best effort).

export type Quality = 'low' | 'medium' | 'high';
export type TextSize = 's' | 'm' | 'l';

export interface Settings {
  sensitivity: number; // 0.2 .. 2
  volume: number; // 0..1 master
  music: number; // 0..1
  quality: Quality;
  textSize: TextSize;
}

export interface SaveData {
  version: 1;
  room: number;
  solved: string[];
  flags: Record<string, boolean>;
  items: string[];
  chips: number;
  hintsUsed: number;
  hintLevel: Record<string, number>;
  notesRead: string[];
  hiddenChipsFound: string[];
  challenge: boolean;
  time: number; // seconds played
  finishedRooms: number[];
}

type Listener = (ev: string, data?: unknown) => void;

const SAVE_KEY = 'golden-fedora-save-v1';
const SETTINGS_KEY = 'golden-fedora-settings-v1';

function freshSave(): SaveData {
  return {
    version: 1,
    room: 1,
    solved: [],
    flags: {},
    items: ['flashlight'],
    chips: 0,
    hintsUsed: 0,
    hintLevel: {},
    notesRead: [],
    hiddenChipsFound: [],
    challenge: false,
    time: 0,
    finishedRooms: [],
  };
}

const defaultSettings: Settings = {
  sensitivity: 1,
  volume: 0.8,
  music: 0.6,
  quality: 'medium',
  textSize: 'm',
};

class StateStore {
  data: SaveData = freshSave();
  settings: Settings = { ...defaultSettings };
  private listeners: Listener[] = [];

  constructor() {
    try {
      const s = localStorage.getItem(SETTINGS_KEY);
      if (s) this.settings = { ...defaultSettings, ...JSON.parse(s) };
    } catch {
      /* storage not available: fine */
    }
  }

  on(fn: Listener) {
    this.listeners.push(fn);
  }
  emit(ev: string, data?: unknown) {
    for (const l of this.listeners) l(ev, data);
  }

  hasSave(): boolean {
    try {
      return !!localStorage.getItem(SAVE_KEY);
    } catch {
      return false;
    }
  }
  load(): boolean {
    try {
      const s = localStorage.getItem(SAVE_KEY);
      if (!s) return false;
      const d = JSON.parse(s);
      if (d.version !== 1) return false;
      this.data = { ...freshSave(), ...d };
      return true;
    } catch {
      return false;
    }
  }
  save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.data));
    } catch {
      /* ignore */
    }
  }
  reset(challenge = false) {
    this.data = freshSave();
    this.data.challenge = challenge;
    this.save();
  }
  saveSettings() {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(this.settings));
    } catch {
      /* ignore */
    }
    this.emit('settings');
  }

  // ---- helpers
  isSolved(id: string) {
    return this.data.solved.includes(id);
  }
  flag(id: string) {
    return !!this.data.flags[id];
  }
  setFlag(id: string, v = true) {
    if (this.data.flags[id] === v) return;
    this.data.flags[id] = v;
    this.save();
    this.emit('flag', id);
  }
  has(item: string) {
    return this.data.items.includes(item);
  }
  addItem(item: string) {
    if (this.has(item)) return;
    this.data.items.push(item);
    this.save();
    this.emit('inventory', item);
  }
  removeItem(item: string) {
    this.data.items = this.data.items.filter((i) => i !== item);
    this.save();
    this.emit('inventory');
  }
  addChips(n: number) {
    this.data.chips = Math.max(0, this.data.chips + n);
    this.save();
    this.emit('chips', n);
  }
  readNote(id: string) {
    if (!this.data.notesRead.includes(id)) {
      this.data.notesRead.push(id);
      this.save();
    }
  }
}

export const State = new StateStore();
