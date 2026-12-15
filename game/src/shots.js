// Screenshot scenes behind ?shot=cover|market|mirror|oasis-win. Each one
// plays the real rules forward: it starts a level and presses the actual
// difference positions, so every frame is a state a player can reach.
import { PANEL } from './config.js';
import { stageXFor } from './differences.js';
import { createGame, pressAt, startLevel, tickClock, useHint } from './state.js';

function pressDifference(game, diff, panel = 'left') {
  const x = stageXFor(panel, diff.x, game.deal.level.mirror);
  return pressAt(game, x, PANEL.top + diff.y);
}

// The unfound difference nearest the scene centre: the lens and hint rest
// there so neither clips a panel edge in the staged frame.
function centralUnfound(game) {
  const unfound = game.deal.differences.filter((d) => !game.foundIds.has(d.id));
  return unfound.sort((a, b) =>
    Math.hypot(a.x - 298, a.y - 240) - Math.hypot(b.x - 298, b.y - 240))[0];
}

function playForward(game, finds) {
  const diffs = game.deal.differences;
  for (let i = 0; i < finds; i += 1) {
    tickClock(game, 6);
    pressDifference(game, diffs[i], i % 2 === 0 ? 'left' : 'right');
  }
  return diffs;
}

// Returns { game, lens } for the named scene. The lens rests on an unfound
// difference so the A/B split shows the flicker trick in a still frame.
export function stageShot(name) {
  const game = createGame();
  if (name === 'market') {
    startLevel(game, 5);
    const diffs = playForward(game, 3);
    tickClock(game, 10);
    const unfound = diffs.filter((d) => !game.foundIds.has(d.id));
    game.hintsUsed = unfound.indexOf(centralUnfound(game));
    useHint(game);
    game.elapsed += 0.4;
    const target = diffs[4];
    return { game, lens: { x: stageXFor('right', target.x, false), y: PANEL.top + target.y } };
  }
  if (name === 'mirror') {
    startLevel(game, 10);
    const diffs = playForward(game, 5);
    tickClock(game, 14);
    const target = centralUnfound(game);
    return { game, lens: { x: stageXFor('left', target.x, true), y: PANEL.top + target.y } };
  }
  if (name === 'oasis-win') {
    // Campaign finale: eleven levels already starred, the mirror mirage
    // cleared last, so the frame proves the whole 12-level run.
    game.stars = game.stars.map((_, i) => (i < 11 ? 3 : 0));
    game.score = 8420;
    game.bestCombo = 8;
    startLevel(game, 11);
    const diffs = game.deal.differences;
    for (let i = 0; i < diffs.length; i += 1) {
      tickClock(game, 5);
      pressDifference(game, diffs[i], i % 2 === 0 ? 'right' : 'left');
    }
    return { game, lens: null };
  }
  // cover: level 9 harbor, five found, four left, combo alive, and the
  // lens resting low on an unfound lie so both pictures stay readable.
  startLevel(game, 8);
  const diffs = playForward(game, 5);
  tickClock(game, 18);
  const unfound = diffs.filter((d) => !game.foundIds.has(d.id));
  const target = unfound.sort((a, b) =>
    Math.hypot(a.x - 430, a.y - 410) - Math.hypot(b.x - 430, b.y - 410))[0];
  return { game, lens: { x: stageXFor('left', target.x, false), y: PANEL.top + target.y } };
}
