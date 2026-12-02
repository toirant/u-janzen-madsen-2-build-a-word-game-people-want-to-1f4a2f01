// Word Loom's painter: it reads the game state and writes it into the
// page's three screens, showing one at a time. Nothing here owns rules —
// game.js decides, render.js only displays — so a screenshot can never
// disagree with the game underneath it.
import { ROUND_SECONDS } from './config.js';
import { PHASE_OVER, PHASE_PLAY, PHASE_TITLE, multiplierFor, roundSummary } from './game.js';

/** Grab every live element once; the screens are static HTML, the values move. */
export function collectElements() {
  const byId = (id) => document.getElementById(id);
  return {
    title: byId('screen-title'),
    play: byId('screen-play'),
    over: byId('screen-over'),
    bestLine: byId('best-line'),
    bestLineOver: byId('best-line-over'),
    score: byId('score'),
    chainCount: byId('chain-count'),
    multiplier: byId('multiplier'),
    clock: byId('clock'),
    timerFill: byId('timer-fill'),
    timeStat: document.querySelector('.stat.time'),
    threadLetter: byId('thread-letter'),
    wordInput: byId('word-input'),
    feedback: byId('feedback'),
    chain: byId('chain'),
    finalScore: byId('final-score'),
    finalWords: byId('final-words'),
    finalLongest: byId('final-longest'),
    finalStreak: byId('final-streak'),
    topWords: byId('top-words'),
    overNote: byId('over-note'),
    status: byId('status'),
  };
}

/** "87" seconds as "1:27", the way a player reads a clock. */
function clockText(seconds) {
  const whole = Math.ceil(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

/** The chain as word chips joined by gold arrows, newest last and glowing. */
function paintChain(elements, words) {
  const chain = elements.chain;
  chain.replaceChildren();
  if (words.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'empty';
    empty.textContent = 'Your woven words will gather here, one after another.';
    chain.appendChild(empty);
    return;
  }
  words.forEach((entry, index) => {
    if (index > 0) {
      const arrow = document.createElement('span');
      arrow.className = 'arrow';
      arrow.textContent = '→';
      chain.appendChild(arrow);
    }
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = `${entry.word} +${entry.points}`;
    chain.appendChild(chip);
  });
}

/** The game-over panel: the round's story in numbers and best weaves. */
function paintOver(elements, game, best) {
  const summary = roundSummary(game);
  elements.finalScore.textContent = String(summary.score);
  elements.finalWords.textContent = String(summary.wordsWoven);
  elements.finalLongest.textContent = summary.longest;
  elements.finalStreak.textContent = `×${summary.bestStreak}`;
  elements.topWords.replaceChildren();
  if (summary.topWords.length === 0) {
    const none = document.createElement('li');
    none.textContent = 'No words woven this time — the next loom is luckier.';
    elements.topWords.appendChild(none);
  } else {
    for (const entry of summary.topWords) {
      const item = document.createElement('li');
      const word = document.createElement('b');
      word.textContent = entry.word;
      item.appendChild(word);
      item.append(` — +${entry.points} points`);
      elements.topWords.appendChild(item);
    }
  }
  elements.overNote.textContent = summary.score >= best && summary.score > 0
    ? 'A new best score — the loom remembers.'
    : `Best score yet: ${best}. The thread is waiting.`;
  elements.bestLineOver.textContent = `Best score yet: ${best}`;
}

/** Repaint everything the state changed, and announce the screen for readers. */
export function render(elements, game, best) {
  const showTitle = game.phase === PHASE_TITLE;
  const showPlay = game.phase === PHASE_PLAY;
  const showOver = game.phase === PHASE_OVER;
  elements.title.hidden = !showTitle;
  elements.play.hidden = !showPlay;
  elements.over.hidden = !showOver;

  if (showTitle) {
    elements.bestLine.textContent = `Best score yet: ${best}`;
    elements.status.textContent = 'Word Loom. Press Start to weave for 90 seconds.';
    return;
  }
  if (showOver) {
    paintOver(elements, game, best);
    elements.status.textContent = `Time's up. Final score ${roundSummary(game).score}.`;
    return;
  }

  // Play screen: the four HUD numbers, the clock, the thread, the chain.
  elements.score.textContent = String(game.score);
  elements.chainCount.textContent = String(game.words.length);
  elements.multiplier.textContent = `×${multiplierFor(game.streak)}`;
  elements.clock.textContent = clockText(game.timeLeft);
  const low = game.timeLeft <= 15;
  elements.timeStat.classList.toggle('low', low);
  elements.timerFill.style.width = `${(game.timeLeft / ROUND_SECONDS) * 100}%`;
  elements.timerFill.classList.toggle('low', low);
  elements.threadLetter.textContent = game.thread;
  elements.feedback.textContent = game.feedback;
  elements.feedback.className = `feedback ${game.feedbackKind}`;
  paintChain(elements, game.words);
  elements.status.textContent = game.feedback;
}
