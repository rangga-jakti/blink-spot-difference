// Small vector drawing helpers shared by every scene: flat shapes with a
// soft outline, so both panels read as one illustrated style at thumbnail size.
export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}
export function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}
export function rect(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}
export function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}
export function polygon(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}
export function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}
export function gradient(ctx, height, stops) {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  return grad;
}
export function starField(ctx, seed, count, width, height, color) {
  let state = seed >>> 0 || 7;
  const next = () => {
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
  for (let i = 0; i < count; i += 1) {
    const x = next() * width;
    const y = next() * height;
    const r = 1 + next() * 1.8;
    ctx.globalAlpha = 0.35 + next() * 0.65;
    circle(ctx, x, y, r, color);
  }
  ctx.globalAlpha = 1;
}
export function cloud(ctx, x, y, scale, fill) {
  ellipse(ctx, x, y, 46 * scale, 17 * scale, fill);
  ellipse(ctx, x - 30 * scale, y + 5 * scale, 30 * scale, 13 * scale, fill);
  ellipse(ctx, x + 32 * scale, y + 5 * scale, 32 * scale, 14 * scale, fill);
  ellipse(ctx, x + 2 * scale, y - 11 * scale, 28 * scale, 15 * scale, fill);
}
export function pineTree(ctx, x, y, scale, dark, light) {
  rect(ctx, x - 4 * scale, y - 18 * scale, 8 * scale, 20 * scale, '#5b3a29');
  polygon(ctx, [[x, y - 118 * scale], [x - 34 * scale, y - 58 * scale], [x + 34 * scale, y - 58 * scale]], dark);
  polygon(ctx, [[x, y - 92 * scale], [x - 42 * scale, y - 26 * scale], [x + 42 * scale, y - 26 * scale]], light);
  polygon(ctx, [[x, y - 62 * scale], [x - 48 * scale, y], [x + 48 * scale, y]], dark);
}
export function lantern(ctx, x, y, scale, body, glow) {
  if (glow) {
    const grad = ctx.createRadialGradient(x, y, 2, x, y, 30 * scale);
    grad.addColorStop(0, 'rgba(255,201,77,0.55)');
    grad.addColorStop(1, 'rgba(255,201,77,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, 30 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ellipse(ctx, x, y, 13 * scale, 16 * scale, body);
  rect(ctx, x - 7 * scale, y - 19 * scale, 14 * scale, 5 * scale, '#3a2b4f');
  rect(ctx, x - 7 * scale, y + 14 * scale, 14 * scale, 5 * scale, '#3a2b4f');
  line(ctx, x, y - 14 * scale, x, y + 14 * scale, 'rgba(58,43,79,0.45)', 2 * scale);
}
export function boat(ctx, x, y, scale, hull, sail, flip) {
  const dir = flip ? -1 : 1;
  polygon(ctx, [[x - 52 * scale, y], [x + 52 * scale, y], [x + 36 * scale, y + 24 * scale], [x - 36 * scale, y + 24 * scale]], hull);
  rect(ctx, x - 54 * scale, y - 6 * scale, 108 * scale, 8 * scale, '#3a2b4f');
  line(ctx, x, y - 6 * scale, x, y - 86 * scale, '#3a2b4f', 5 * scale);
  polygon(ctx, [[x + 4 * dir * scale, y - 84 * scale], [x + 4 * dir * scale, y - 14 * scale], [x + 46 * dir * scale, y - 14 * scale]], sail);
  polygon(ctx, [[x - 4 * dir * scale, y - 74 * scale], [x - 4 * dir * scale, y - 14 * scale], [x - 34 * dir * scale, y - 14 * scale]], '#fff6e5');
}
export function palmTree(ctx, x, y, scale, lean, leaf, skipFrond = -1) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 14 * lean * scale, y - 70 * scale, x + 34 * lean * scale, y - 118 * scale);
  ctx.strokeStyle = '#8a5a3b';
  ctx.lineWidth = 11 * scale;
  ctx.lineCap = 'round';
  ctx.stroke();
  const topX = x + 34 * lean * scale;
  const topY = y - 118 * scale;
  [-2.7, -2.1, -1.5, -0.9, -0.3].forEach((angle, index) => {
    if (index === skipFrond) return;
    const endX = topX + Math.cos(angle) * 58 * scale;
    const endY = topY + Math.sin(angle) * 34 * scale + 20 * scale;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(topX + Math.cos(angle) * 34 * scale, topY + Math.sin(angle) * 30 * scale - 12 * scale, endX, endY);
    ctx.strokeStyle = leaf;
    ctx.lineWidth = 7 * scale;
    ctx.stroke();
  });
  circle(ctx, topX - 7 * scale, topY + 7 * scale, 7 * scale, '#6b4226');
  circle(ctx, topX + 8 * scale, topY + 8 * scale, 7 * scale, '#6b4226');
}
export function tent(ctx, x, y, scale, stripeA, stripeB) {
  polygon(ctx, [[x, y - 74 * scale], [x - 62 * scale, y], [x + 62 * scale, y]], stripeA);
  for (const offset of [-38, -13, 13, 38]) {
    polygon(ctx, [
      [x + offset * 0.28 * scale, y - 74 * scale + Math.abs(offset) * 0.55 * scale],
      [x + (offset - 9) * scale, y],
      [x + (offset + 9) * scale, y],
    ], stripeB);
  }
  rect(ctx, x - 62 * scale, y, 124 * scale, 8 * scale, '#3a2b4f');
  line(ctx, x, y - 74 * scale, x, y - 92 * scale, '#3a2b4f', 4 * scale);
}
