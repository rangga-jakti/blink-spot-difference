// BLINK entry point: canvas scaling, scene pre-render, input (mouse lens,
// click either picture, keyboard reticle), particles and the frame loop.
import { PANEL, STAGE } from './config.js';
import { stageXFor } from './differences.js';
import { SCREEN, createGame, nextLevel, pressAt, remainingCount, startLevel, startRun, tickClock, useHint } from './state.js';
import { buttonsFor, renderGame } from './render.js';
import { stageShot } from './shots.js';
import { drawDetail } from './detail.js';
import { playClear, playClick, playFind, playHint, playMistake, playOver } from './audio-synth.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

let game = createGame();
let lens = null;
let particles = [];
let leftCanvas = null;
let rightCanvas = null;
let renderedDeal = null;
let frozen = false;

if (shotName) {
  const staged = stageShot(shotName);
  game = staged.game;
  lens = staged.lens;
  frozen = true;
} else {
  startLevel(game, 0);
  game.screen = SCREEN.TITLE;
}

function renderScenes() {
  if (renderedDeal === game.deal) return;
  renderedDeal = game.deal;
  leftCanvas = document.createElement('canvas');
  rightCanvas = document.createElement('canvas');
  for (const sceneCanvas of [leftCanvas, rightCanvas]) {
    sceneCanvas.width = PANEL.width;
    sceneCanvas.height = PANEL.height;
  }
  const tier = Math.floor(game.levelIndex / 4);
  game.deal.scene.draw(leftCanvas.getContext('2d'), new Set());
  drawDetail(leftCanvas.getContext('2d'), game.deal.level.scene, tier);
  game.deal.scene.draw(rightCanvas.getContext('2d'), game.deal.mutatedIds);
  drawDetail(rightCanvas.getContext('2d'), game.deal.level.scene, tier);
}

function resize() {
  const scale = Math.min(window.innerWidth / STAGE.width, window.innerHeight / STAGE.height);
  canvas.width = Math.round(STAGE.width * scale * window.devicePixelRatio);
  canvas.height = Math.round(STAGE.height * scale * window.devicePixelRatio);
  canvas.style.width = `${STAGE.width * scale}px`;
  canvas.style.height = `${STAGE.height * scale}px`;
  canvas.style.left = `${(window.innerWidth - STAGE.width * scale) / 2}px`;
  canvas.style.top = `${(window.innerHeight - STAGE.height * scale) / 2}px`;
}

function stagePoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE.width,
    y: ((event.clientY - rect.top) / rect.height) * STAGE.height,
  };
}

function burst(x, y, color) {
  for (let i = 0; i < 26; i += 1) {
    const angle = (i / 26) * Math.PI * 2;
    const speed = 60 + (i % 5) * 34;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      r: 3 + (i % 3) * 2,
      life: 1,
      color: [color, '#ffc94d', '#ffffff'][i % 3],
    });
  }
}

function announce() {
  status.textContent = game.deal
    ? `${game.message}. ${remainingCount(game)} differences left, ${Math.ceil(game.secondsLeft)} seconds, score ${game.score}.`
    : game.message;
}

function handlePress(x, y) {
  if (game.screen === SCREEN.TITLE) {
    playClick();
    startRun(game);
    announce();
    return;
  }
  for (const button of buttonsFor(game)) {
    if (x < button.x || x > button.x + button.w || y < button.y || y > button.y + button.h) continue;
    playClick();
    if (button.id === 'play' || button.id === 'again') startRun(game);
    else if (button.id.startsWith('level-')) startLevel(game, Number(button.id.slice(6)));
    else if (button.id === 'next') nextLevel(game);
    else if (button.id === 'retry' || button.id === 'restart') startLevel(game, game.levelIndex);
    else if (button.id === 'hint') {
      if (useHint(game)) playHint();
    }
    announce();
    return;
  }
  const before = game.screen;
  const event = pressAt(game, x, y);
  if (event.type === 'find') {
    playFind(game.combo);
    for (const panel of ['left', 'right']) {
      burst(stageXFor(panel, event.diff.x, game.deal.level.mirror), PANEL.top + event.diff.y, '#35e08a');
    }
    if (game.screen !== before) playClear();
  } else if (event.type === 'mistake') {
    playMistake();
    game.shakeUntil = performance.now() + 260;
    if (game.screen !== before) playOver();
  }
  announce();
}

canvas.addEventListener('pointermove', (event) => {
  if (frozen) return;
  lens = stagePoint(event);
  game.reticle = null;
});
canvas.addEventListener('pointerdown', (event) => {
  if (frozen) return;
  const point = stagePoint(event);
  lens = point;
  handlePress(point.x, point.y);
});
window.addEventListener('keydown', (event) => {
  if (frozen) return;
  const step = event.shiftKey ? 42 : 18;
  if (!game.reticle) game.reticle = { x: STAGE.width / 2, y: STAGE.height / 2 };
  if (event.key === 'ArrowLeft') game.reticle.x -= step;
  else if (event.key === 'ArrowRight') game.reticle.x += step;
  else if (event.key === 'ArrowUp') game.reticle.y -= step;
  else if (event.key === 'ArrowDown') game.reticle.y += step;
  else if (event.key === ' ') {
    game.blinkHold = true;
    event.preventDefault();
    return;
  } else if (event.key === 'Enter') {
    handlePress(game.reticle.x, game.reticle.y);
    event.preventDefault();
    return;
  } else if (event.key === 'h' || event.key === 'H') {
    if (useHint(game)) playHint();
    announce();
    return;
  } else if (event.key === 'r' || event.key === 'R') {
    if (game.screen === SCREEN.PLAY) startLevel(game, game.levelIndex);
    announce();
    return;
  } else return;
  game.reticle.x = Math.max(0, Math.min(STAGE.width, game.reticle.x));
  game.reticle.y = Math.max(0, Math.min(STAGE.height, game.reticle.y));
  lens = { ...game.reticle };
  event.preventDefault();
});

window.addEventListener('keyup', (event) => {
  if (event.key === ' ') game.blinkHold = false;
});

let lastMs = performance.now();
function frame(nowMs) {
  const dt = Math.min(0.05, (nowMs - lastMs) / 1000);
  lastMs = nowMs;
  if (!frozen) {
    const before = game.screen;
    tickClock(game, dt);
    if (before === SCREEN.PLAY && game.screen === SCREEN.OVER) playOver();
    for (const particle of particles) {
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 260 * dt;
      particle.life -= dt * 1.4;
    }
    particles = particles.filter((p) => p.life > 0);
  }
  renderScenes();
  const scale = canvas.width / STAGE.width;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  renderGame(ctx, game, leftCanvas, rightCanvas, lens, frozen ? 430 : nowMs, particles);
  requestAnimationFrame(frame);
}

window.addEventListener('resize', resize);
resize();
announce();
requestAnimationFrame(frame);
