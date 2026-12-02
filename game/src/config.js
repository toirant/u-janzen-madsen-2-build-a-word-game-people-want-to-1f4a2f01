// Word Loom — the numbers that tune a round. One place, one job: every
// rule the how-to-play panel quotes lives here, so the text on screen and
// the scoring in game.js can never drift apart.
export const ROUND_SECONDS = 90;
export const MIN_WORD_LENGTH = 3;
export const HINT_COST = 5;

// A word scores its length squared, plus a bonus for every rare letter it
// carries, then the streak multiplier below.
export const RARE_LETTERS = { J: 10, Q: 10, X: 10, Z: 10 };
export const UNCOMMON_LETTERS = { K: 3, V: 3, W: 3, Y: 3, F: 3, H: 3 };

// The streak multiplier climbs one step every four woven words in a row
// and stops at x3: 1 + floor(streak / 4), capped at 3.
export const STREAK_STEP = 4;
export const MAX_MULTIPLIER = 3;

// The thread letter a round opens on is drawn from these: letters with a
// deep wordbook, so the first word is never a dead end.
export const OPENING_LETTERS = ['S', 'T', 'B', 'C', 'A', 'P', 'M', 'R', 'L', 'D'];

// Colours of the loom, shared by the renderer and the shot stager.
export const PALETTE = {
  ink: '#f5efe0',
  dim: '#c9bfa5',
  gold: '#f2b544',
  thread: '#7dd3a8',
  danger: '#ff7a6b',
  panel: '#221d33',
  panelEdge: '#4a3f66',
};
