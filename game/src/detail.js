// Detail layer: seeded clutter, foreground silhouettes and a time-of-day
// wash drawn identically over both pictures, so the hunt happens in a dense
// scene instead of an empty stage. The tier (which visit to a world this
// level is) shifts the light: dusk, deep night, then the mirror finale.
import { makeRandom } from './random.js';
import { circle, ellipse, line, polygon, rect } from './shapes.js';

const SEEDS = { harbor: 1013, market: 2027, cabin: 3037, oasis: 4049 };
const WASH = [
  'rgba(255,150,90,0.05)',
  'rgba(40,50,140,0.14)',
  'rgba(120,60,180,0.16)',
];
const MOTES = {
  harbor: 'rgba(255,233,168,0.8)',
  market: 'rgba(255,201,77,0.85)',
  cabin: 'rgba(255,255,255,0.9)',
  oasis: 'rgba(255,220,150,0.8)',
};

function speckle(ctx, random, count, color, maxY) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i += 1) {
    const x = random() * 596;
    const y = random() * maxY;
    ctx.globalAlpha = 0.12 + random() * 0.5;
    ctx.beginPath();
    ctx.arc(x, y, 0.8 + random() * 1.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function foreground(ctx, scene, random) {
  // A dark near strip along the bottom edge, shaped per world: harbour
  // posts and rope, market crates and jars, pine saplings, dune grass.
  const ink = 'rgba(13,18,38,0.88)';
  polygon(ctx, [[0, 520], [0, 494], [140, 484], [320, 496], [470, 486], [596, 496], [596, 520]], ink);
  for (let i = 0; i < 22; i += 1) {
    const x = 8 + random() * 580;
    const h = 14 + random() * 30;
    if (scene === 'cabin' || scene === 'oasis') {
      line(ctx, x, 520, x - 5, 520 - h, ink, 3);
      line(ctx, x, 520, x + 1, 520 - h - 8, ink, 3);
      line(ctx, x, 520, x + 7, 520 - h, ink, 3);
    } else if (scene === 'harbor') {
      rect(ctx, x, 520 - h, 7, h, ink);
      circle(ctx, x + 3, 518 - h, 5, ink);
    } else {
      rect(ctx, x, 520 - h * 0.7, 16 + random() * 14, h * 0.7, ink);
      ellipse(ctx, x + 9, 520 - h * 0.7, 8, 5, ink);
    }
  }
}

function midClutter(ctx, scene, random) {
  // Small shared props scattered through the middle ground. They never
  // move between pictures; only the dealt differences do.
  for (let i = 0; i < 34; i += 1) {
    const x = 14 + random() * 568;
    const y = 150 + random() * 320;
    const s = 3 + random() * 7;
    ctx.globalAlpha = 0.16 + random() * 0.3;
    if (scene === 'market') {
      circle(ctx, x, y, s, i % 3 ? '#ffc94d' : '#ff6b5e');
      line(ctx, x, y - s, x, y - s - 9, 'rgba(16,24,43,0.7)', 2);
    } else if (scene === 'cabin') {
      polygon(ctx, [[x, y - s * 2], [x - s, y], [x + s, y]], '#1d3a34');
    } else if (scene === 'oasis') {
      ellipse(ctx, x, y, s * 1.7, s * 0.45, '#8a5a33');
    } else {
      line(ctx, x - s * 1.6, y, x + s * 1.6, y, '#a8d8ff', 2.5);
    }
  }
  ctx.globalAlpha = 1;
}

export function drawDetail(ctx, scene, tier) {
  const random = makeRandom(SEEDS[scene] + tier * 131);
  midClutter(ctx, scene, random);
  speckle(ctx, random, 130, MOTES[scene], 500);
  foreground(ctx, scene, random);
  rect(ctx, 0, 0, 596, 520, WASH[Math.min(tier, 2)]);
  // Vignette: darkened corners pull the eye to the middle of each picture.
  const glow = ctx.createRadialGradient(298, 250, 210, 298, 250, 430);
  glow.addColorStop(0, 'rgba(0,0,0,0)');
  glow.addColorStop(1, 'rgba(8,10,26,0.34)');
  rect(ctx, 0, 0, 596, 520, glow);
}
