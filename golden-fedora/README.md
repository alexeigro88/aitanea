# The Case of the Golden Fedora

A first-person 3D escape room for the browser, for ages 10–14.
Cartoon 1930s. A vain gang of bootleggers stole the city's Golden Fedora. Sneak in, solve the rooms, get the hat back.

**Status: room 1 of 3 is playable** (The Speakeasy Back Office). Rooms 2 and 3 are designed but not built yet.

- `DESIGN.md` — story, rooms, look, audio, architecture
- `PUZZLES.md` — every puzzle with its solution and the dependency graph (spoilers)
- `WALKTHROUGH.md` — step-by-step solutions for parents and teachers (spoilers)

## Run it

Needs Node 18 or newer.

```bash
npm install
```

```bash
npm run dev
```

Then open the address it prints (usually http://localhost:5173).

Production build:

```bash
npm run build
```

```bash
npm run preview
```

The build lands in `dist/` and is plain static files. It uses relative paths, so it can be hosted in any folder.

## Controls

| Key | Action |
|---|---|
| W A S D | Walk (Shift walks faster) |
| Mouse | Look around |
| E or left click | Use the thing you are looking at |
| F | Flashlight on / off |
| Tab | Open the detective bag |
| H | Ask Pistachio the parrot for a hint (3 steps per puzzle) |
| Esc | Pause, or close a card |

Click the game once to capture the mouse. If the browser will not capture it (some embedded frames), hold the mouse button and drag to look.

In the bag: click one thing, then click another to put them together.

## Settings

Mouse speed, sound, music, graphics (Low / Medium / High) and text size. On a slow laptop, pick **Low**.

The game saves by itself in the browser (localStorage). "New Game" starts over.

## Debug mode

Add `?debug=1` to the address. A small panel lets you see and solve each puzzle, jump to spots in the room, set the chip count, give all items and reset the save. It also shows FPS and draw calls.

## What is in the box

- Three.js + Vite + TypeScript. No downloaded art or sound.
- Every model, texture, poster and label is made in code. Every sound and the swing music are synthesized with the Web Audio API.
- Puzzles are data: `src/puzzles/config.ts` holds the order, solutions, hints and rewards. Readable texts are in `src/puzzles/notes.ts`.

```
src/
  core/      Game (loop, modes), State (save + settings)
  engine/    Renderer (bloom, ambient occlusion, colour grade), Player, Interaction, Inspect
  art/       textures, props, effects, static batching
  rooms/     Room1Office
  puzzles/   config, notes, PuzzleManager
  inventory/ items and combine rules
  audio/     AudioEngine (music + sound effects)
  ui/        HUD, cards, close-ups, menus, debug panel
```

## Content notes for adults

- Gang members smoke cigars and drink in portraits and posters, played for laughs. The player never does.
- Chips are play tokens. No real money, no purchases, no ads.
- No violence or gore. The only danger is "the gang will be back from dinner".
