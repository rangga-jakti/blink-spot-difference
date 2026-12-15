// Desert Oasis scene: dunes, a pond, palms, a camel and a camp tent.
import { circle, cloud, ellipse, gradient, line, palmTree, polygon, rect, roundRect, starField, tent } from './shapes.js';

export const OASIS_DIFFERENCES = [
  { id: 'saddle', x: 452, y: 356, r: 44, label: 'Camel saddle changed colour' },
  { id: 'frond', x: 104, y: 252, r: 48, label: 'A palm frond is missing' },
  { id: 'jars', x: 266, y: 462, r: 42, label: 'One jar is missing' },
  { id: 'bird', x: 420, y: 96, r: 36, label: 'A bird is missing' },
  { id: 'sun-cloud', x: 298, y: 138, r: 48, label: 'Cloud crossed the sun' },
  { id: 'ripples', x: 298, y: 446, r: 44, label: 'Pond ripple ring is missing' },
  { id: 'tent-flag', x: 108, y: 277, r: 38, label: 'Tent flag changed colour' },
  { id: 'rock', x: 528, y: 458, r: 40, label: 'A rock moved' },
  { id: 'grass', x: 196, y: 404, r: 38, label: 'Grass tuft is missing' },
  { id: 'camel-head', x: 552, y: 318, r: 40, label: 'Camel raised its head' },
  { id: 'reflection', x: 146, y: 452, r: 42, label: 'Palm reflection is missing' },
  { id: 'star', x: 70, y: 64, r: 34, label: 'Bright star appeared' },
];

function drawCamel(ctx, mutated) {
  ellipse(ctx, 462, 452, 76, 11, 'rgba(146,90,40,0.4)');
  for (const x of [414, 434, 492, 512]) {
    rect(ctx, x, 392, 13, 58, '#c98d4e');
    rect(ctx, x - 3, 444, 19, 9, '#a9713f');
  }
  ellipse(ctx, 462, 374, 66, 34, '#dda15e');
  ellipse(ctx, 438, 344, 27, 24, '#dda15e');
  ellipse(ctx, 486, 344, 27, 24, '#dda15e');
  roundRect(ctx, 428, 338, 68, 38, 10, mutated.has('saddle') ? '#2ec4b6' : '#e63946');
  rect(ctx, 428, 362, 68, 9, '#ffc94d');
  const headY = mutated.has('camel-head') ? 286 : 316;
  polygon(ctx, [[514, 368], [540, headY + 18], [558, headY + 30], [528, 388]], '#dda15e');
  ellipse(ctx, 552, headY + 16, 24, 14, '#e8b877');
  circle(ctx, 546, headY + 10, 4, '#241a2e');
  ellipse(ctx, 570, headY + 20, 8, 6, '#c98d4e');
  polygon(ctx, [[536, headY + 2], [530, headY - 14], [544, headY - 6]], '#c98d4e');
  line(ctx, 400, 368, 384, 414, '#a9713f', 7);
  circle(ctx, 383, 420, 8, '#6b4226');
}

export function drawOasis(ctx, mutated) {
  rect(ctx, 0, 0, 596, 520, gradient(ctx, 520, [[0, '#2b2a5e'], [0.38, '#b84a6e'], [0.66, '#ff9e5e'], [0.8, '#ffd29d']]));
  starField(ctx, 999, 34, 596, 130, '#fff6e5');
  if (mutated.has('star')) {
    polygon(ctx, [[70, 46], [76, 60], [90, 62], [79, 70], [83, 84], [70, 76], [57, 84], [61, 70], [50, 62], [64, 60]], '#ffe9a8');
  }
  circle(ctx, 298, 150, 58, '#fff3cf');
  circle(ctx, 298, 150, 46, '#ffd97a');
  if (mutated.has('sun-cloud')) cloud(ctx, 298, 138, 1.05, 'rgba(91,58,110,0.88)');
  else cloud(ctx, 120, 110, 0.75, 'rgba(255,214,190,0.7)');
  cloud(ctx, 470, 150, 0.65, 'rgba(255,190,180,0.55)');
  for (const [x, y] of [[360, 84], [420, 96], [472, 78]]) {
    if (x === 420 && mutated.has('bird')) continue;
    ctx.beginPath();
    ctx.arc(x - 12, y, 12, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(x + 12, y, 12, Math.PI * 1.15, Math.PI * 1.85);
    ctx.strokeStyle = '#3a2b4f';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  polygon(ctx, [[0, 360], [180, 268], [380, 360], [596, 292], [596, 520], [0, 520]], '#e8a75c');
  polygon(ctx, [[0, 420], [220, 336], [470, 420], [596, 372], [596, 520], [0, 520]], '#f2bc72');
  polygon(ctx, [[0, 520], [0, 462], [260, 402], [596, 470], [596, 520]], '#ffd29d');
  ellipse(ctx, 298, 452, 168, 46, '#2ec4b6');
  ellipse(ctx, 298, 446, 148, 38, '#48d8c8');
  ellipse(ctx, 250, 438, 62, 16, 'rgba(255,243,207,0.65)');
  const rings = mutated.has('ripples') ? 1 : 3;
  for (let i = 0; i < rings; i += 1) {
    ctx.beginPath();
    ctx.ellipse(298, 452, 34 + i * 30, 10 + i * 8, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  if (!mutated.has('reflection')) {
    ctx.globalAlpha = 0.4;
    line(ctx, 150, 424, 142, 478, '#1e7a5c', 12);
    for (const dx of [-38, -14, 12, 36]) line(ctx, 146, 432, 146 + dx, 462, '#1e7a5c', 6);
    ctx.globalAlpha = 1;
  }
  palmTree(ctx, 118, 428, 1.35, 1, '#35a07c', mutated.has('frond') ? 0 : -1);
  palmTree(ctx, 506, 404, 1.05, -1, '#2e8b6a');
  palmTree(ctx, 66, 386, 0.85, 1, '#256b52');
  tent(ctx, 96, 386, 0.95, '#fff6e5', '#e63946');
  polygon(ctx, [[96, 292], [96, 262], [124, 277]], mutated.has('tent-flag') ? '#2ec4b6' : '#ffc94d');
  drawCamel(ctx, mutated);
  const jarCount = mutated.has('jars') ? 2 : 3;
  for (let i = 0; i < jarCount; i += 1) {
    const x = 224 + i * 42;
    ellipse(ctx, x, 462, 17, 22, ['#b84a6e', '#7b61c9', '#2a9d8f'][i]);
    rect(ctx, x - 8, 434, 16, 10, '#6b4226');
  }
  if (!mutated.has('grass')) {
    for (const dx of [-16, -6, 4, 14]) {
      ctx.beginPath();
      ctx.moveTo(196 + dx, 424);
      ctx.quadraticCurveTo(196 + dx * 1.6, 398, 196 + dx * 2.1, 386);
      ctx.strokeStyle = '#2e8b6a';
      ctx.lineWidth = 6;
      ctx.stroke();
    }
  }
  for (const dx of [-12, 0, 12]) {
    ctx.beginPath();
    ctx.moveTo(392 + dx, 428);
    ctx.quadraticCurveTo(392 + dx * 1.7, 404, 392 + dx * 2.2, 394);
    ctx.strokeStyle = '#35a07c';
    ctx.lineWidth = 6;
    ctx.stroke();
  }
  const rockX = mutated.has('rock') ? 492 : 528;
  polygon(ctx, [[rockX - 30, 478], [rockX - 12, 448], [rockX + 18, 444], [rockX + 32, 478]], '#9c7a5c');
  polygon(ctx, [[rockX - 12, 448], [rockX + 18, 444], [rockX + 8, 462], [rockX - 16, 464]], '#b8936d');
  ellipse(ctx, 70, 486, 34, 10, 'rgba(146,90,40,0.35)');
  circle(ctx, 58, 472, 13, '#c98d4e');
  circle(ctx, 84, 476, 10, '#dda15e');
}
