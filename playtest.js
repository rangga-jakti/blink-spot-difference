// Headless playtest: drives the real rules in Node. Run: node playtest.js
import { LEVELS, PANEL } from './game/src/config.js';
import { SCENES, panelPoint, stageXFor } from './game/src/differences.js';
import { SCREEN, createGame, nextLevel, pressAt, remainingCount, startLevel, startRun, tickClock, useHint } from './game/src/state.js';
import { stageShot } from './game/src/shots.js';

let passed = 0;
let failed = 0;
function check(name, condition) {
  if (condition) { passed += 1; console.log(`ok ${name}`); }
  else { failed += 1; console.log(`FAIL ${name}`); }
}

for (const [name, scene] of Object.entries(SCENES)) {
  check(`${name} has 12 possible differences`, scene.differences.length === 12);
  const ids = new Set(scene.differences.map((d) => d.id));
  check(`${name} difference ids unique`, ids.size === 12);
  check(`${name} hits inside panel`, scene.differences.every((d) => d.x > 0 && d.x < PANEL.width && d.y > 0 && d.y < PANEL.height && d.r >= 30));
}

const game = createGame();
startRun(game);
for (let level = 0; level < LEVELS.length; level += 1) {
  check(`level ${level + 1} deals ${LEVELS[level].differences}`, game.deal.differences.length === LEVELS[level].differences);
  const mirror = game.deal.level.mirror;
  for (const diff of game.deal.differences) {
    const panel = Math.random() > 0.5 ? 'left' : 'right';
    const event = pressAt(game, stageXFor(panel, diff.x, mirror), PANEL.top + diff.y);
    if (event.type !== 'find') check(`level ${level + 1} find ${diff.id}`, false);
  }
  check(`level ${level + 1} cleared`, remainingCount(game) === 0 && (game.screen === SCREEN.CLEAR || game.screen === SCREEN.WIN));
  if (level < LEVELS.length - 1) nextLevel(game);
}
check('full run wins', game.screen === SCREEN.WIN);
check('full run score positive', game.score > 5000);
check('all stars earned', game.stars.every((s) => s >= 1));

const mistakeGame = createGame();
startLevel(mistakeGame, 0);
const before = mistakeGame.secondsLeft;
const miss = pressAt(mistakeGame, PANEL.leftX + 8, PANEL.top + 8);
check('empty corner is a mistake or a find', miss.type === 'mistake' || miss.type === 'find');
if (miss.type === 'mistake') {
  check('mistake costs a heart and 5s', mistakeGame.lives === 2 && mistakeGame.secondsLeft === before - 5);
}
const hint = useHint(mistakeGame);
check('hint names an unfound difference', hint !== null && !mistakeGame.foundIds.has(hint.id));
check('hint respects cooldown', useHint(mistakeGame) === null);

const mirrorGame = createGame();
startLevel(mirrorGame, 11);
const first = mirrorGame.deal.differences[0];
const point = panelPoint(stageXFor('right', first.x, true), PANEL.top + first.y, true);
check('mirror hit un-flips to scene x', point.panel === 'right' && Math.abs(point.x - first.x) < 0.001);
check('outside panels ignored', panelPoint(640, 60, false) === null);

const timeoutGame = createGame();
startLevel(timeoutGame, 0);
tickClock(timeoutGame, 999);
check('clock timeout ends level', timeoutGame.screen === SCREEN.OVER);

const cover = stageShot('cover');
check('cover shot: 4 found, 5 left', cover.game.foundIds.size === 4 && remainingCount(cover.game) === 5);
check('cover shot: lens staged', cover.lens !== null);
const market = stageShot('market');
check('market shot: hint active', market.game.hintDiffId !== null);
const mirror = stageShot('mirror');
check('mirror shot: mirror level, 5 found', mirror.game.deal.level.mirror && mirror.game.foundIds.size === 5);
const win = stageShot('oasis-win');
check('oasis shot: level clear', win.game.screen === SCREEN.CLEAR && remainingCount(win.game) === 0);

console.log(`\n${passed} passed, ${failed} failed`);
process.exitCode = failed === 0 ? 0 : 1;
