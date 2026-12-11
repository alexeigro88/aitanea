// Everything the player can read. Short, simple English.
import { encodeLetter, PUZZLE_BY_ID, SUITS } from './config';

export interface Note {
  id: string;
  title: string;
  kind: 'paper' | 'poster' | 'news' | 'diary' | 'card' | 'memo' | 'plain';
  html: string;
  story?: boolean; // counts for the Bookworm badge
}

export function symbolHtml(letter: string) {
  const { suit, dots } = encodeLetter(letter);
  const red = suit === '♥' || suit === '♦';
  const gold = suit === '★';
  return `<span class="sym ${red ? 'red' : gold ? 'gold' : ''}"><b>${suit}</b><i>${'●'.repeat(dots)}</i></span>`;
}

export function codedWordHtml(word: string) {
  return `<div class="symrow">${[...word].map(symbolHtml).join('')}</div>`;
}

function decoderTable() {
  let h = '<table class="decoder"><tr><th></th>' + [1, 2, 3, 4, 5, 6].map((n) => `<th>${'●'.repeat(n)}</th>`).join('') + '</tr>';
  SUITS.forEach((s, si) => {
    const cls = s === '♥' || s === '♦' ? 'red' : s === '★' ? 'gold' : '';
    h += `<tr><th class="${cls}">${s}</th>`;
    for (let d = 0; d < 6; d++) {
      const idx = si * 6 + d;
      h += `<td>${idx < 26 ? String.fromCharCode(65 + idx) : ''}</td>`;
    }
    h += '</tr>';
  });
  return h + '</table>';
}

const password = PUZZLE_BY_ID['r1.door'].solution as string;

export const NOTES: Record<string, Note> = {
  coded: {
    id: 'coded',
    title: "Tonight's Password",
    kind: 'paper',
    story: true,
    html: `<h2>TONIGHT'S PASSWORD</h2><p>Do NOT tell Lou. He tells everybody.</p>${codedWordHtml(password)}<p class="sig">- Mama Rosa</p>`,
  },
  decoder: {
    id: 'decoder',
    title: 'Decoder Card',
    kind: 'card',
    html: `<h2>MORETTI GANG<br>SECRET ALPHABET</h2><p>Find the suit. Count the dots. Read the letter.</p>${decoderTable()}<p class="small">Top secret! (Lou, this means you.)</p>`,
  },
  diary: {
    id: 'diary',
    title: "Big Sal's Diary",
    kind: 'diary',
    story: true,
    html: `<h2>Dear Diary,</h2><p>Today I looked in the mirror for only two hours. A busy day!</p><p>I wrote my safe code in <b>secret ink</b> on the most beautiful thing in this room: <b>ME</b>.</p><p>Only my <b>violet lamp</b> can see it. I am a genius.</p><p>P.S. The Golden Fedora looks great on me. Mama says I must hide it in the vault. No fair.</p><p class="sig">- Big Sal</p>`,
  },
  clipping: {
    id: 'clipping',
    title: 'Newspaper Clipping',
    kind: 'news',
    story: true,
    html: `<h3>THE CITY TOOTER</h3><h2>GOLDEN FEDORA GONE!</h2><p>The city's most famous hat was stolen from the museum last night. Police are baffled. Hat lovers weep.</p><p>A witness saw "a big man in a pinstripe suit, laughing and trying on a hat."</p><p><i>Someone has drawn a heart around the photo. And written "MINE!"</i></p>`,
  },
  newspaper: {
    id: 'newspaper',
    title: 'The City Tooter',
    kind: 'news',
    story: true,
    html: `<h3>THE CITY TOOTER · FRIDAY · 1931</h3><h2>GOLDEN FEDORA STOLEN!</h2><p>Museum guard: "I only blinked once!"</p><p>The mayor says: "That hat is the pride of our city. Whoever finds it gets free ice cream for life."</p><p>Police want to talk to the Moretti Gang. The gang says they were "at home, knitting".</p>`,
  },
  posterSal: {
    id: 'posterSal',
    title: 'Wanted: Big Sal',
    kind: 'poster',
    story: true,
    html: `<h2>WANTED</h2><h3>"BIG SAL" MORETTI</h3><p>Boss of the Moretti Gang. Wanted for hat crimes, running a secret casino, and singing too loudly.</p><p>Easy to spot: he stops at every mirror.</p><p class="stamp">REWARD: 500 DOLLARS</p>`,
  },
  posterLou: {
    id: 'posterLou',
    title: 'Wanted: Lucky Lou',
    kind: 'poster',
    story: true,
    html: `<h2>WANTED</h2><h3>"LUCKY" LOU</h3><p>Runs the roulette wheel. The unluckiest man in the city.</p><p>If you ask him a secret, he will tell you. He cannot help it.</p><p class="stamp">REWARD: 50 DOLLARS<br><small>(he keeps turning himself in by mistake)</small></p>`,
  },
  memoRosa: {
    id: 'memoRosa',
    title: "Mama Rosa's Memo",
    kind: 'memo',
    story: true,
    html: `<h2>BOYS!</h2><p>Friday dinner is at 7. Nobody is late. Nobody.</p><p>Salvatore: stop writing your safe code on things. Use your head. And leave the good bottles on the shelf alone.</p><p>Lou: the password is NOT "password".</p><p>Cannoli for dessert if you behave.</p><p class="sig">- Mama</p>`,
  },
  award: {
    id: 'award',
    title: 'Employee of the Month',
    kind: 'plain',
    story: true,
    html: `<h2>EMPLOYEE OF THE MONTH</h2><h3>Big Sal</h3><p>For the 47th month in a row.</p><p class="small">Chosen by: Big Sal.</p>`,
  },
  hatSign: {
    id: 'hatSign',
    title: 'A little sign',
    kind: 'plain',
    html: `<h2>DO NOT TOUCH<br>MY HATS</h2><p>I counted them. There are 47.</p><p class="sig">- Sal</p>`,
  },
  gramoLabel: {
    id: 'gramoLabel',
    title: 'A brass label',
    kind: 'plain',
    html: `<h2>Play my theme</h2><p>Play "Big Sal's Theme" for me, and I open up.</p><p class="sig">- your Desk</p><p class="small">(The gramophone is empty. It needs a record.)</p>`,
  },
  backDoor: {
    id: 'backDoor',
    title: 'The way you came in',
    kind: 'plain',
    html: `<h2>SLAM!</h2><p>The door shut behind you. There is no handle on this side.</p><p>The only way is forward.</p>`,
  },
};
