import { State } from '../core/State';
import { PUZZLES, PUZZLE_BY_ID, type PuzzleDef } from './config';

/** Decides what is solved, what is next, and which hint to give. All data comes from config.ts. */
export class PuzzleManager {
  onSolved: (id: string) => void = () => {};

  isSolved(id: string) {
    return State.isSolved(id);
  }
  available(id: string) {
    return PUZZLE_BY_ID[id].needs.every((n) => State.isSolved(n));
  }
  solve(id: string) {
    if (State.isSolved(id)) return;
    // anything this puzzle needed counts as done too (a lucky guess must not confuse the hints)
    for (const n of PUZZLE_BY_ID[id].needs) if (!State.isSolved(n)) this.solve(n);
    State.data.solved.push(id);
    State.save();
    this.onSolved(id);
  }
  /** the puzzle the player is working on now */
  active(room = State.data.room): PuzzleDef | null {
    return PUZZLES.find((p) => p.room === room && !State.isSolved(p.id) && this.available(p.id)) ?? null;
  }
  roomDone(room: number) {
    return PUZZLES.filter((p) => p.room === room).every((p) => State.isSolved(p.id));
  }
  /** next hint text for the active puzzle (3 steps, then it repeats the last one) */
  nextHint(): { text: string; level: number; puzzle: PuzzleDef } | null {
    const p = this.active();
    if (!p) return null;
    const lvl = Math.min(State.data.hintLevel[p.id] ?? 0, 2);
    if ((State.data.hintLevel[p.id] ?? 0) <= 2) {
      State.data.hintsUsed++;
      State.data.hintLevel[p.id] = lvl + 1;
      State.save();
    }
    return { text: p.hints[lvl], level: lvl + 1, puzzle: p };
  }
}
