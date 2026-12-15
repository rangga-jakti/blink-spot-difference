// Pine Cabin scene: snowy cabin, layered pines, a deer and an owl.
import { circle, cloud, ellipse, gradient, lantern, line, pineTree, polygon, rect, roundRect, starField } from './shapes.js';

export const CABIN_DIFFERENCES = [
  { id: 'deer', x: 462, y: 372, r: 46, label: 'Deer turned its head' },
  { id: 'smoke', x: 336, y: 128, r: 40, label: 'Chimney smoke is missing' },
  { id: 'attic', x: 238, y: 252, r: 38, label: 'Attic window lost its cross' },
  { id: 'pine', x: 84, y: 262, r: 46, label: 'A pine tree is missing' },
  { id: 'wreath', x: 238, y: 372, r: 38, label: 'Door wreath changed colour' },
  { id: 'owl', x: 540, y: 286, r: 38, label: 'Owl turned around' },
  { id: 'logs', x: 376, y: 428, r: 42, label: 'One log is missing' },
  { id: 'fence', x: 120, y: 446, r: 40, label: 'A fence post is missing' },
  { id: 'scarf', x: 70, y: 420, r: 40, label: 'Snowman scarf changed colour' },
  { id: 'curtain', x: 160, y: 340, r: 38, label: 'Window curtain closed' },
  { id: 'lantern-post', x: 510, y: 430, r: 38, label: 'Path lantern went dark' },
  { id: 'moon', x: 512, y: 70, r: 36, label: 'Moon changed phase' },
];

function drawCabinHouse(ctx, mutated) {
  rect(ctx, 318, 168, 34, 74, '#7d4f27');
  rect(ctx, 312, 158, 46, 14, '#5b3a29');
  if (!mutated.has('smoke')) {
    for (let i = 0; i < 4; i += 1) {
      circle(ctx, 336 + i * 15, 138 - i * 24, 13 + i * 5, 'rgba(255,255,255,0.82)');
    }
  }
  polygon(ctx, [[108, 292], [238, 196], [368, 292]], '#5b3a29');
  polygon(ctx, [[108, 292], [238, 196], [368, 292], [348, 292], [238, 214], [128, 292]], '#ffffff');
  rect(ctx, 138, 292, 200, 148, '#8a5a3b');
  for (let i = 0; i < 5; i += 1) line(ctx, 138, 318 + i * 27, 338, 318 + i * 27, 'rgba(91,58,41,0.65)', 4);
  polygon(ctx, [[238, 228], [264, 262], [212, 262]], '#ffd97a');
  if (!mutated.has('attic')) {
    line(ctx, 238, 230, 238, 262, '#5b3a29', 4);
    line(ctx, 220, 252, 256, 252, '#5b3a29', 4);
  }
  roundRect(ctx, 130, 316, 60, 52, 6, '#ffd97a');
  if (mutated.has('curtain')) rect(ctx, 130, 316, 60, 52, '#7b61c9');
  else {
    polygon(ctx, [[130, 316], [158, 316], [142, 368], [130, 368]], '#e63946');
    polygon(ctx, [[190, 316], [162, 316], [178, 368], [190, 368]], '#e63946');
  }
  line(ctx, 160, 316, 160, 368, '#5b3a29', 4);
  roundRect(ctx, 286, 316, 44, 44, 6, '#ffd97a');
  line(ctx, 308, 316, 308, 360, '#5b3a29', 4);
  roundRect(ctx, 212, 340, 52, 100, 8, '#5b3a29');
  circle(ctx, 254, 392, 5, '#ffc94d');
  ctx.beginPath();
  ctx.arc(238, 372, 17, 0, Math.PI * 2);
  ctx.strokeStyle = mutated.has('wreath') ? '#ffc94d' : '#2e8b57';
  ctx.lineWidth = 9;
  ctx.stroke();
  circle(ctx, 238, 355, 6, '#e63946');
  circle(ctx, 223, 382, 5, '#e63946');
  circle(ctx, 253, 382, 5, '#e63946');
}

function drawDeer(ctx, mutated) {
  const dir = mutated.has('deer') ? -1 : 1;
  ellipse(ctx, 462, 452, 62, 10, 'rgba(70,90,140,0.35)');
  ellipse(ctx, 462, 398, 54, 30, '#a9713f');
  for (const x of [428, 446, 482, 500]) rect(ctx, x, 416, 10, 38, '#8a5a3b');
  polygon(ctx, [[500, 386], [530, 344], [546, 356], [516, 402]], '#a9713f');
  ellipse(ctx, 462 + 78 * dir, 348, 24, 15, '#c08447');
  circle(ctx, 462 + 96 * dir, 352, 6, '#3a2b4f');
  circle(ctx, 462 + 74 * dir, 342, 4.5, '#241a2e');
  for (const side of [-1, 1]) {
    const baseX = 462 + (70 + side * 7) * dir;
    line(ctx, baseX, 336, baseX - 8 * dir, 306, '#6b4226', 5);
    line(ctx, baseX - 4 * dir, 322, baseX - 20 * dir, 312, '#6b4226', 4);
    line(ctx, baseX - 7 * dir, 310, baseX - 22 * dir, 302, '#6b4226', 4);
  }
  circle(ctx, 414, 388, 11, '#fff6e5');
  circle(ctx, 448, 388, 6, 'rgba(255,246,229,0.75)');
  circle(ctx, 478, 402, 6, 'rgba(255,246,229,0.75)');
}

export function drawCabin(ctx, mutated) {
  rect(ctx, 0, 0, 596, 520, gradient(ctx, 520, [[0, '#1d2a5e'], [0.5, '#4a6fa5'], [0.78, '#cfe8ff']]));
  starField(ctx, 4242, 44, 596, 180, '#ffffff');
  circle(ctx, 512, 70, 30, '#fff6e5');
  if (mutated.has('moon')) circle(ctx, 498, 60, 25, '#2c3f7d');
  cloud(ctx, 140, 84, 0.85, 'rgba(255,255,255,0.75)');
  cloud(ctx, 360, 58, 0.65, 'rgba(255,255,255,0.55)');
  polygon(ctx, [[-20, 340], [120, 190], [260, 340]], '#6f8fc4');
  polygon(ctx, [[96, 222], [120, 190], [146, 222], [132, 214], [120, 226], [108, 214]], '#ffffff');
  polygon(ctx, [[300, 340], [470, 170], [620, 340]], '#5d7fb5');
  polygon(ctx, [[440, 204], [470, 170], [502, 204], [486, 194], [470, 208], [454, 194]], '#ffffff');
  rect(ctx, 0, 420, 596, 100, '#eef6ff');
  ellipse(ctx, 298, 442, 340, 42, '#ffffff');
  pineTree(ctx, 84, 386, 1.25, '#1e5c46', '#2e8b6a');
  if (!mutated.has('pine')) pineTree(ctx, 84, 300, 0.95, '#256b52', '#35a07c');
  pineTree(ctx, 410, 372, 1.05, '#1e5c46', '#2e8b6a');
  pineTree(ctx, 556, 396, 1.3, '#174a38', '#256b52');
  pineTree(ctx, 30, 448, 1.45, '#174a38', '#2e8b6a');
  drawCabinHouse(ctx, mutated);
  drawDeer(ctx, mutated);
  rect(ctx, 532, 306, 12, 92, '#6b4226');
  const owlDir = mutated.has('owl') ? -1 : 1;
  ellipse(ctx, 538, 282, 21, 26, '#8a5a3b');
  ellipse(ctx, 538, 292, 13, 16, '#e8dcc3');
  circle(ctx, 538 - 8 * owlDir, 272, 7, '#ffffff');
  circle(ctx, 538 + 8 * owlDir, 272, 7, '#ffffff');
  circle(ctx, 538 - 8 * owlDir, 272, 3.4, '#241a2e');
  circle(ctx, 538 + 8 * owlDir, 272, 3.4, '#241a2e');
  polygon(ctx, [[532, 280], [544, 280], [538, 288]], '#ffc94d');
  for (let i = 0; i < 6; i += 1) {
    if (i === 2 && mutated.has('fence')) continue;
    rect(ctx, 78 + i * 34, 428, 11, 44, '#8a5a3b');
    polygon(ctx, [[78 + i * 34, 428], [83 + i * 34, 416], [89 + i * 34, 428]], '#8a5a3b');
  }
  line(ctx, 72, 442, 286, 442, '#6b4226', 7);
  circle(ctx, 70, 452, 27, '#ffffff');
  circle(ctx, 70, 414, 19, '#ffffff');
  circle(ctx, 63, 410, 3, '#241a2e');
  circle(ctx, 77, 410, 3, '#241a2e');
  polygon(ctx, [[70, 414], [88, 418], [70, 421]], '#ff8c42');
  rect(ctx, 50, 426, 40, 11, mutated.has('scarf') ? '#2ec4b6' : '#e63946');
  rect(ctx, 78, 436, 12, 26, mutated.has('scarf') ? '#2ec4b6' : '#e63946');
  const logRows = mutated.has('logs') ? [3, 2] : [3, 3];
  logRows.forEach((count, row) => {
    for (let i = 0; i < count; i += 1) {
      const x = 352 + i * 34;
      const y = 448 - row * 26;
      circle(ctx, x, y, 15, '#c08447');
      circle(ctx, x, y, 8, '#e8c39a');
      circle(ctx, x, y, 3, '#8a5a3b');
    }
  });
  line(ctx, 510, 478, 510, 398, '#3a2b4f', 7);
  lantern(ctx, 510, 430, 1.0, mutated.has('lantern-post') ? '#574b73' : '#ffc94d', !mutated.has('lantern-post'));
  for (let i = 0; i < 9; i += 1) ellipse(ctx, 250 + i * 22, 486 + (i % 2) * 12, 9, 4, 'rgba(120,150,200,0.5)');
}
