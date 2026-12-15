// Harbor Dusk scene. drawHarbor paints the left picture when `mutated` is an
// empty set and the right picture when it holds the active difference ids.
import { boat, circle, cloud, ellipse, gradient, lantern, line, polygon, rect, roundRect, starField } from './shapes.js';

export const HARBOR_DIFFERENCES = [
  { id: 'flag', x: 330, y: 307, r: 34, label: 'Boat flag changed colour' },
  { id: 'gull', x: 452, y: 92, r: 34, label: 'A gull is missing' },
  { id: 'lamp-room', x: 104, y: 128, r: 36, label: 'Lighthouse lamp went dark' },
  { id: 'beam', x: 250, y: 104, r: 44, label: 'Light beam swung away' },
  { id: 'dock-lantern', x: 540, y: 356, r: 36, label: 'Dock lantern changed colour' },
  { id: 'crates', x: 495, y: 382, r: 42, label: 'One crate is missing' },
  { id: 'sail-stripe', x: 140, y: 392, r: 42, label: 'Sail stripe changed colour' },
  { id: 'buoy', x: 392, y: 452, r: 36, label: 'Buoy changed colour' },
  { id: 'moon-star', x: 528, y: 64, r: 32, label: 'Bright star beside the moon' },
  { id: 'barrel', x: 64, y: 452, r: 38, label: 'An extra barrel appeared' },
  { id: 'rope', x: 430, y: 408, r: 40, label: 'Mooring rope moved post' },
  { id: 'window-row', x: 104, y: 238, r: 36, label: 'Lighthouse window went dark' },
];

function drawLighthouse(ctx, mutated) {
  polygon(ctx, [[30, 400], [178, 400], [150, 338], [58, 338]], '#4a3a63');
  polygon(ctx, [[58, 338], [150, 338], [138, 150], [72, 150]], '#fff6e5');
  polygon(ctx, [[66, 286], [144, 286], [140, 238], [70, 238]], '#ff6b5e');
  polygon(ctx, [[72, 196], [138, 196], [136, 162], [74, 162]], '#ff6b5e');
  rect(ctx, 62, 138, 86, 14, '#3a2b4f');
  rect(ctx, 78, 104, 54, 36, mutated.has('lamp-room') ? '#574b73' : '#ffc94d');
  line(ctx, 96, 104, 96, 140, '#3a2b4f', 4);
  line(ctx, 114, 104, 114, 140, '#3a2b4f', 4);
  polygon(ctx, [[70, 104], [140, 104], [105, 72]], '#3a2b4f');
  circle(ctx, 105, 66, 7, '#ffc94d');
  roundRect(ctx, 94, 214, 22, 30, 9, '#3a2b4f');
  roundRect(ctx, 94, 262, 22, 30, 9, mutated.has('window-row') ? '#574b73' : '#ffd97a');
  roundRect(ctx, 92, 306, 26, 34, 10, '#3a2b4f');
  const beamY = mutated.has('beam') ? 44 : 118;
  ctx.globalAlpha = 0.17;
  polygon(ctx, [[132, 122], [430, beamY], [430, beamY + 74]], '#ffe9a8');
  ctx.globalAlpha = 1;
}

function drawSea(ctx, mutated) {
  rect(ctx, 0, 398, 596, 122, gradient(ctx, 520, [[0.76, '#2a4d8f'], [1, '#173a6e']]));
  for (let i = 0; i < 26; i += 1) {
    const x = (i * 67) % 580;
    const y = 414 + ((i * 29) % 92);
    line(ctx, x, y, x + 26 + (i % 3) * 10, y, 'rgba(168,216,255,0.5)', 3);
  }
  ctx.globalAlpha = 0.35;
  polygon(ctx, [[84, 402], [126, 402], [116, 486], [94, 486]], '#ffc94d');
  ctx.globalAlpha = 1;
  ellipse(ctx, 392, 462, 30, 9, 'rgba(255,255,255,0.35)');
  polygon(ctx, [[372, 462], [412, 462], [402, 436], [382, 436]], mutated.has('buoy') ? '#2ec4b6' : '#ff6b5e');
  rect(ctx, 378, 446, 28, 7, '#fff6e5');
  circle(ctx, 392, 432, 6, '#ffc94d');
}

export function drawHarbor(ctx, mutated) {
  rect(ctx, 0, 0, 596, 520, gradient(ctx, 520, [[0, '#2b2a5e'], [0.42, '#7b4a8f'], [0.72, '#ff8c69'], [0.78, '#ffb37a']]));
  starField(ctx, 1234, 46, 596, 190, '#fff6e5');
  circle(ctx, 528, 64, 27, '#fff3cf');
  circle(ctx, 516, 56, 23, '#3d3370');
  if (!mutated.has('moon-star')) {
    polygon(ctx, [[470, 48], [475, 60], [487, 62], [477, 69], [480, 81], [470, 74], [460, 81], [463, 69], [453, 62], [465, 60]], '#ffe9a8');
  }
  cloud(ctx, 250, 84, 0.9, 'rgba(255,214,190,0.75)');
  cloud(ctx, 420, 140, 0.7, 'rgba(255,190,180,0.6)');
  cloud(ctx, 120, 52, 0.65, 'rgba(230,205,255,0.55)');
  polygon(ctx, [[0, 398], [120, 318], [250, 398]], '#4a3a63');
  polygon(ctx, [[190, 398], [360, 300], [520, 398]], '#5b4678');
  polygon(ctx, [[430, 398], [596, 322], [596, 398]], '#4a3a63');
  for (const [x, y] of [[330, 120], [392, 96], [452, 92]]) {
    if (x === 452 && mutated.has('gull')) continue;
    ctx.beginPath();
    ctx.arc(x - 13, y, 13, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(x + 13, y, 13, Math.PI * 1.15, Math.PI * 1.85);
    ctx.strokeStyle = '#fff6e5';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  drawSea(ctx, mutated);
  drawLighthouse(ctx, mutated);
  boat(ctx, 318, 382, 1.05, '#8a4b3b', '#fff6e5', false);
  polygon(ctx, [[318, 296], [318, 318], [348, 307]], mutated.has('flag') ? '#2ec4b6' : '#ff4757');
  line(ctx, 318, 296, 318, 330, '#3a2b4f', 4);
  boat(ctx, 150, 438, 0.82, '#3f6d8e', mutated.has('sail-stripe') ? '#7b61c9' : '#ff8c69', true);
  rect(ctx, 404, 404, 192, 16, '#6b4226');
  for (const x of [424, 484, 544, 584]) rect(ctx, x, 404, 12, 62, '#54331f');
  line(ctx, 430, 420, 372, 398, '#e8dcc3', 4);
  if (mutated.has('rope')) line(ctx, 490, 420, 404, 396, '#e8dcc3', 4);
  else line(ctx, 430, 420, 404, 396, '#e8dcc3', 4);
  lantern(ctx, 540, 356, 1.15, mutated.has('dock-lantern') ? '#2ec4b6' : '#ffc94d', true);
  line(ctx, 540, 404, 540, 338, '#3a2b4f', 6);
  lantern(ctx, 448, 368, 0.9, '#ff8c69', true);
  line(ctx, 448, 404, 448, 352, '#3a2b4f', 5);
  roundRect(ctx, 452, 360, 44, 44, 5, '#a9713f');
  line(ctx, 452, 382, 496, 382, '#7d4f27', 5);
  if (!mutated.has('crates')) {
    roundRect(ctx, 500, 368, 38, 36, 5, '#c08447');
    line(ctx, 500, 386, 538, 386, '#7d4f27', 5);
  }
  ellipse(ctx, 64, 486, 26, 8, 'rgba(0,0,0,0.25)');
  roundRect(ctx, 42, 436, 44, 52, 12, '#8a5a3b');
  line(ctx, 42, 452, 86, 452, '#5b3a29', 6);
  line(ctx, 42, 472, 86, 472, '#5b3a29', 6);
  if (mutated.has('barrel')) {
    roundRect(ctx, 96, 444, 40, 44, 11, '#a9713f');
    line(ctx, 96, 460, 136, 460, '#7d4f27', 6);
  }
  for (let i = 0; i < 7; i += 1) {
    const x = 210 + i * 34;
    const y = 196 + Math.sin(i * 1.1) * 12;
    line(ctx, x - 17, y - 16, x + 17, y - 16, 'rgba(58,43,79,0.8)', 3);
    lantern(ctx, x, y, 0.55, ['#ffc94d', '#ff6b5e', '#2ec4b6'][i % 3], true);
  }
}
