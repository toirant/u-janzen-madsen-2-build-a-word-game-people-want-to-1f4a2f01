// The screenshot scenes behind ?shot=start|play|chain|end. Each one plays
// the real rules forward from a fresh round for a fixed stretch of game
// time, steered by a simple autopilot that weaves the first fresh word the
// wordbook offers for the thread letter. The frame is what a short game
// really looks like, and the same seed always gives the same frame.
import { startRound, submitWord, tick } from './game.js';
import { wordsStartingWith } from './words.js';

/** Seconds of game time the autopilot "thinks" between two woven words. */
const THINK_SECONDS = 2.5;
/** Game time shown in the play scene (35 s in) and the chain scene (65 s in). */
const PLAY_SECONDS = 35;
const CHAIN_SECONDS = 65;

/** One autopilot move: weave the first fresh word for the thread letter. */
function autopilotWeave(game) {
  const candidates = wordsStartingWith(game.random, game.thread)
    .filter((word) => !game.used.has(word));
  if (candidates.length === 0) return false;
  return submitWord(game, candidates[0]).ok;
}

/** Play forward until `elapsed` seconds of game time have passed. */
function playForward(game, elapsed) {
  let spent = 0;
  while (game.phase === 'play' && spent < elapsed) {
    autopilotWeave(game);
    const step = Math.min(THINK_SECONDS, elapsed - spent);
    tick(game, step);
    spent += step;
  }
}

/**
 * Set `game` to the named scene and return the best score to show beside
 * it. Any other name is the title screen.
 */
export function stageShot(name, game) {
  if (name !== 'play' && name !== 'chain' && name !== 'end') {
    return { best: 0 };
  }
  startRound(game);
  if (name === 'play') {
    playForward(game, PLAY_SECONDS);
    return { best: 0 };
  }
  if (name === 'chain') {
    playForward(game, CHAIN_SECONDS);
    return { best: game.score };
  }
  // The end scene: play the whole 90 seconds out, so the game-over panel
  // shows a finished round with its real numbers.
  playForward(game, 90);
  return { best: game.score };
}
