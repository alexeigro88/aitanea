# The Case of the Golden Fedora — Puzzles

**Spoilers.** This file has every solution. It is the source for the puzzle config
and for the parent/teacher walkthrough.

Each puzzle is written as **clue → action → solution → reward**, followed by
Pistachio's three hints. Twelve puzzles, twelve different mechanics.

| # | Room | Puzzle | Mechanic |
|---|---|---|---|
| 1.1 | Office | Big Sal's Theme | Sound: repeat a melody |
| 1.2 | Office | The Secret-Ink Lamp | Item combining + hidden message by flashlight |
| 1.3 | Office | The Wall Safe | Code lock from bottle label dates |
| 1.4 | Office | Tonight's Password | Cipher with a decoder card |
| 2.1 | Casino | Rosa's Bottle Shelf | Sorting by label clues |
| 2.2 | Casino | Lou's "Lucky" Wheel | Beat the rigged game: hidden mechanism |
| 2.3 | Casino | Dino's Special Deck | Spot the difference (marked cards) |
| 2.4 | Casino | The Neon Dance | Pattern / sequence (neon lights) |
| 3.1 | Garage | Rosa's Lock Board | Logic grid: who hid what where |
| 3.2 | Garage | Ned's Tool Wall | Find and match shapes |
| 3.3 | Garage | The Moretti Hour | Hidden number + radio tuning |
| 3.4 | Garage | The Vault | Final assembly of three parts |

---

## Dependency graph

```mermaid
flowchart TD
  subgraph R1[Room 1 · Speakeasy Back Office]
    rec[Find record in crate] --> p11[1.1 Play Sal's Theme on the chime bottles]
    p11 --> drawer[Secret drawer: violet lens + Sal's diary]
    drawer --> p12[1.2 Lens + flashlight → shine on Sal's portrait]
    bottles[Read years on shelf bottles] --> p13
    p12 --> p13[1.3 Wall safe code 3479]
    p13 --> safe[Safe: 25 chips + decoder card + news clipping]
    note[Coded password on cork board] --> p14
    safe --> p14[1.4 Decode password: TANGO]
    hum[Humidor: 5 hidden chips]
    p14 --> door1([Door to Casino opens])
  end

  subgraph R2[Room 2 · Casino Floor]
    door1 --> board[Read the plan board]
    board --> p21[2.1 Sort the bar bottles]
    p21 --> till[Till: 30 chips + cabinet key]
    till --> p22[2.2 Roulette: open cabinet, set magnet lever]
    board --> p23[2.3 High Card: find the mark on Dino's deck]
    board --> p24[2.4 Slots: copy the neon sign's blink order]
    p22 --> chips{500 chips}
    p23 --> chips
    p24 --> chips
    hid[3 hidden chip stacks + parrot refills] --> chips
    chips --> cage[Cashier cage: buy keyring]
    cage --> door2([Door to Garage opens])
  end

  subgraph R3[Room 3 · Garage & Vault]
    door2 --> p31[3.1 Lock Board logic grid]
    p31 --> wheel[Tire stack opens: vault handwheel]
    door2 --> p32[3.2 Hang 5 tools on the tool wall]
    p32 --> fuse[Fuse drawer: fuse]
    fuse --> radioOn[Put fuse in car dashboard: radio has power]
    door2 --> diary[Ned's diary] --> uv[Violet light on mouse-hole barrel: 77]
    radioOn --> p33[3.3 Tune radio to 77]
    uv --> p33
    p33 --> combo[Sal brags: Hat, Car, Dice]
    cage -. keyring .-> p34
    wheel --> p34[3.4 Vault: key + handwheel + Hat-Car-Dice]
    combo --> p34
    p34 --> fedora[Take the Golden Fedora]
    fedora --> lever[Pull the garage door lever]
    lever --> win([Escape! End screen])
  end
```

Things to notice:

- Room 1 is one clear chain, so a new player always knows the next step.
  The bottles, the coded note and the humidor can be looked at early.
- Room 2 opens up: three games can be cracked in any order (roulette needs the bar first).
- Room 3 has three branches that meet at the vault.
- Items carried between rooms: flashlight and violet lens (used again in room 3), chips, keyring.

---

## Room 1 — The Speakeasy Back Office (easy)

Goal shown in the HUD: *"Find a way through the locked door."*

### 1.1 Big Sal's Theme — sound puzzle

- **Clue.** The gramophone has no record. A label on it says: *"Sal's Theme. Play it
  for me and I open up. — your Desk."* A crate by the wall holds a record:
  *"Big Sal's Theme (sung by Big Sal)"*.
- **Action.** Put the record on the gramophone. It plays six notes. With each note
  the horn flashes a colour. On the bar cart stand five chime bottles with coloured
  caps. Tap them to play the same tune. The record can be replayed any time.
- **Solution.** Gold, Red, Gold, Purple, Gold, Green.
  (Bottles left to right: Green, Blue, Red, Gold, Purple = notes C, D, E, G, A.)
- **Reward.** The secret desk drawer slides open: the **violet lens** and
  **Sal's diary page**.
- **Wrong answer.** A sad trombone "wah-wah". Pistachio: *"Nope! Listen again."* The tune restarts from zero.
- **Hints.**
  1. "That gramophone looks hungry. Feed it a record. Try the crates."
  2. "Hear the tune? Play it back on the bottles. Watch the colours on the horn!"
  3. "Gold, red, gold, purple, gold, green. Squawk!"

### 1.2 The Secret-Ink Lamp — item combining + hidden message

- **Clue.** Sal's diary: *"I wrote my safe code in secret ink on the most beautiful
  thing in this room: ME. Only my violet lamp can see it. I am a genius."*
- **Action.** In the inventory, combine the **violet lens** with the **flashlight**.
  Turn the light on (F) and shine it on Sal's portrait.
- **Solution.** Glowing drawings appear across the painting: a **cherry**, a **hat**,
  a **crow**, a **moon**, with arrows between them, and the words
  *"LAST NUMBER OF EACH"*.
- **Reward.** The clue for the safe. The portrait can now be swung open (it squeaks) to show the safe.
- **Wrong answer.** Shining the plain flashlight on the portrait: *"Just a very proud man. Maybe a different kind of light?"*
- **Hints.**
  1. "Sal's diary says he needs a special lamp. You have a lamp. You have a lens…"
  2. "Open your bag with Tab. Put the violet lens on the flashlight."
  3. "Press F and point the violet light at the big painting of Sal."

### 1.3 The Wall Safe — code lock from label dates

- **Clue.** The secret-ink message (cherry → hat → crow → moon, last number of each).
  Six bottles on the liquor shelf, each with a picture and a year:

  | Bottle | Year | Used? |
  |---|---|---|
  | Mama Rosa's Cherry Fizz | 192**3** | 1st |
  | Golden Fedora Reserve (hat) | 192**4** | 2nd |
  | Old Crow's Foot | 192**7** | 3rd |
  | Blue Moon Hooch | 192**9** | 4th |
  | Grumpy Goat Gin | 1925 | decoy |
  | Lucky Clover Tonic | 1920 | decoy |

- **Action.** Read the labels (each bottle can be picked up and turned). Swing the
  portrait open. Enter four digits on the safe keypad.
- **Solution.** **3479**
- **Reward.** The safe opens with a gold glow: **25 chips**, the **decoder card**, and a
  **newspaper clipping** ("GOLDEN FEDORA GONE! Police baffled. Hat lovers weep.").
- **Wrong answer.** The safe buzzes. *"Not it. Check the bottle pictures and the order."*
- **Hints.**
  1. "The glowing pictures match the bottles on the shelf. Look at the labels."
  2. "Cherry, then hat, then crow, then moon. Take the last number of each year."
  3. "The code is 3-4-7-9."

### 1.4 Tonight's Password — cipher with a decoder card

- **Clue.** A note pinned to the cork board: *"TONIGHT'S PASSWORD. Do NOT tell Lou,
  he tells everybody. — Rosa"* followed by five symbols:
  **♣•• ♠• ♦•• ♥• ♦•••**
  The decoder card from the safe shows the gang's alphabet: a suit plus a number of dots.

  | Suit | 1 dot | 2 | 3 | 4 | 5 | 6 |
  |---|---|---|---|---|---|---|
  | ♠ | A | B | C | D | E | F |
  | ♥ | G | H | I | J | K | L |
  | ♦ | M | N | O | P | Q | R |
  | ♣ | S | T | U | V | W | X |
  | ★ | Y | Z | | | | |

- **Action.** Decode the five symbols. Set the five letter wheels on the door lock.
- **Solution.** ♣2 = T, ♠1 = A, ♦2 = N, ♥1 = G, ♦3 = O → **TANGO**
- **Reward.** *Room unlock moment:* the lock spins, the door swings open, light and
  casino music spill in, sparkles, a short jingle. Pistachio: *"Chips ahoy!"*
- **Wrong answer.** The peephole slides open and shut. *"Wrong password, pal."*
- **Hints.**
  1. "Funny symbols on that note. The card from the safe looks just like them."
  2. "Find each symbol on the decoder card. Suit first, then count the dots."
  3. "The password is TANGO."

### Extras in room 1

- **Humidor.** Opens freely. Cigars (*"Yuck. Not for detectives."*) and **5 chips** under the tray.
- **Story notes.** Two wanted posters (Sal: "Wanted for hat crimes"), the newspaper,
  Sal's diary, Rosa's memo about passwords. All count for the *Bookworm* badge.

---

## Room 2 — The Casino Floor (easy–medium)

Goal shown in the HUD: *"Win 500 chips. Buy the keyring at the cashier cage."*

The player arrives with 30 chips (25 from the safe, 5 from the humidor) or 25.

**The plan board** is free to read and points at all three tricks without giving
them away:
*"TONIGHT. Lou: do NOT forget the magnet again. Dino: use your special cards.
Slots: only pays if you know the neon dance. Bar: keep my shelf in order or else. — Mama"*

### 2.1 Rosa's Bottle Shelf — sorting by label clues

- **Clue.** Five bottles on the bar are in the wrong places. A card on the till:
  *"MY SHELF RULES. Get it right and the till opens. Get it wrong and you wash dishes."*
  1. Cherry Fizz stands on the far left.
  2. Root Beer stands right in the middle.
  3. Gin is never next to Root Beer.
  4. Blue Moon is somewhere to the left of the Rum.
- **Action.** Swap bottles between the five shelf spots.
- **Solution.** **Cherry Fizz, Blue Moon, Root Beer, Rum, Gin.**
  (Rules 1 and 2 fix spots 1 and 3. Rule 3 leaves only spot 5 for Gin. Rule 4 puts Blue Moon in 2 and Rum in 4. Only one answer fits.)
- **Reward.** The till pops open with a "ka-ching": **30 chips** and the small brass **cabinet key**.
- **Wrong answer.** Rule lines that are broken turn red on the card. Nothing resets.
- **Hints.**
  1. "Mama likes her shelf just so. Read her rules on the till."
  2. "Start with the easy ones: Cherry Fizz far left, Root Beer in the middle."
  3. "Left to right: Cherry Fizz, Blue Moon, Root Beer, Rum, Gin."

### 2.2 Lou's "Lucky" Wheel — beat the rigged roulette

- **Game rules (one card).** Pick a number or a colour. Bet 5, 10 or 20 chips.
  A number pays 5 times your bet. A colour pays 2 times your bet.
- **The rig.** The wheel never lands on what the player picked. The rule card's
  odds line turns into a joke after three losses: *"Your luck so far: 0 for 3. Funny, that."*
- **Clue.** The plan board mentions a magnet. The cabinet under the table has a keyhole.
- **Action.** Open the cabinet with the cabinet key. Inside: a big horseshoe magnet
  on a lever, and Lou's note: *"Lever LEFT: ball goes to 7. Lever RIGHT: ball goes
  to 22. Lever MIDDLE: the house wins. Do not forget AGAIN. — Mama"*
  Move the lever to left or right, then bet on that number.
- **Solution.** Lever left + bet on **7**, or lever right + bet on **22**.
- **Reward.** Up to **200 chips** (the roulette bank). When it is empty the wheel
  closes: *"Bank empty! Lou is going to cry."*
- **Hints.**
  1. "Lou's wheel never lands on your number. Fishy! Something is hiding under that table."
  2. "The till at the bar has a little key. It fits the cabinet under the wheel."
  3. "Push the lever left, then bet on 7. Every time!"

### 2.3 Dino's Special Deck — spot the difference

- **Game rules (one card).** Three cards face down. You pick one. Dino picks from
  the rest. Higher card wins. A win pays 2 times your bet.
- **The rig.** Only one of the three is a high card, and Dino the Dealer always
  takes the best card left. Guessing wins 1 time in 3. The card says so.
- **Clue.** Under the ashtray is Dino's note: *"My winners have ONE tiny difference
  on the back. If you cannot see it, get glasses, Lou."* Next to it lie two
  practice cards: an Ace and a 3.
- **Action.** Inspect the two practice cards. The backs are shown side by side.
  Click the difference.
- **Solution.** The little fedora on the back of the high card has a **feather** in
  its band. In the game, always pick the card with the feather.
- **Reward.** Up to **150 chips** (the card bank). Dino's arms droop when the bank is empty.
- **Wrong answer** in the close-up: *"Same on both. Keep looking!"*
- **Hints.**
  1. "Dino wins too much. He left a note under the ashtray, the show-off."
  2. "Look at the two practice cards. The backs are not quite the same. Check the little hat."
  3. "High cards have a feather in the hat. Pick the feather card!"

### 2.4 The Neon Dance — pattern / sequence

- **Game rules (one card).** Bet 5 chips, pull the lever. Three the same pays.
  In tiny print: *"Jackpot chance: 1 in 1000."*
- **The rig.** Almost never pays (small wins now and then, to stay fun).
- **Clue.** The plan board: *"only pays if you know the neon dance."* The slot
  machine has three round lights under the reels that can be pressed: a red **hat**,
  a green **dice**, a gold **star**. The big neon sign on the wall has the same three
  shapes, and they blink in a loop of five with a pause before it repeats.
- **Action.** Watch the sign. Press the slot lights in the same order. Pull the lever.
- **Solution.** **Hat, Star, Star, Dice, Hat.**
- **Reward.** JACKPOT: the reels show three fedoras, bells ring, chips pour out.
  **200 chips** (the slot bank).
- **Wrong answer.** The lights blink off. *"The machine burps. Watch the big sign again."*
- **Hints.**
  1. "The slot machine has three lights you can press. Have you seen those shapes somewhere else?"
  2. "Watch the big neon sign. Five blinks, then a pause. Press the same order, then pull."
  3. "Hat, star, star, dice, hat. Then pull the lever!"

### The cashier cage — room gate

- Mama Rosa's price list: *"Cannoli: 2 chips. Garage & Vault keyring: 500 chips. Excuses: not accepted."*
- **Action.** With 500 chips or more, interact with the cage.
- **Reward.** *Room unlock moment:* chips stream into the cage, a brass tube goes
  "thunk" and delivers the **keyring** (garage key + vault key). The garage door
  light turns green. Jingle and sparkles.
- If the player has less: *"You need 500. You have N. Go beat those crooked games!"*

### Chip budget

| Source | Chips |
|---|---|
| Room 1 safe | 25 |
| Room 1 humidor (optional) | 5 |
| Bar till | 30 |
| Hidden: under a bar stool, in a flower pot, behind the small neon sign | 10 + 10 + 10 |
| Roulette bank | 200 |
| High Card bank | 150 |
| Slot bank | 200 |
| **Total possible** | **640** |
| **Needed** | **500** |

Any two banks plus everything else is at most 490, so all three tricks must be found.
Chips lost before a trick is found come back through Pistachio's refills
(10 chips whenever the player has fewer than 5), so the goal is always reachable.

---

## Room 3 — The Garage & Vault (medium)

Goal shown in the HUD: *"Open the vault. Get the Fedora. Get out!"*

The vault door shows what it needs: a **key slot** (the keyring fits), an empty
**handwheel socket**, and **three symbol wheels**.

### 3.1 Rosa's Lock Board — logic grid

- **Clue.** A board on the wall with four hooks named **Car trunk, Barrel, Toolbox,
  Tire stack** and four name tags: **Sal, Dino, Lou, Ned**. Rosa's memo beside it:
  *"Each of you hid ONE thing in ONE place. I gave the vault handwheel to Dino.
  Hang your tags right and the locks open."*
  1. Sal will not touch anything oily or dusty. Only the car is clean enough for him.
  2. Lou is scared of the dark inside barrels.
  3. Ned never hides things in his own toolbox. He would lose his wrenches.
  4. Dino picked something round.
  5. Ned hurt his back dancing. He cannot lift a tire.
- **Action.** A grid view helps the player cross out what cannot be true. Hang each
  tag on a hook.
- **Solution.** **Sal: car trunk. Lou: toolbox. Ned: barrel. Dino: tire stack.**
  (Clue 1: Sal has the trunk. Clue 4: Dino has the barrel or the tires. Clue 3: the
  toolbox is not Ned's, so it is Lou's. Clue 5: Ned has the barrel, so Dino has the tires.)
- **Reward.** All four hiding-spot locks click open. The tire stack holds the
  **vault handwheel**. The others hold jokes: Sal's spare hat, Lou's four-leaf
  clover (three leaves), Ned's cannoli.
- **Wrong answer.** The board buzzes and tells how many tags are right: *"2 of 4. Read the memo again."*
- **Hints.**
  1. "Mama's memo has five clues. Start with Sal. There is only one clean place."
  2. "Dino picked something round: barrel or tires. Ned cannot lift tires. So…"
  3. "Sal: trunk. Lou: toolbox. Ned: barrel. Dino: tires. The handwheel is in the tire stack."

### 3.2 Ned's Tool Wall — find and match shapes

- **Clue.** The tool wall has five painted outlines and no tools. A sign:
  *"PUT MY TOOLS BACK!!! — Ned"*. Below it is a small locked drawer marked "FUSES".
- **Action.** Find five tools around the garage: the **wrench** (on the car's running
  board), the **hammer** (on a barrel), the **oil can** (under the car), the **saw**
  (behind the crates), the **pliers** (on the workbench). Hang each on its outline.
- **Solution.** All five tools on the matching outlines.
- **Reward.** The fuse drawer pops open: one **fuse**. Use it on the car's dashboard
  fuse socket: the headlights flicker and the radio glows.
- **Wrong answer.** A tool on the wrong outline falls off with a clang. *"That does not fit there."*
- **Hints.**
  1. "Ned wants his tools back on the wall. I count five empty shapes."
  2. "Look low and look behind things: under the car, behind the crates, on the barrels."
  3. "Wrench on the car step, hammer on a barrel, oil can under the car, saw behind the crates, pliers on the bench. Then put the fuse in the car."

### 3.3 The Moretti Hour — hidden number + radio tuning

- **Clue.** Ned's diary on the workbench: *"The boss's radio show is on tonight. I
  always forget the station. So I wrote it where only the violet lamp can see it:
  on the barrel with the mouse hole. Smart, Ned!"*
- **Action.** Shine the violet light on the barrel with the mouse hole: a glowing
  **77** appears. In the car, turn the radio dial (a slider from 50 to 100; static
  gets quieter near a station). Other stations play jokes: a weather report, an
  ad for hair oil.
- **Solution.** Tune to **77**. Big Sal's show plays, with subtitles:
  *"Folks, my vault opens with my three favourite things. First, what I wear.
  Second, what I drive. Third, what I win with. Nobody will ever guess!"*
  → **Hat, Car, Dice.**
- **Reward.** The vault combination.
- **Wrong answer.** Other stations are just funny. No penalty.
- **Hints.**
  1. "Ned's diary is on the workbench. He hid a number where only your violet light can see."
  2. "Shine the violet light on the barrel with the mouse hole. Then try the car radio. It needs power first."
  3. "Tune the radio to 77 and listen to Sal. He says: hat, car, dice."

### 3.4 The Vault — final assembly

- **Clue.** The vault door's three needs, plus everything found so far.
- **Action.** Use the **keyring** on the key slot. Fit the **handwheel** into the socket.
  Set the three symbol wheels (each has hat, cigar, dice, bottle, car, key). Turn the handwheel.
- **Solution.** Key in, handwheel on, wheels set to **Hat, Car, Dice**.
- **Reward.** *Room unlock moment:* bolts slide back one by one, the round door
  swings open, gold light pours out. The **Golden Fedora** sits on a velvet stand.
- **Wrong answer.** The handwheel will not turn. The door says what is still
  missing: *"It needs a key."* / *"The wheel socket is empty."* / *"The symbols are not right yet."*
- **Hints.**
  1. "The vault needs three things: a key, a handwheel, and three symbols."
  2. "The handwheel is on Mama's Lock Board trail. The symbols are on Sal's radio show."
  3. "Key in, handwheel on, then hat, car, dice. Spin it!"

### The escape

- Take the Fedora. An alarm bell rings (comedy, not scary) and a clock chimes:
  the gang is on the way back.
- Pull the big lever beside the garage door. It rolls up. Morning light, sparkles,
  victory jingle. No timer here: the alarm is only for mood.
- **End screen.** A newspaper front page: *"KID DETECTIVE SAVES GOLDEN FEDORA!
  Moretti Gang caught hatless."* Stars and badges below.

---

## Check: can every puzzle be solved from clues in the world?

| Puzzle | All needed information is found… |
|---|---|
| 1.1 | on the gramophone (heard and shown as colours) |
| 1.2 | in Sal's diary |
| 1.3 | on the portrait (violet light) and the bottle labels |
| 1.4 | on the cork board note and the decoder card |
| 2.1 | on the till card |
| 2.2 | on the plan board and in the cabinet note |
| 2.3 | in Dino's note and on the practice cards |
| 2.4 | on the plan board and the neon sign |
| 3.1 | in Rosa's memo |
| 3.2 | on the tool wall sign and around the room |
| 3.3 | in Ned's diary, on the barrel, on the radio |
| 3.4 | on the vault door and from 3.1 and 3.3 |

No outside knowledge, no heavy maths, no fast reflexes. The only arithmetic in
the whole game is reading the last digit of a year and counting dots up to six.
