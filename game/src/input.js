// Word Loom's controls: keyboard and mouse, one thin layer. It owns no
// rules — it reads keys and clicks, hands words to game.js, and asks the
// renderer to repaint. Enter weaves, H hints, P pauses, Escape clears.
import { PHASE_PLAY } from './game.js';

export const ACTION_START = 1;
export const ACTION_WEAVE = 2;
export const ACTION_HINT = 4;
export const ACTION_PAUSE = 8;

/**
 * Wire the buttons and the input box. `onAction` receives one of the
 * ACTION_* flags; the caller (main.js) decides what each does. Returns a
 * small handle for focusing the word box when a round starts.
 */
export function createInput(elements, onAction) {
  const input = elements.wordInput;

  function weave() {
    onAction(ACTION_WEAVE, input.value);
    input.value = '';
    input.focus();
  }

  document.getElementById('start-button').addEventListener('click', () => onAction(ACTION_START));
  document.getElementById('again-button').addEventListener('click', () => onAction(ACTION_START));
  document.getElementById('weave-button').addEventListener('click', weave);
  document.getElementById('hint-button').addEventListener('click', () => onAction(ACTION_HINT));

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      weave();
    } else if (event.key === 'Escape') {
      input.value = '';
    }
  });

  document.addEventListener('keydown', (event) => {
    const typing = document.activeElement === input;
    if (event.key === 'h' || event.key === 'H') {
      if (!typing) onAction(ACTION_HINT);
    } else if (event.key === 'p' || event.key === 'P') {
      if (!typing) onAction(ACTION_PAUSE);
    } else if (event.key === 'Enter' && !typing) {
      onAction(ACTION_START);
    }
  });

  return {
    focusWord() {
      input.focus();
    },
    clearWord() {
      input.value = '';
    },
  };
}

/** True while the round is running and the player may weave. */
export function canWeave(game) {
  return game.phase === PHASE_PLAY;
}
