// Word Loom's rules, as pure state: no DOM, no clock. A round is a chain
// of words; every word must start with the thread letter, which is the
// last letter of the word before it. The renderer reads this state and
// the main loop feeds it seconds; the shot stager drives it the same way,
// so a screenshot shows a real game, never a mock.
import {
  HINT_COST,
  MAX_MULTIPLIER,
  MIN_WORD_LENGTH,
  OPENING_LETTERS,
  RARE_LETTERS,
  ROUND_SECONDS,
  STREAK_STEP,
  UNCOMMON_LETTERS,
} from './config.js';
import { WORD_SET, wordsStartingWith } from './words.js';
import { pick } from './random.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_OVER = 'over';

/** The streak multiplier for `streak` woven words in a row, capped at x3. */
export function multiplierFor(streak) {
  return Math.min(MAX_MULTIPLIER, 1 + Math.floor(streak / STREAK_STEP));
}

/** Points a word earns at the given streak, before the multiplier is applied. */
export function basePoints(word) {
  let points = word.length * word.length;
  for (const letter of word) {
    points += RARE_LETTERS[letter] ?? UNCOMMON_LETTERS[letter] ?? 0;
  }
  return points;
}

/** A fresh round, its opening thread letter drawn from the seeded random. */
export function createGame(random) {
  return {
    phase: PHASE_TITLE,
    random,
    thread: pick(random, OPENING_LETTERS),
    score: 0,
    streak: 0,
    words: [],
    used: new Set(),
    timeLeft: ROUND_SECONDS,
    feedback: '',
    feedbackKind: 'info',
    hintWord: '',
    longest: '',
    bestStreak: 0,
  };
}

/** Begin (or restart) the round: a clean chain, a fresh thread, a full clock. */
export function startRound(game) {
  game.phase = PHASE_PLAY;
  game.thread = pick(game.random, OPENING_LETTERS);
  game.score = 0;
  game.streak = 0;
  game.words = [];
  game.used = new Set();
  game.timeLeft = ROUND_SECONDS;
  game.feedback = `Weave a word that starts with ${game.thread}.`;
  game.feedbackKind = 'info';
  game.hintWord = '';
  game.longest = '';
  game.bestStreak = 0;
}

/** Advance the clock; when it hits zero the round is over. */
export function tick(game, seconds) {
  if (game.phase !== PHASE_PLAY) return;
  game.timeLeft = Math.max(0, game.timeLeft - seconds);
  if (game.timeLeft === 0) {
    game.phase = PHASE_OVER;
    game.feedback = '';
  }
}

/**
 * Weave `raw` into the chain. Returns { ok, message, kind, points } and
 * updates the score, streak, thread letter and chain on success; a miss
 * leaves the chain alone and resets the streak, so one bad guess costs
 * the multiplier, not the round.
 */
export function submitWord(game, raw) {
  const word = raw.trim().toUpperCase();
  const fail = (message) => ({ ok: false, message, kind: 'bad', points: 0 });
  if (game.phase !== PHASE_PLAY) return fail('Press Start to begin a round.');
  if (word.length < MIN_WORD_LENGTH) return fail(`Three letters or more — "${word || '?'}" is too short.`);
  if (word[0] !== game.thread) return fail(`It must start with ${game.thread} — the thread letter.`);
  if (game.used.has(word)) return fail(`"${word}" is already woven into this chain.`);
  if (!WORD_SET.has(word)) return fail(`"${word}" is not in this loom's wordbook. Try another.`);

  const multiplier = multiplierFor(game.streak);
  const points = basePoints(word) * multiplier;
  game.score += points;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.words.push({ word, points });
  game.used.add(word);
  if (word.length > game.longest.length) game.longest = word;
  game.thread = word[word.length - 1];
  game.hintWord = '';
  const bonus = multiplier > 1 ? ` ×${multiplier} streak` : '';
  game.feedback = `Woven! ${word} +${points}${bonus}. Now start with ${game.thread}.`;
  game.feedbackKind = 'good';
  return { ok: true, message: game.feedback, kind: 'good', points };
}

/**
 * Reveal one word that starts with the thread letter, for HINT_COST
 * points. The word is shown, not played: the player still types it, so
 * a hint never weaves by itself.
 */
export function takeHint(game) {
  if (game.phase !== PHASE_PLAY) return { ok: false, message: 'Press Start to begin a round.', kind: 'bad' };
  if (game.score < HINT_COST) return { ok: false, message: `A hint costs ${HINT_COST} points — weave a word first.`, kind: 'bad' };
  const candidates = wordsStartingWith(game.random, game.thread).filter((word) => !game.used.has(word));
  if (candidates.length === 0) return { ok: false, message: `No fresh word starts with ${game.thread} — the loom is stuck.`, kind: 'bad' };
  game.score -= HINT_COST;
  game.hintWord = candidates[0];
  game.feedback = `Hint (−${HINT_COST}): try ${game.hintWord}.`;
  game.feedbackKind = 'info';
  return { ok: true, message: game.feedback, kind: 'info' };
}

/** The round's end-of-game summary, for the game-over screen. */
export function roundSummary(game) {
  return {
    score: game.score,
    wordsWoven: game.words.length,
    longest: game.longest || '—',
    bestStreak: game.bestStreak,
    topWords: [...game.words].sort((a, b) => b.points - a.points).slice(0, 5),
  };
}
