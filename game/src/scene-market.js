// Night Market scene: striped tents, lantern strings, stalls and a cat.
import { circle, cloud, ellipse, gradient, lantern, line, polygon, rect, roundRect, starField, tent } from './shapes.js';

export const MARKET_DIFFERENCES = [
  { id: 'lantern', x: 332, y: 117, r: 36, label: 'A lantern is missing' },
  { id: 'tent-stripes', x: 150, y: 300, r: 48, label: 'Tent stripes swapped' },
  { id: 'bowls', x: 452, y: 402, r: 42, label: 'One bowl is missing' },
  { id: 'cat', x: 96, y: 396, r: 40, label: 'Cat turned around' },
  { id: 'banner', x: 470, y: 196, r: 40, label: 'Banner changed shape' },
  { id: 'fruit', x: 250, y: 410, r: 42, label: 'Fruit pile changed colour' },
  { id: 'steam', x: 532, y: 330, r: 40, label: 'Steam drifted the other way' },
  { id: 'window', x: 66, y: 150, r: 36, label: 'Window light went out' },
  { id: 'tent-flag', x: 432, y: 226, r: 36, label: 'Tent flag changed colour' },
  { id: 'jars', x: 340, y: 448, r: 40, label: 'An extra jar appeared' },
  { id: 'sign', x: 180, y: 336, r: 38, label: 'Sign arrow flipped' },
  { id: 'moon', x: 520, y: 70, r: 36, label: 'Moon lost its star' },
];

function drawStall(ctx, x, y, mutated) {
  rect(ctx, x - 86, y, 172, 14, '#6b4226');
  rect(ctx, x - 78, y + 14, 14, 62, '#54331f');
  rect(ctx, x + 64, y + 14, 14, 62, '#54331f');
  for (let i = 0; i < 5; i += 1) {
    circle(ctx, x - 52 + i * 17, y - 12 - (i % 2) * 12, 13, mutated.has('fruit') && x < 300 ? '#7b61c9' : '#ff8c42');
  }
  for (let i = 0; i < 4; i += 1) circle(ctx, x + 18 + i * 17, y - 12, 12, '#e63946');
  roundRect(ctx, x - 70, y + 34, 46, 34, 5, '#a9713f');
  roundRect(ctx, x + 26, y + 34, 46, 34, 5, '#c08447');
}

function drawCat(ctx, mutated) {
  const dir = mutated.has('cat') ? -1 : 1;
  ellipse(ctx, 96, 446, 34, 8, 'rgba(0,0,0,0.3)');
  roundRect(ctx, 58, 408, 76, 42, 6, '#8a5a3b');
  line(ctx, 58, 429, 134, 429, '#5b3a29', 5);
  ellipse(ctx, 96, 396, 27, 19, '#ff9e5e');
  circle(ctx, 96 + 24 * dir, 378, 16, '#ff9e5e');
  polygon(ctx, [[88 + 24 * dir, 366], [92 + 24 * dir, 350], [100 + 24 * dir, 364]], '#ff9e5e');
  polygon(ctx, [[104 + 24 * dir, 366], [110 + 24 * dir, 352], [114 + 24 * dir, 368]], '#ff9e5e');
  circle(ctx, 100 + 24 * dir, 378, 3.4, '#ffc94d');
  ctx.beginPath();
  ctx.arc(96 - 30 * dir, 388, 17, Math.PI * 0.4, Math.PI * 1.5);
  ctx.strokeStyle = '#ff9e5e';
  ctx.lineWidth = 8;
  ctx.stroke();
}

export function drawMarket(ctx, mutated) {
  rect(ctx, 0, 0, 596, 520, gradient(ctx, 520, [[0, '#171233'], [0.55, '#33235e'], [0.8, '#5b2a63']]));
  starField(ctx, 777, 60, 596, 210, '#fff6e5');
  circle(ctx, 520, 70, 30, '#fff3cf');
  circle(ctx, 506, 60, 25, '#241a4a');
  if (!mutated.has('moon')) circle(ctx, 478, 48, 5, '#ffe9a8');
  cloud(ctx, 150, 76, 0.8, 'rgba(123,97,201,0.5)');
  polygon(ctx, [[0, 250], [70, 190], [150, 250]], '#241a4a');
  polygon(ctx, [[120, 250], [230, 168], [340, 250]], '#2c1f56');
  polygon(ctx, [[330, 250], [450, 180], [596, 250]], '#241a4a');
  roundRect(ctx, 48, 132, 36, 44, 5, mutated.has('window') ? '#3a2f63' : '#ffd97a');
  line(ctx, 66, 132, 66, 176, '#241a4a', 4);
  roundRect(ctx, 250, 196, 30, 38, 5, '#ffd97a');
  roundRect(ctx, 500, 206, 30, 38, 5, '#ffd97a');
  rect(ctx, 0, 440, 596, 80, '#2c1f3f');
  for (let i = 0; i < 18; i += 1) ellipse(ctx, 26 + (i * 61) % 560, 462 + ((i * 23) % 44), 24, 8, 'rgba(255,246,229,0.12)');
  for (let row = 0; row < 2; row += 1) {
    const baseY = 96 + row * 58;
    ctx.beginPath();
    ctx.moveTo(-10, baseY - 26);
    ctx.quadraticCurveTo(298, baseY + 34, 606, baseY - 26);
    ctx.strokeStyle = 'rgba(255,246,229,0.65)';
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let i = 0; i < 8; i += 1) {
      const x = 44 + i * 72;
      const y = baseY + Math.sin((i / 7) * Math.PI) * 22;
      if (row === 0 && i === 4 && mutated.has('lantern')) continue;
      lantern(ctx, x, y, 0.82, ['#ffc94d', '#ff6b5e', '#2ec4b6', '#ff9ecb'][i % 4], true);
    }
  }
  rect(ctx, 82, 352, 136, 76, '#4a2a5e');
  rect(ctx, 352, 352, 136, 76, '#2a4a5e');
  roundRect(ctx, 118, 372, 64, 56, 8, '#ffd97a');
  roundRect(ctx, 388, 372, 64, 56, 8, '#ffd97a');
  tent(ctx, 150, 352, 1.25, mutated.has('tent-stripes') ? '#fff6e5' : '#e63946', mutated.has('tent-stripes') ? '#e63946' : '#fff6e5');
  tent(ctx, 420, 352, 1.25, '#2ec4b6', '#fff6e5');
  polygon(ctx, [[420, 238], [420, 214], [446, 226]], mutated.has('tent-flag') ? '#ffc94d' : '#ff4757');
  polygon(ctx, [[150, 238], [150, 214], [176, 226]], '#ffc94d');
  if (mutated.has('banner')) {
    roundRect(ctx, 438, 182, 64, 30, 8, '#ff9ecb');
  } else {
    polygon(ctx, [[438, 182], [502, 182], [486, 212], [454, 212]], '#ff9ecb');
  }
  line(ctx, 438, 182, 502, 182, '#3a2b4f', 4);
  drawStall(ctx, 250, 424, mutated);
  rect(ctx, 396, 424, 150, 14, '#6b4226');
  rect(ctx, 406, 438, 14, 52, '#54331f');
  rect(ctx, 522, 438, 14, 52, '#54331f');
  const bowlCount = mutated.has('bowls') ? 2 : 3;
  for (let i = 0; i < bowlCount; i += 1) {
    ctx.beginPath();
    ctx.arc(424 + i * 42, 402, 19, 0, Math.PI);
    ctx.fillStyle = ['#2ec4b6', '#ffc94d', '#ff6b5e'][i];
    ctx.fill();
    rect(ctx, 405 + i * 42, 398, 38, 6, '#fff6e5');
  }
  roundRect(ctx, 500, 356, 64, 68, 8, '#7b4a8f');
  circle(ctx, 532, 384, 17, '#3a2b4f');
  const steamDir = mutated.has('steam') ? -1 : 1;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(532 + steamDir * i * 13, 344 - i * 17, 10 + i * 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,246,229,0.55)';
    ctx.fill();
  }
  drawCat(ctx, mutated);
  roundRect(ctx, 306, 428, 30, 44, 9, '#2ec4b6');
  roundRect(ctx, 342, 438, 26, 34, 8, '#ffc94d');
  if (mutated.has('jars')) roundRect(ctx, 374, 432, 28, 40, 9, '#ff6b5e');
  rect(ctx, 176, 322, 8, 52, '#54331f');
  roundRect(ctx, 140, 318, 80, 34, 8, '#fff6e5');
  const arrowDir = mutated.has('sign') ? -1 : 1;
  polygon(ctx, [
    [180 + 22 * arrowDir, 335],
    [180 - 6 * arrowDir, 324],
    [180 - 6 * arrowDir, 330],
    [180 - 24 * arrowDir, 335],
    [180 - 6 * arrowDir, 340],
    [180 - 6 * arrowDir, 346],
  ], '#e63946');
}
