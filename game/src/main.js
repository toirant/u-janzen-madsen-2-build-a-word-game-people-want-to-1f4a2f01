// Boot and the one loop: the clock advances in fixed 1/60 s steps, the
// renderer repaints what is there, and the screens are title, play and
// game over. Leaving the tab pauses a running round rather than letting
// the clock run unseen.
//
// ?seed=N fixes the opening letter and the hint order. ?shot=start|play|
// chain|end (with &seed=N) stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.
import { ROUND_SECONDS } from './config.js';
import { createRandom } from './random.js';
import {
  PHASE_OVER,
  PHASE_PLAY,
  PHASE_TITLE,
  createGame,
  startRound,
  submitWord,
  takeHint,
  tick,
} from './game.js';
import { ACTION_HINT, ACTION_PAUSE, ACTION_START, ACTION_WEAVE, createInput } from './input.js';
import { collectElements, render } from './render.js';
import { stageShot } from './shots.js';

const BEST_KEY = 'word-loom-best';
const STEP = 1 / 60;
/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const elements = collectElements();
const game = createGame(createRandom(seed));

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    render(elements, game, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(elements, handleAction);
  let best = readBest();
  let paused = false;
  let accumulator = 0;
  let last = performance.now();

  function handleAction(action, value) {
    if (action === ACTION_START && (game.phase === PHASE_TITLE || game.phase === PHASE_OVER)) {
      paused = false;
      startRound(game);
      input.clearWord();
      input.focusWord();
      render(elements, game, best);
    } else if (action === ACTION_WEAVE && game.phase === PHASE_PLAY && !paused) {
      submitWord(game, value ?? '');
      render(elements, game, best);
    } else if (action === ACTION_HINT && game.phase === PHASE_PLAY && !paused) {
      takeHint(game);
      render(elements, game, best);
    } else if (action === ACTION_PAUSE && game.phase === PHASE_PLAY) {
      paused = !paused;
      render(elements, game, best);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    if (game.phase === PHASE_PLAY && !paused) {
      while (accumulator >= STEP && game.phase === PHASE_PLAY) {
        tick(game, STEP);
        accumulator -= STEP;
      }
      if (game.phase === PHASE_OVER && game.score > best) {
        best = game.score;
        saveBest(best);
      }
    } else {
      accumulator = 0;
    }
    render(elements, game, best);
    if (paused && game.phase === PHASE_PLAY) {
      elements.feedback.textContent = 'Paused — press P to carry on weaving.';
      elements.feedback.className = 'feedback info';
    }
  }

  // Leaving the tab pauses a running round rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.phase === PHASE_PLAY) paused = true;
  });

  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
