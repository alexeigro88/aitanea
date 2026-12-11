// All puzzle data lives here: order, what each one needs, solutions, hints, rewards.
// Rooms only build 3D objects and call PuzzleManager.solve(id).

export interface PuzzleDef {
  id: string;
  room: number;
  title: string;
  needs: string[]; // puzzle ids that must be solved first
  goal: string; // one short HUD line while this puzzle is the active one
  solution?: string | string[];
  hints: [string, string, string];
  reward?: { items?: string[]; chips?: number };
}

export const CHIME_COLORS = ['green', 'blue', 'red', 'gold', 'purple'] as const;
export type ChimeColor = (typeof CHIME_COLORS)[number];

export const PUZZLES: PuzzleDef[] = [
  {
    id: 'r1.record',
    room: 1,
    title: 'A record for the gramophone',
    needs: [],
    goal: 'Look around the office. What does the gramophone need?',
    hints: [
      'That gramophone looks hungry. It wants a record!',
      'Records come in boxes. Try the wooden crates in the corner.',
      'Open the crate with the music note on it. Then use the gramophone.',
    ],
  },
  {
    id: 'r1.melody',
    room: 1,
    title: "Big Sal's Theme",
    needs: ['r1.record'],
    goal: "Play Big Sal's Theme on the chime bottles.",
    solution: ['gold', 'red', 'gold', 'purple', 'gold', 'green'],
    hints: [
      'Hear the tune? The bottles on the bar cart can sing too.',
      'Play the tune back on the bottles. Watch the colours on the horn!',
      'Gold, red, gold, purple, gold, green. Squawk!',
    ],
    reward: { items: ['lens', 'diary'] },
  },
  {
    id: 'r1.portrait',
    room: 1,
    title: 'The Secret-Ink Lamp',
    needs: ['r1.melody'],
    goal: "Read Sal's diary. Find his secret ink.",
    hints: [
      "Sal's diary says he needs a special lamp. You have a lamp. You have a lens...",
      'Open your bag with Tab. Click the violet lens, then click the flashlight.',
      'Press F and point the violet light at the big painting of Sal.',
    ],
  },
  {
    id: 'r1.safe',
    room: 1,
    title: 'The Wall Safe',
    needs: ['r1.portrait'],
    goal: 'Crack the wall safe behind the painting.',
    solution: '3479',
    hints: [
      'The glowing pictures match the bottles on the shelf. Look at the labels.',
      'Cherry, then hat, then crow, then moon. Take the LAST number of each year.',
      'The code is 3-4-7-9.',
    ],
    reward: { items: ['decoder', 'clipping'], chips: 25 },
  },
  {
    id: 'r1.door',
    room: 1,
    title: "Tonight's Password",
    needs: ['r1.safe'],
    goal: 'Find the password for the door.',
    solution: 'TANGO',
    hints: [
      'Funny symbols on that note on the cork board. The card from the safe looks just like them.',
      'Find each symbol on the decoder card. Suit first, then count the dots.',
      'The password is TANGO.',
    ],
  },
];

export const PUZZLE_BY_ID: Record<string, PuzzleDef> = Object.fromEntries(PUZZLES.map((p) => [p.id, p]));

// The gang's alphabet: suit + dots.
export const SUITS = ['♠', '♥', '♦', '♣', '★'] as const;
export function encodeLetter(ch: string): { suit: string; dots: number } {
  const i = ch.toUpperCase().charCodeAt(0) - 65;
  return { suit: SUITS[Math.floor(i / 6)], dots: (i % 6) + 1 };
}

// Shelf bottles for the safe code.
export interface ShelfBottle {
  id: string;
  name: string;
  year: number;
  icon: 'cherry' | 'hat' | 'crow' | 'moon' | 'goat' | 'clover';
  glass: string;
  label: string;
  blurb: string;
}
export const SHELF_BOTTLES: ShelfBottle[] = [
  { id: 'goat', name: 'Grumpy Goat Gin', year: 1925, icon: 'goat', glass: '#3f8f5a', label: '#f1e3c2', blurb: 'Tastes like a goat looks.' },
  { id: 'moon', name: 'Blue Moon Hooch', year: 1929, icon: 'moon', glass: '#3b62c4', label: '#e8eefc', blurb: 'Made once in a blue moon. In a bathtub.' },
  { id: 'cherry', name: "Mama Rosa's Cherry Fizz", year: 1923, icon: 'cherry', glass: '#b3263a', label: '#fde8e8', blurb: "Mama's recipe. Do not ask what is in it." },
  { id: 'clover', name: 'Lucky Clover Tonic', year: 1920, icon: 'clover', glass: '#7fbf3f', label: '#f3f7dc', blurb: "Lou's favourite. It has never worked." },
  { id: 'hat', name: 'Golden Fedora Reserve', year: 1924, icon: 'hat', glass: '#c8922a', label: '#fff3cf', blurb: "The boss's best. Smells like a hat shop." },
  { id: 'crow', name: "Old Crow's Foot", year: 1927, icon: 'crow', glass: '#5b3a8c', label: '#ece4f7', blurb: 'One sip and you squawk.' },
];
