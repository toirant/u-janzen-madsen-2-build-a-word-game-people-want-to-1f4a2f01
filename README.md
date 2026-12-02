# Word Loom

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/toirant/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/toirant/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An original word game that runs offline in a desktop browser from static
files — no build step, no network requests, no libraries. All words come
from a 1,875-word book written for this game.

## The game

**Word Loom** weaves a chain of words against a 90-second clock. The twist:
every word must start with the **last letter of the word before it**. The
glowing thread letter is the only rule that matters — SUN ends in N, so the
next word starts with N: NIGHT, then T, then TIGER, and the chain keeps
going until the clock runs out.

- **Scoring that pays for length**: a word scores its length squared.
  Rare letters J, Q, X, Z add +10 each; K, V, W, Y, F, H add +3.
- **A streak multiplier that climbs**: four words in a row lifts it to
  ×2, eight in a row to ×3. One wrong word costs only the streak, never
  the round.
- **Hints when you are stuck**: H reveals a word for the thread letter
  for 5 points — shown, never played, so you still have to type it.
- **Readable feedback on every guess**: woven words gather as chips with
  their points, and a miss says exactly why ("must start with T",
  "already woven", "not in this loom's wordbook").
- **A chain that can never dead-end**: every word in the book ends on a
  letter that opens words of its own, so the loom never strands you.
- **Keyboard + mouse**: type a word, Enter to weave, H for a hint,
  P to pause. The best score is kept between rounds.

## Play it

Serve `game/` with any static server and open `index.html`:

```sh
node serve.ts   # then open http://localhost:8080
```

## Hand it in

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to `/output` and writes `/output/dossier.json` with the
vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page: title, play and game-over screens
- `game/src/config.js` — the round's numbers (clock, scoring, rare letters)
- `game/src/words.js` — the 1,875-word wordbook, grouped by first letter
- `game/src/game.js` — the rules as pure state: chain, scoring, hints, clock
- `game/src/render.js` — the painter: state into the three screens
- `game/src/input.js` — keyboard and mouse controls
- `game/src/shots.js` — the screenshot scenes: the real rules, autopiloted
- `game/src/main.js` — boot and the one loop
- `screenshots/` — four real renders of the game's own code
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged
