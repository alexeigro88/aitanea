# The Case of the Golden Fedora — Design

A first-person 3D escape room for the browser. Ages 10–14.
Tone: Scooby-Doo meets a classic gangster movie. Silly villains, no gore, danger = getting caught.

Status: **step 1 of 5 — design for review. Nothing is built yet.**

---

## 1. Story

The city, 1931. The famous **Golden Fedora** has been stolen from the City Museum.
Everybody knows who did it: the **Moretti Gang**, the vainest bootleggers in town.
They run a secret casino behind a "soda shop".

You are a young detective. While the gang is out at their big Friday dinner, you
sneak into their hideout. The door slams shut behind you. Find the Fedora and get
out through three rooms before they come back.

Nobody tells the story out loud. The player finds it in notes, diaries, wanted
posters, newspaper headlines and a radio show.

### The cast

| Who | Job | The joke |
|---|---|---|
| **"Big Sal" Moretti** | The boss | Loves hats and himself. Has a huge portrait of himself. Stole the Fedora because "it matches my eyes". |
| **Mama Rosa Moretti** | Cashier, Sal's mother | The real brains. Writes strict memos. Bakes cannoli. Everyone is scared of her. |
| **"Dapper" Dino** | Card dealer | Always combing his hair. Marks the cards and is very proud of it. |
| **"Lucky" Lou** | Roulette man | The unluckiest man alive. Forgets every password. Tells every secret. |
| **"Knuckles" Ned** | Driver and mechanic | Huge, gentle, scared of mice. Loves his getaway car more than anything. |
| **Pistachio** | Your sidekick | A parrot who used to live with the gang. He left because they fed him stale crackers. He repeats what he heard them say. That is why he can give hints. |

The gang appears only in portraits, posters, cardboard cutouts and small looping
animations (a cutout puffing a cigar, a portrait raising a glass). They drink and
smoke for comedy. The player character never does: picking up a cigar gives the
line "Yuck. Not for detectives."

### A quiet lesson

Every casino game in room 2 is rigged, and the player wins only by finding out how.
The takeaway for a 10-year-old: **the house always wins, because the house cheats.**
Chips are a puzzle token only. No real money, no purchases, no loot boxes, no ads.

---

## 2. Game flow

```
Start menu → Room 1: Back Office → Room 2: Casino Floor → Room 3: Garage & Vault → End screen
              (amber)               (green felt, red neon)   (cool blue, gold Fedora)
```

Each room is locked until its puzzles are solved. Each room ends with an unlock
moment: a sound sting, sparkles, and a short camera-safe animation (the player
keeps control; nothing takes the camera away for more than 2 seconds).

Full puzzle details and solutions are in `PUZZLES.md`.

| Room | Puzzles | Difficulty | Target time |
|---|---|---|---|
| 1. Speakeasy Back Office | 4 | Easy | 8–12 min |
| 2. Casino Floor | 4 | Easy–medium | 12–18 min |
| 3. Garage & Vault | 4 | Medium | 12–18 min |

---

## 3. The three rooms

### Room 1 — The Speakeasy Back Office
*Warm amber light, cigar haze, dark wood.*

- Mahogany desk with a green banker's lamp and a locked secret drawer.
- Huge gold-framed portrait of Big Sal (winks now and then). The wall safe is behind it.
- Gramophone with a big brass horn.
- Bar cart with five "chime bottles", each filled to a different level.
- Liquor shelf with six chunky bottles, each with a funny label and a year.
- Crates of bottles, a humidor, a coat rack with far too many hats.
- Cork board: wanted posters, a newspaper front page, tonight's coded password.
- Exit door with a 5-letter speakeasy password lock.
- Lively bits: a slowly swinging ceiling lamp, smoke drifting through the light
  beam from a small high window, bottles glinting, dust motes, the portrait winking.

### Room 2 — The Casino Floor
*Green felt, red and gold neon, brass rails.*

- Roulette table with a big spinning wheel and a locked cabinet underneath.
- Card table with a wind-up "Dino the Dealer" machine (a cutout with moving arms).
- Slot machine, the "One-Armed Sal".
- Bar counter with a bottle shelf and a till.
- Cashier cage with a brass grille and Mama Rosa's price list.
- Big neon sign that blinks in a pattern. Small neon signs ("OPEN ALL NIGHT", "NO SNITCHES").
- The gang's plan board with strings, photos and bad drawings.
- Lively bits: the wheel never quite stops turning, slot lights chase, chip
  stacks on every table, a cutout of Lou holding a horseshoe upside down.

### Room 3 — The Garage & Vault
*Cool blue moonlight through high windows, one warm work lamp, gold glow from the vault.*

- Vintage getaway car (rounded, cartoon, cream and burgundy) with a dashboard radio.
- Rows of bootleg barrels, one with a mouse hole.
- Tool wall with painted tool outlines; a workbench with Ned's diary.
- Mama Rosa's "Lock Board" with name tags.
- Hiding spots: car trunk, barrel, toolbox, tire stack.
- Round vault door with a key slot, a handwheel socket and three symbol wheels.
- The Golden Fedora on a velvet stand, lit from above.
- Roll-up garage door: the way out.
- Lively bits: moths around the lamp, a dripping tap, a mouse that peeks out,
  headlights that flicker when the radio gets power.

---

## 4. Casino and betting

- The player finds **25 chips** in the room 1 safe, plus small hidden stacks.
- In room 2 the goal is **500 chips**. That buys the Garage & Vault keyring at the cashier cage.
- Three games. Each one is rigged. Each one has a trick to find.

| Game | The rig | The trick | House bank |
|---|---|---|---|
| Roulette | A magnet under the wheel pulls the ball away from your number. | Open the cabinet, read Lou's note, set the magnet lever yourself. | 200 chips |
| High Card | Dino's deck is marked. The dealer always takes the best card left. | Learn the mark (spot the difference), pick the marked card. | 150 chips |
| Slot machine | It pays out almost never. | Tap the three lights in the order the big neon sign blinks, then pull. | 200 chips |

Rules that keep it fair and clear:

- **One rule card per game**, shown the first time and again on request. It gives
  the rules in three short lines, the payout, and the odds.
- **Odds are shown honestly.** Example: "Your chance: 1 in 3. Dino's chance: 2 in 3. Hmm."
  After the trick is found, the card updates: "Your chance now: sure thing!"
- **Each game has a house bank.** When the player wins it all, the game closes with
  a joke ("Lou is going to cry"). This stops grinding and means the player must
  crack all three games: any two banks plus found chips is less than 500.
- **Bets are small and fixed:** 5, 10 or 20 chips. No fast timing anywhere.
- **Never stuck.** If chips drop below 5, Pistachio drops 10 chips from his stash
  ("Found these in the couch!"). This can repeat. There are also three hidden
  stacks in the room. Losing a bet only costs chips and a friendly line.
- Results are big and clear: the number or card is shown, chips fly to or from
  the HUD counter, and a line says what happened.

Exact payouts and bank sizes are config values and will be tuned in playtest.

---

## 5. Controls and UX

| Input | Action |
|---|---|
| W A S D | Walk |
| Mouse | Look (pointer lock) |
| E or left click | Interact with what you are looking at |
| F | Flashlight on/off |
| Tab | Inventory |
| H | Ask Pistachio for a hint |
| Esc | Pause / leave a close-up |

- **Reticle and glow.** A small dot in the centre. Things you can use get a soft
  outline glow and a short label ("Gramophone", "Open drawer").
- **Inspection mode.** Picked-up items float in front of the camera. Drag to
  rotate, scroll to zoom. A "Read" button shows any text as a large clean card,
  so nobody has to read a tiny 3D texture.
- **Puzzle close-ups.** Locks, the safe keypad, the card table and so on open as a
  focused view with big buttons. The mouse is free in close-ups.
- **Inventory.** A row of chunky icons. Select one item, then click another to
  combine them, or click the world to use it.
- **HUD.** Chip counter (top right, with a clink and a bounce when it changes),
  current goal (top left, one short line), Pistachio (bottom left).
- **Hints.** H gives three steps for the puzzle you are working on: a nudge, a
  stronger nudge, then the answer. Pistachio "talks" in beeps with a speech bubble.
  The game counts hints used, for the end badges.
- **Feedback.** Wrong answers get a soft "bonk" sound and a friendly line. Nothing
  is ever lost or reset as a punishment.
- **Menus.** Start menu (New game, Continue, Challenge mode, Settings),
  pause, settings (mouse sensitivity, volume, quality Low/Med/High, text size S/M/L).
- **Challenge mode.** Optional. Adds a count-up timer and a "speedy" badge. The
  default game has no clock at all.
- **End screen.** Up to 5 stars, plus badges: *No hints used!*, *Beat the house!*
  (emptied all three banks), *Eagle eye* (found every hidden chip stack),
  *Bookworm* (read every story note), *Speedy detective* (challenge mode).
- **Autosave** to `localStorage` after every solved step, wrapped in try/catch.
  If storage fails, the game still runs.
- **Accessibility.** The sound puzzle also shows its notes as coloured flashes.
  The radio show has subtitles. Colour clues always have a shape or a label as well.
  Text is short, plain English, at a 10-year-old reading level.

---

## 6. Visual direction

**Look:** stylized, chunky, toon-like. Rounded edges on everything, slightly
oversized props, strong silhouettes, saturated colour. Think animated film set,
not realism.

**How it is made (all in code, no downloaded assets needed):**

- Geometry: rounded boxes, lathes (bottles, lamps, gramophone horn, vault door),
  extrusions and tubes. Bevels everywhere, so highlights catch the edges.
- Materials: physically based materials with a soft toon ramp feel, low
  roughness on glass and brass, painted-style canvas textures (wood grain, felt,
  wallpaper, labels, posters, cards) drawn at load time.
- All readable art (portraits, posters, labels, newspaper) is original and drawn
  with the 2D canvas, in a flat cartoon style.
- Lighting: one strong key light per room with soft shadows, a few coloured fill
  lights, emissive lamps and neon.
- Post-processing: bloom, ambient occlusion, colour grading, a light vignette.
- Atmosphere: soft smoke sprites inside light beams, dust motes, sparkle bursts.

**Colour script:**

| Room | Key | Accents | Grade |
|---|---|---|---|
| 1. Back Office | Warm amber lamp | Deep red, brass, bottle green | Warm, soft contrast |
| 2. Casino Floor | Green felt bounce | Red and gold neon | Punchy, saturated |
| 3. Garage & Vault | Cool blue moonlight | One warm work lamp, gold Fedora glow | Cool shadows, gold highlights |

**Quality presets:**

| | Low | Medium | High |
|---|---|---|---|
| Render scale | 0.75 | 1.0 | device pixel ratio, max 2 |
| Shadows | Key light only, 1024 | 2048, soft | 2048, soft, more lights |
| Ambient occlusion | Off | On, half size | On |
| Bloom | Cheap | On | On |
| Particles | 30% | 60% | 100% |

Target: 60 FPS on a mid-range school laptop at Medium. Static meshes are merged
or instanced, textures are shared, and only a few lights cast shadows.

---

## 7. Audio

Everything is synthesized with the Web Audio API. No audio files, no copyrighted music.

- **Music:** an original swing loop per room, made by a small step sequencer
  (walking bass, brushed hi-hat, a muted-trumpet style lead, piano chords).
  Room 1 is slow and smoky, room 2 is fast and bright, room 3 is sneaky.
- **Effects:** roulette rattle and ball clicks, chip clinks, slot reels and
  jackpot jingle, bottle clinks and chime notes, safe clicks, drawer slides,
  door thunks, a "bonk" for wrong answers, sparkle stings for unlocks.
- **Voices:** Pistachio and the radio talk in pitched beeps with on-screen text.
- Sound starts on the first click (browser rule). Master, music and effects volume in settings.

---

## 8. Technical design

**Stack:** Vite, TypeScript (strict), Three.js. No UI framework: the HUD and menus
are plain DOM and CSS on top of the canvas, which keeps the bundle small and the
text sharp.

```
golden-fedora/
  DESIGN.md  PUZZLES.md  README.md  WALKTHROUGH.md
  index.html
  src/
    main.ts               boot, game loop
    core/
      Game.ts             owns everything, room switching
      State.ts            the single game state + save/load (localStorage, try/catch)
      Events.ts           small typed event bus
      Settings.ts         sensitivity, volume, quality, text size
    engine/
      Renderer.ts         renderer, post-processing, quality presets
      Player.ts           pointer lock, WASD, simple box collisions
      Interaction.ts      raycast, glow outline, labels, E / click
      Inspect.ts          pick up, rotate, read
    art/
      materials.ts        shared toon-style materials
      textures.ts         canvas textures: wood, felt, wallpaper, labels, posters
      props/              bottle, lamp, desk, gramophone, wheel, car, vault ...
      fx.ts               smoke, dust, sparkles
    rooms/
      Room.ts             base class: build, colliders, lights, update
      Room1Office.ts  Room2Casino.ts  Room3Garage.ts
    puzzles/
      config.ts           data for every puzzle: id, needs, clues, solution, hints, reward
      PuzzleManager.ts    checks "needs", marks solved, fires rewards
      views/              close-up UIs: keypad, letter lock, chimes, sorter, grid ...
    casino/
      Bank.ts  Roulette.ts  HighCard.ts  Slots.ts  Cashier.ts
    inventory/
      items.ts  Inventory.ts   (items and combine rules are data)
    audio/
      AudioEngine.ts  music.ts  sfx.ts
    ui/
      Hud.ts  Menus.ts  Sidekick.ts  NoteCard.ts  EndScreen.ts  Debug.ts
```

**Data-driven puzzles.** Every puzzle is one entry in `puzzles/config.ts`:

```ts
{
  id: 'r1.safe',
  room: 1,
  needs: ['r1.portrait'],          // puzzles that must be solved first
  solution: '3479',
  hints: ['…', '…', '…'],          // three steps, shown by Pistachio
  reward: { items: ['decoderCard', 'clipping'], chips: 25 },
}
```

Rooms only build the 3D objects and connect them to puzzle ids. The puzzle
manager decides what is unlocked. Solutions, hints, rewards, payouts and bank
sizes can all be changed without touching room code.

**State and save.** One plain object: current room, solved puzzle ids, inventory,
chips, bank levels, hints used, notes read, timer, settings. Saved as JSON after
every change that matters.

**Debug mode** (`?debug=1`): a small panel to jump to any room, set the chip
count, give any item, list every puzzle with its state, solve a puzzle with one
click, and show FPS and draw calls.

**Automated checks.** A headless-browser script plays through each room using the
debug hooks and takes screenshots, so every room gets a real walkthrough before
it is shown.

---

## 9. Content checklist

- Period feel: liquor, barrels, cigars, smoke, casino tables, roulette, cards, slots, chips. ✔
- Gang members drink and smoke for laughs; the player never does. ✔
- Betting uses in-game chips only. No real money, purchases, loot boxes or ads. ✔
- No blood, no gore, no weapons shown in use. Danger is "they will be back soon". ✔
- No copyrighted characters, brands or music. All names and art are original. ✔
- Simple English, short texts. ✔

---

## 10. Build plan

1. **Design docs** (this file and `PUZZLES.md`). ← we are here, waiting for review
2. **Room 1 only**, fully playable and polished. Walkthrough, screenshots, bug fixes.
3. **Stop and show room 1.** Apply feedback before anything else.
4. **Rooms 2 and 3**, one at a time, in the approved style, each with a walkthrough and screenshots.
5. **Final:** full playthrough, performance check, README with controls,
   production build, parent/teacher walkthrough with all solutions.
