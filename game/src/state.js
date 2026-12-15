// Game rules and run state: levels, clock, lives, combo scoring, hints.
// Pure logic with no canvas access, so playtest.js can drive it in Node.
import { LEVELS, RULES } from './config.js';
import { dealLevel, differenceAt, panelPoint } from './differences.js';

export const SCREEN = { TITLE: 'title', PLAY: 'play', CLEAR: 'clear', OVER: 'over', WIN: 'win' };

export function createGame(seed = 20261215) {
  return {
    seed,
    screen: SCREEN.TITLE,
    levelIndex: 0,
    score: 0,
    stars: LEVELS.map(() => 0),
    deal: null,
    foundIds: new Set(),
    lives: RULES.lives,
    secondsLeft: 0,
    combo: 0,
    bestCombo: 0,
    mistakes: 0,
    hintsUsed: 0,
    hintReadyAt: 0,
    hintDiffId: null,
    hintUntil: 0,
    elapsed: 0,
    lastFind: null,
    lastMistake: null,
    blinkHold: false,
    message: '',
  };
}

export function startLevel(game, levelIndex) {
  game.levelIndex = levelIndex;
  game.deal = dealLevel(levelIndex, game.seed);
  game.foundIds = new Set();
  game.lives = RULES.lives;
  game.secondsLeft = game.deal.level.seconds;
  game.combo = 0;
  game.mistakes = 0;
  game.hintDiffId = null;
  game.hintReadyAt = 0;
  game.lastFind = null;
  game.lastMistake = null;
  game.screen = SCREEN.PLAY;
  game.message = game.deal.level.mirror ? 'Mirror mode: the right picture is flipped' : 'Find every difference';
  return game;
}

export function startRun(game) {
  game.score = 0;
  game.stars = LEVELS.map(() => 0);
  game.bestCombo = 0;
  game.hintsUsed = 0;
  return startLevel(game, 0);
}

export function remainingCount(game) {
  return game.deal.differences.length - game.foundIds.size;
}

export function tickClock(game, dt) {
  if (game.screen !== SCREEN.PLAY) return;
  game.elapsed += dt;
  game.secondsLeft -= dt;
  if (game.secondsLeft <= 0) {
    game.secondsLeft = 0;
    game.screen = SCREEN.OVER;
    game.message = 'Time up';
  }
}

// A click or reticle press at stage coordinates. Returns an event object the
// renderer and audio layer react to: find, mistake, or ignore.
export function pressAt(game, stageX, stageY) {
  if (game.screen !== SCREEN.PLAY) return { type: 'ignore' };
  const point = panelPoint(stageX, stageY, game.deal.level.mirror);
  if (!point) return { type: 'ignore' };
  const diff = differenceAt(game.deal.differences, game.foundIds, point.x, point.y);
  if (diff) {
    game.foundIds.add(diff.id);
    game.combo += 1;
    game.bestCombo = Math.max(game.bestCombo, game.combo);
    const points = RULES.findPoints + (game.combo - 1) * RULES.comboBonus;
    game.score += points;
    game.lastFind = { diff, panel: point.panel, at: game.elapsed, points };
    game.message = diff.label;
    if (game.hintDiffId === diff.id) game.hintDiffId = null;
    if (remainingCount(game) === 0) finishLevel(game);
    return { type: 'find', diff, points, panel: point.panel };
  }
  game.combo = 0;
  game.mistakes += 1;
  game.lives -= 1;
  game.secondsLeft = Math.max(0, game.secondsLeft - RULES.wrongCostSeconds);
  game.lastMistake = { x: stageX, y: stageY, at: game.elapsed };
  game.message = 'Not a difference';
  if (game.lives <= 0 || game.secondsLeft <= 0) {
    game.screen = SCREEN.OVER;
    game.message = game.lives <= 0 ? 'Out of hearts' : 'Time up';
  }
  return { type: 'mistake', x: stageX, y: stageY };
}

export function useHint(game) {
  if (game.screen !== SCREEN.PLAY) return null;
  if (game.elapsed < game.hintReadyAt) return null;
  const unfound = game.deal.differences.filter((d) => !game.foundIds.has(d.id));
  if (unfound.length === 0) return null;
  const diff = unfound[game.hintsUsed % unfound.length];
  game.hintsUsed += 1;
  game.hintDiffId = diff.id;
  game.hintUntil = game.elapsed + 2.6;
  game.hintReadyAt = game.elapsed + RULES.hintCooldownSeconds;
  game.secondsLeft = Math.max(1, game.secondsLeft - RULES.hintCostSeconds);
  game.combo = 0;
  game.message = 'Hint: look inside the diamond';
  return diff;
}

export function finishLevel(game) {
  const timeBonus = Math.round(game.secondsLeft) * RULES.timeBonusPerSecond;
  game.score += timeBonus;
  const clean = game.mistakes === 0;
  const fast = game.secondsLeft > game.deal.level.seconds * 0.35;
  const stars = 1 + (clean ? 1 : 0) + (fast ? 1 : 0);
  game.stars[game.levelIndex] = Math.max(game.stars[game.levelIndex], stars);
  game.lastClear = { timeBonus, stars, levelIndex: game.levelIndex };
  game.screen = game.levelIndex === LEVELS.length - 1 ? SCREEN.WIN : SCREEN.CLEAR;
  game.message = 'Level clear';
  return game.lastClear;
}

export function nextLevel(game) {
  if (game.levelIndex >= LEVELS.length - 1) return game;
  return startLevel(game, game.levelIndex + 1);
}
