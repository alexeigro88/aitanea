// ?debug=1 : jump around, set chips, see and solve puzzles.
import type { Game } from '../core/Game';
import { State } from '../core/State';
import { PUZZLES } from '../puzzles/config';
import { ITEMS } from '../inventory/items';

export function installDebug(game: Game) {
  const box = document.createElement('div');
  box.className = 'debug';
  document.body.append(box);
  const b = (label: string, fn: () => void) => {
    const e = document.createElement('button');
    e.textContent = label;
    e.onclick = (ev) => {
      ev.stopPropagation();
      fn();
      draw();
    };
    return e;
  };
  const stat = document.createElement('div');
  const list = document.createElement('div');
  const tools = document.createElement('div');
  box.append(stat, list, tools);
  const spots: [string, number, number, number][] = [
    ['spawn', 0.35, 2.0, 0],
    ['desk', 0, -1.5, 0],
    ['shelf', -2.6, 0.1, Math.PI / 2],
    ['music', -0.2, 2.0, Math.PI],
    ['door', 2.8, 0.8, -Math.PI / 2],
    ['board', 2.6, -1.75, -Math.PI / 2],
  ];
  function draw() {
    list.innerHTML = '<b>Puzzles</b>';
    for (const p of PUZZLES) {
      const row = document.createElement('div');
      const solved = State.isSolved(p.id);
      row.innerHTML = `<span style="color:${solved ? '#7dffb5' : game.puzzles.available(p.id) ? '#ffd76a' : '#888'}">${solved ? '✔' : '○'} ${p.id}</span> `;
      if (!solved) row.append(b('solve', () => game.puzzles.solve(p.id)));
      list.append(row);
    }
    tools.innerHTML = '<b>Tools</b><br>';
    tools.append(
      b('Room 1', () => game.player.teleport(0.35, 2, 0)),
      b('Room 2 (soon)', () => {}),
      b('Room 3 (soon)', () => {}),
      document.createElement('br'),
      ...spots.map(([n, x, z, yaw]) => b(n, () => game.player.teleport(x, z, yaw))),
      document.createElement('br'),
      b('+50 chips', () => State.addChips(50)),
      b('chips=0', () => State.addChips(-State.data.chips)),
      b('chips=500', () => State.addChips(500 - State.data.chips)),
      b('all items', () => Object.keys(ITEMS).forEach((i) => State.addItem(i))),
      b('UV light', () => {
        State.setFlag('uv');
        game.onCombined();
      }),
      b('reset save', () => {
        State.reset();
        game.room.sync();
        game.refreshGoal();
      }),
    );
  }
  draw();
  State.on(() => draw());
  setInterval(() => {
    const i = game.rend.info.render;
    stat.textContent = `${game.fps.toFixed(0)} fps · ${i.calls} calls · ${(i.triangles / 1000).toFixed(0)}k tris · mode ${game.mode} · pos ${game.player.pos.x.toFixed(1)},${game.player.pos.z.toFixed(1)}`;
  }, 400);
}
