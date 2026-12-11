// HUD, cards, puzzle close-ups and menus. Plain DOM on top of the canvas: sharp text, tiny bundle.
import type { Game } from '../core/Game';
import { State } from '../core/State';
import { AudioFX } from '../audio/AudioEngine';
import { NOTES, codedWordHtml } from '../puzzles/notes';
import { PUZZLES, PUZZLE_BY_ID } from '../puzzles/config';
import { ITEMS, combine, itemDesc, itemIcon, itemName } from '../inventory/items';
import { parrotAvatar } from '../art/textures';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
}
function btn(label: string, cls: string, fn: () => void) {
  const b = el('button', 'btn ' + cls, label);
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    AudioFX.init();
    AudioFX.click();
    fn();
  });
  return b;
}

const CHIME_HEX: Record<string, string> = { green: '#35c46a', blue: '#3d7bf0', red: '#ee3b4b', gold: '#ffc233', purple: '#a45bf0' };

export class UI {
  root: HTMLElement;
  private hud = el('div', 'hud');
  private goalText = el('span');
  private chipNum = el('span', 'chip-num', '0');
  private chipBox = el('div', 'chips');
  private timer = el('div', 'timer');
  private reticle = el('div', 'reticle');
  private lookLabel = el('div', 'look-label');
  private toastEl = el('div', 'toast');
  private bubble = el('div', 'bubble');
  private bubbleText = el('span');
  private sidekick = el('div', 'sidekick');
  private banner = el('div', 'banner', 'Click to look around');
  private notesStrip = el('div', 'notes-strip');
  private bagBtn = el('div', 'bag-hint');
  private modalLayer = el('div', 'modal-layer');
  private inspectLayer = el('div', 'inspect-layer');
  private current: HTMLElement | null = null;
  private currentClose: (() => void) | null = null;
  private toastTimer = 0;
  private sayTimer = 0;
  private typeTimer = 0;
  modalKind = '';

  constructor(private game: Game) {
    this.root = document.getElementById('ui')!;
    // goal
    const goal = el('div', 'goal');
    goal.append(el('b', '', 'GOAL'), this.goalText);
    // chips
    this.chipBox.append(el('i', 'chip-icon'), this.chipNum);
    // sidekick
    const av = el('img', 'avatar') as HTMLImageElement;
    av.src = parrotAvatar(160).toDataURL();
    av.alt = 'Pistachio the parrot';
    this.bubble.append(this.bubbleText);
    this.sidekick.append(av, this.bubble, el('div', 'sk-key', '<kbd>H</kbd> hint'));
    const keys = el(
      'div',
      'keys',
      '<span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> walk</span><span><kbd>E</kbd> / click: use</span><span><kbd>F</kbd> flashlight</span><span><kbd>Tab</kbd> bag</span><span><kbd>Esc</kbd> pause</span>',
    );
    this.hud.append(goal, this.chipBox, this.timer, this.reticle, this.lookLabel, this.toastEl, this.sidekick, keys, this.banner, this.notesStrip, this.bagBtn);
    this.root.append(this.hud, this.inspectLayer, this.modalLayer);
    this.modalLayer.addEventListener('mousedown', (e) => {
      if (e.target === this.modalLayer && this.modalKind !== 'menu' && this.modalKind !== 'complete') this.closeModal();
    });
    State.on((ev, data) => {
      if (ev === 'chips') this.updateChips(data as number);
      if (ev === 'settings') this.applyTextSize();
    });
    this.applyTextSize();
    this.updateChips(0);
    this.setHudVisible(false);
  }

  applyTextSize() {
    const s = State.settings.textSize;
    document.documentElement.style.setProperty('--ts', s === 's' ? '0.88' : s === 'l' ? '1.22' : '1');
  }
  setHudVisible(v: boolean) {
    this.hud.style.display = v ? '' : 'none';
  }
  get inspectSurface() {
    return this.inspectLayer;
  }

  // ---------------------------------------------------------------- HUD
  setGoal(t: string) {
    if (this.goalText.textContent === t) return;
    this.goalText.textContent = t;
    this.goalText.parentElement!.classList.remove('pop');
    void this.goalText.parentElement!.offsetWidth;
    this.goalText.parentElement!.classList.add('pop');
  }
  updateChips(delta: number) {
    this.chipNum.textContent = String(State.data.chips);
    this.chipBox.style.display = State.data.chips > 0 || State.isSolved('r1.safe') ? '' : 'none';
    if (delta) {
      this.chipBox.classList.remove('bump');
      void this.chipBox.offsetWidth;
      this.chipBox.classList.add('bump');
      const f = el('div', 'chip-float', (delta > 0 ? '+' : '') + delta);
      this.chipBox.append(f);
      setTimeout(() => f.remove(), 1300);
    }
  }
  setTimer(seconds: number | null) {
    if (seconds === null) {
      this.timer.style.display = 'none';
      return;
    }
    this.timer.style.display = '';
    const m = Math.floor(seconds / 60),
      s = Math.floor(seconds % 60);
    this.timer.textContent = `⏱ ${m}:${String(s).padStart(2, '0')}`;
  }
  private lastLabel = '';
  setLook(label: string | null, x?: number, y?: number) {
    if (x !== undefined && y !== undefined) {
      this.reticle.style.left = this.lookLabel.style.left = x + 'px';
      this.reticle.style.top = y + 'px';
      this.lookLabel.style.top = y + 26 + 'px';
    } else {
      this.reticle.style.left = this.lookLabel.style.left = '50%';
      this.reticle.style.top = '50%';
      this.lookLabel.style.top = 'calc(50% + 26px)';
    }
    const l = label ?? '';
    if (l === this.lastLabel) return;
    if (l && !this.lastLabel) AudioFX.hover();
    this.lastLabel = l;
    this.reticle.classList.toggle('hot', !!l);
    this.lookLabel.textContent = l;
    this.lookLabel.classList.toggle('show', !!l);
  }
  setBanner(show: boolean, text = 'Click to look around') {
    this.banner.textContent = text;
    this.banner.classList.toggle('show', show);
  }
  toast(text: string, ms = 3200) {
    this.toastEl.textContent = text;
    this.toastEl.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove('show'), ms + text.length * 25);
  }
  /** Pistachio talks: speech bubble with a typewriter effect and parrot beeps */
  say(text: string) {
    clearTimeout(this.sayTimer);
    clearInterval(this.typeTimer);
    this.bubble.classList.add('show');
    this.sidekick.classList.add('talk');
    AudioFX.squawk();
    let i = 0;
    this.bubbleText.textContent = '';
    const dur = text.length / 45;
    this.game.room?.onParrotTalk(dur + 0.3);
    this.typeTimer = window.setInterval(() => {
      i += 2;
      this.bubbleText.textContent = text.slice(0, i);
      if (i % 12 === 0) AudioFX.parrot(2);
      if (i >= text.length) {
        clearInterval(this.typeTimer);
        this.sidekick.classList.remove('talk');
      }
    }, 44);
    this.sayTimer = window.setTimeout(() => this.bubble.classList.remove('show'), 5200 + text.length * 55);
  }
  /** coloured dots while the gramophone plays (so the sound puzzle also works without sound) */
  noteFlash(color: string | null, i: number, n: number) {
    if (color === null) {
      setTimeout(() => this.notesStrip.classList.remove('show'), 1200);
      return;
    }
    if (i === 0 || this.notesStrip.children.length !== n) {
      this.notesStrip.innerHTML = '';
      for (let k = 0; k < n; k++) this.notesStrip.append(el('i'));
    }
    this.notesStrip.classList.add('show');
    this.notesStrip.dataset.mode = 'listen';
    const d = this.notesStrip.children[i] as HTMLElement;
    d.style.background = CHIME_HEX[color];
    d.style.boxShadow = `0 0 18px ${CHIME_HEX[color]}`;
    d.classList.add('on');
  }
  noteProgress(done: number, n: number) {
    this.notesStrip.innerHTML = '';
    for (let k = 0; k < n; k++) {
      const d = el('i');
      if (k < done) {
        d.classList.add('on', 'ok');
      }
      this.notesStrip.append(d);
    }
    this.notesStrip.dataset.mode = 'play';
    this.notesStrip.classList.toggle('show', done > 0);
  }
  flashBag(name: string) {
    this.bagBtn.innerHTML = `<b>+ ${name}</b> · <kbd>Tab</kbd> bag`;
    this.bagBtn.classList.add('show');
    setTimeout(() => this.bagBtn.classList.remove('show'), 3600);
  }

  // ---------------------------------------------------------------- modal plumbing
  get modalOpen() {
    return !!this.current;
  }
  private openModal(node: HTMLElement, kind: string, onClose?: () => void) {
    if (this.current) this.closeModal(true);
    this.current = node;
    this.modalKind = kind;
    this.currentClose = onClose ?? null;
    this.modalLayer.innerHTML = '';
    this.modalLayer.append(node);
    this.modalLayer.className = 'modal-layer show kind-' + kind;
    this.game.onModal(true, kind);
  }
  closeModal(silent = false) {
    if (!this.current) return;
    const cb = this.currentClose;
    this.current = null;
    this.currentClose = null;
    this.modalLayer.className = 'modal-layer';
    this.modalLayer.innerHTML = '';
    const kind = this.modalKind;
    this.modalKind = '';
    cb?.();
    if (!silent) {
      AudioFX.uiClose();
      this.game.onModal(false, kind);
    }
  }
  private closeRow(label = 'Close') {
    const row = el('div', 'row');
    row.append(btn(`${label} <kbd>Esc</kbd>`, 'ghost', () => this.closeModal()));
    return row;
  }

  // ---------------------------------------------------------------- note cards
  showNote(id: string, after?: () => void) {
    const n = NOTES[id];
    if (!n) return;
    State.readNote(id);
    AudioFX.paper();
    const card = el('div', `card note ${n.kind}`);
    card.append(el('div', 'note-body', n.html), this.closeRow());
    this.openModal(card, 'note', after);
  }

  // ---------------------------------------------------------------- keypad (wall safe)
  openKeypad(o: { title: string; length: number; onSubmit: (code: string) => boolean }) {
    AudioFX.uiOpen();
    let code = '';
    const card = el('div', 'card keypad');
    const screen = el('div', 'kp-screen');
    const paint = () => (screen.textContent = code.padEnd(o.length, '•').split('').join(' '));
    const press = (k: string) => {
      if (k === 'C') {
        code = '';
        AudioFX.keyBeep(-2);
      } else if (k === 'OK') {
        if (code.length < o.length) {
          AudioFX.bonk();
          return;
        }
        if (o.onSubmit(code)) {
          this.closeModal();
          return;
        }
        screen.classList.remove('shake');
        void screen.offsetWidth;
        screen.classList.add('shake');
        code = '';
      } else if (code.length < o.length) {
        code += k;
        AudioFX.keyBeep(Number(k));
      }
      paint();
    };
    const grid = el('div', 'kp-grid');
    for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK']) {
      const b = el('button', 'kp-key' + (k === 'C' ? ' red' : k === 'OK' ? ' green' : ''), k);
      b.addEventListener('click', () => press(k));
      grid.append(b);
    }
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === 'Enter') press('OK');
      else if (e.key === 'Backspace') press('C');
    };
    document.addEventListener('keydown', onKey);
    card.append(el('h2', '', o.title), screen, grid, el('p', 'small', 'Four numbers. Then press OK.'), this.closeRow('Step back'));
    paint();
    this.openModal(card, 'keypad', () => document.removeEventListener('keydown', onKey));
  }

  // ---------------------------------------------------------------- letter lock (door)
  openLetterLock(o: { title: string; length: number; showCoded: boolean; showDecoder: boolean; onSubmit: (word: string) => boolean }) {
    AudioFX.uiOpen();
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const saved = (this as any)._lockState as number[] | undefined;
    const idx = saved && saved.length === o.length ? saved : new Array(o.length).fill(0);
    (this as any)._lockState = idx;
    const wrap = el('div', 'lock-wrap');
    const card = el('div', 'card lock');
    const wheels = el('div', 'wheels');
    const faces: HTMLElement[] = [];
    idx.forEach((_, i) => {
      const w = el('div', 'wheel');
      const face = el('div', 'wheel-face', A[idx[i]]);
      const turn = (d: number) => {
        idx[i] = (idx[i] + d + 26) % 26;
        face.textContent = A[idx[i]];
        face.classList.remove('tick');
        void face.offsetWidth;
        face.classList.add('tick');
        AudioFX.dialTick();
      };
      const up = el('button', 'wheel-btn', '▲');
      const dn = el('button', 'wheel-btn', '▼');
      up.addEventListener('click', () => turn(-1));
      dn.addEventListener('click', () => turn(1));
      w.addEventListener('wheel', (e) => turn(e.deltaY > 0 ? 1 : -1), { passive: true });
      w.append(up, face, dn);
      wheels.append(w);
      faces.push(face);
    });
    let focus = 0;
    const onKey = (e: KeyboardEvent) => {
      if (/^[a-zA-Z]$/.test(e.key)) {
        idx[focus] = A.indexOf(e.key.toUpperCase());
        faces[focus].textContent = A[idx[focus]];
        AudioFX.dialTick();
        focus = (focus + 1) % o.length;
      } else if (e.key === 'Enter') submit();
      else if (e.key === 'Backspace') focus = (focus - 1 + o.length) % o.length;
    };
    document.addEventListener('keydown', onKey);
    const submit = () => {
      const word = idx.map((i) => A[i]).join('');
      if (o.onSubmit(word)) {
        this.closeModal();
        return;
      }
      wheels.classList.remove('shake');
      void wheels.offsetWidth;
      wheels.classList.add('shake');
    };
    const row = el('div', 'row');
    row.append(
      btn('Try it!', 'primary', submit),
      btn('Step back <kbd>Esc</kbd>', 'ghost', () => this.closeModal()),
    );
    card.append(el('h2', '', o.title), el('p', 'small', 'Turn the five wheels to spell the password. You can also type it.'), wheels, row);
    wrap.append(card);
    // helpful references: things the player has already found
    const side = el('div', 'lock-side');
    if (o.showCoded) {
      const c = el('div', 'card note paper mini');
      c.innerHTML = `<h3>Tonight's password</h3>${codedWordHtml(PUZZLE_BY_ID['r1.door'].solution as string)}`;
      side.append(c);
    }
    if (o.showDecoder) {
      const c = el('div', 'card note card mini');
      c.innerHTML = NOTES.decoder.html;
      side.append(c);
    }
    if (!o.showCoded && !o.showDecoder) side.append(el('div', 'card mini plainhint', '<p>You do not know the password yet. Look around the room for clues.</p>'));
    else if (!o.showDecoder) side.append(el('div', 'card mini plainhint', '<p>Strange symbols... You need something to decode them.</p>'));
    wrap.append(side);
    this.openModal(wrap, 'lock', () => document.removeEventListener('keydown', onKey));
  }

  // ---------------------------------------------------------------- inventory
  private selected: string | null = null;
  openInventory() {
    AudioFX.uiOpen();
    const card = el('div', 'card bag');
    const render = (msg = '') => {
      card.innerHTML = '';
      card.append(el('h2', '', 'Detective Bag'));
      const grid = el('div', 'bag-grid');
      for (const id of State.data.items) {
        const it = el('button', 'bag-item' + (this.selected === id ? ' sel' : ''));
        it.innerHTML = `<img src="${itemIcon(id)}" alt=""><span>${itemName(id)}</span>`;
        it.addEventListener('click', () => {
          AudioFX.click();
          if (this.selected && this.selected !== id) {
            const res = combine(this.selected, id);
            if (res) {
              AudioFX.pickup();
              AudioFX.sparkle(0.1);
              this.selected = State.has(id) ? id : State.data.items[0];
              this.game.onCombined();
              render(`<span class="good">${res}</span>`);
              return;
            }
            AudioFX.bonk();
            this.selected = id;
            render("Those two don't go together. Try something else!");
            return;
          }
          this.selected = this.selected === id ? null : id;
          render();
        });
        grid.append(it);
      }
      card.append(grid);
      const info = el('div', 'bag-info');
      if (this.selected && State.has(this.selected)) {
        const def = ITEMS[this.selected];
        info.innerHTML = `<h3>${itemName(this.selected)}</h3><p>${itemDesc(this.selected)}</p>`;
        const row = el('div', 'row');
        const sel = this.selected;
        if (def.note) row.append(btn('Read', 'primary', () => this.showNote(def.note!, () => setTimeout(() => this.game.mode !== 'play' || this.openInventory(), 0))));
        if (def.model)
          row.append(
            btn('Look closer', 'primary', () => {
              this.closeModal(true);
              this.game.inspect.show({ make: def.model!, title: itemName(sel), text: itemDesc(sel), scale: def.scale });
            }),
          );
        info.append(row);
        info.append(el('p', 'small', 'To put two things together: click another thing now.'));
      } else {
        info.innerHTML = `<p>Click a thing to pick it. Then click another thing to put them together.</p>`;
      }
      if (msg) info.prepend(el('p', 'bag-msg', msg));
      card.append(info, this.closeRow());
    };
    if (this.selected && !State.has(this.selected)) this.selected = null;
    render();
    this.openModal(card, 'bag');
  }

  // ---------------------------------------------------------------- 3D inspect panel
  showInspect(title: string, text: string, onClose: () => void) {
    this.inspectLayer.innerHTML = '';
    const panel = el('div', 'inspect-panel');
    panel.append(el('h2', '', title), el('p', '', text), el('p', 'small', 'Drag to turn it. Scroll to zoom.'));
    const b = btn('Put back <kbd>Esc</kbd>', 'primary', () => this.closeInspect());
    b.addEventListener('pointerdown', (e) => e.stopPropagation());
    panel.append(b);
    this.inspectLayer.append(panel);
    this.inspectLayer.classList.add('show');
    this.inspectClose = onClose;
    this.game.onModal(true, 'inspect');
  }
  private inspectClose: (() => void) | null = null;
  get inspectOpen() {
    return this.inspectLayer.classList.contains('show');
  }
  closeInspect() {
    if (!this.inspectOpen) return;
    this.inspectLayer.classList.remove('show');
    this.inspectClose?.();
    this.inspectClose = null;
    AudioFX.uiClose();
    this.game.onModal(false, 'inspect');
  }

  // ---------------------------------------------------------------- menus
  showStart() {
    const m = el('div', 'menu start');
    m.append(el('div', 'kicker', 'A detective escape room'), el('h1', 'title', '<span>The Case of the</span>Golden Fedora'), el('p', 'tag', 'Three locked rooms. One stolen hat. The gang is out for dinner.'));
    const col = el('div', 'col');
    if (State.hasSave()) col.append(btn('Continue', 'primary big', () => this.game.start('continue')));
    col.append(
      btn('New Game', (State.hasSave() ? '' : 'primary ') + 'big', () => this.game.start('new')),
      btn('Challenge Mode <small>with a timer</small>', 'big', () => this.game.start('challenge')),
      btn('Settings', 'big ghost', () => this.showSettings(() => this.showStart())),
    );
    m.append(col, el('p', 'foot', 'Chips are play tokens only. No real money, no shop, no ads.'));
    this.openModal(m, 'menu');
  }
  showIntro(done: () => void) {
    const c = el('div', 'card intro');
    c.innerHTML = `<h2>Friday night, 1931</h2>
      <p>The <b>Moretti Gang</b> stole the city's famous <b>Golden Fedora</b>. You sneaked into their hideout to get it back...</p>
      <p class="slam">SLAM!</p>
      <p>The door shut behind you. The gang is out at dinner. Find a way through before they come back!</p>
      <div class="howto">
        <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> walk</span><span><b>Mouse</b> look</span><span><kbd>E</kbd> or <b>click</b> use</span>
        <span><kbd>F</kbd> flashlight</span><span><kbd>Tab</kbd> bag</span><span><kbd>H</kbd> ask Pistachio the parrot</span>
      </div>`;
    const row = el('div', 'row');
    row.append(btn("Let's go!", 'primary big', done));
    c.append(row);
    this.openModal(c, 'menu');
  }
  showPause() {
    const m = el('div', 'menu pause');
    m.append(el('h1', 'title small', 'Paused'));
    const col = el('div', 'col');
    col.append(
      btn('Keep playing', 'primary big', () => this.game.resume()),
      btn('Settings', 'big', () => this.showSettings(() => this.showPause())),
      btn('Main menu', 'big ghost', () => this.game.toMenu()),
    );
    m.append(col, el('p', 'foot', 'Your game is saved all the time.'));
    this.openModal(m, 'menu');
  }
  showSettings(back: () => void) {
    const s = State.settings;
    const c = el('div', 'card settings');
    c.append(el('h2', '', 'Settings'));
    const slider = (label: string, min: number, max: number, step: number, val: number, set: (v: number) => void) => {
      const row = el('label', 'set-row');
      const inp = el('input') as HTMLInputElement;
      inp.type = 'range';
      inp.min = String(min);
      inp.max = String(max);
      inp.step = String(step);
      inp.value = String(val);
      inp.addEventListener('input', () => {
        set(Number(inp.value));
        State.saveSettings();
      });
      row.append(el('span', '', label), inp);
      c.append(row);
    };
    const choice = <V extends string>(label: string, opts: [V, string][], cur: V, set: (v: V) => void) => {
      const row = el('div', 'set-row');
      const grp = el('div', 'seg');
      opts.forEach(([v, text]) => {
        const b = el('button', 'seg-btn' + (v === cur ? ' on' : ''), text);
        b.addEventListener('click', () => {
          set(v);
          State.saveSettings();
          AudioFX.click();
          grp.querySelectorAll('.seg-btn').forEach((x) => x.classList.remove('on'));
          b.classList.add('on');
        });
        grp.append(b);
      });
      row.append(el('span', '', label), grp);
      c.append(row);
    };
    slider('Mouse speed', 0.3, 2.2, 0.05, s.sensitivity, (v) => (s.sensitivity = v));
    slider('Sound', 0, 1, 0.05, s.volume, (v) => (s.volume = v));
    slider('Music', 0, 1, 0.05, s.music, (v) => (s.music = v));
    choice(
      'Graphics',
      [
        ['low', 'Low'],
        ['medium', 'Medium'],
        ['high', 'High'],
      ],
      s.quality,
      (v) => (s.quality = v),
    );
    choice(
      'Text size',
      [
        ['s', 'Small'],
        ['m', 'Medium'],
        ['l', 'Large'],
      ],
      s.textSize,
      (v) => (s.textSize = v),
    );
    const row = el('div', 'row');
    row.append(btn('Done', 'primary', back));
    c.append(el('p', 'small', 'Slow computer? Try "Low" graphics.'), row);
    this.openModal(c, 'menu');
  }
  showRoomComplete(room: number, o: { time: number; hints: number; chips: number; notes: number; notesTotal: number; challenge: boolean }) {
    const c = el('div', 'card complete');
    const m = Math.floor(o.time / 60),
      s = Math.floor(o.time % 60);
    const stars = 1 + (o.hints === 0 ? 1 : 0) + (o.notes >= o.notesTotal ? 1 : 0);
    const badges: string[] = [];
    if (o.hints === 0) badges.push('<span class="badge">No hints used!</span>');
    if (o.notes >= o.notesTotal) badges.push('<span class="badge">Bookworm</span>');
    if (State.data.hiddenChipsFound.includes('r1.humidor')) badges.push('<span class="badge">Eagle eye</span>');
    if (o.challenge) badges.push(`<span class="badge">Speedy: ${m}:${String(s).padStart(2, '0')}</span>`);
    c.innerHTML = `<div class="kicker">Room ${room} of 3</div><h1>Office cracked!</h1>
      <div class="stars">${'★'.repeat(stars)}<span>${'★'.repeat(3 - stars)}</span></div>
      <div class="stats">
        <div><b>${m}:${String(s).padStart(2, '0')}</b><span>time</span></div>
        <div><b>${o.hints}</b><span>hints</span></div>
        <div><b>${o.chips}</b><span>chips</span></div>
        <div><b>${o.notes}/${o.notesTotal}</b><span>notes read</span></div>
      </div>
      <div class="badges">${badges.join('')}</div>
      <p>The Casino Floor is next: rigged roulette, marked cards and a very suspicious slot machine.</p>
      <p class="small">Rooms 2 and 3 are still being built. Thanks for playing room 1!</p>`;
    const row = el('div', 'row');
    row.append(
      btn('Keep exploring', 'primary', () => this.game.backIntoRoom()),
      btn('Main menu', 'ghost', () => this.game.toMenu()),
    );
    c.append(row);
    this.openModal(c, 'complete');
  }
  storyNoteCount() {
    const ids = Object.values(NOTES)
      .filter((n) => n.story)
      .map((n) => n.id);
    return { read: ids.filter((i) => State.data.notesRead.includes(i)).length, total: ids.length };
  }
  puzzleCount() {
    return PUZZLES.length;
  }
}
