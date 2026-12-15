// Blink Lens: the astronomer's blink comparator as a magnifier. Inside the
// lens the two panels alternate every 430ms, so a real difference flickers
// while everything identical holds still. The lens is split A and B with a
// labelled bezel, so even a still screenshot shows how it works.
import { LENS, PANEL, PALETTE } from './config.js';
import { panelPoint } from './differences.js';
import { circle, line } from './shapes.js';

// leftCanvas and rightCanvas hold the two rendered scenes at panel size.
// lens = { x, y } in stage coordinates, or null when the pointer is away.
export function drawBlinkLens(ctx, game, leftCanvas, rightCanvas, lens, nowMs) {
  if (!lens || game.screen !== 'play') return;
  const point = panelPoint(lens.x, lens.y, game.deal.level.mirror);
  if (!point) return;
  const radius = LENS.radius;
  const phase = Math.floor(nowMs / LENS.blinkMs) % 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(lens.x, lens.y, radius, 0, Math.PI * 2);
  ctx.clip();
  // Base: the scene under the pointer, magnified 1.6x around the point.
  const zoom = 1.6;
  const drawScene = (canvas, alpha) => {
    ctx.globalAlpha = alpha;
    ctx.drawImage(
      canvas,
      point.x - radius / zoom, point.y - radius / zoom,
      (radius * 2) / zoom, (radius * 2) / zoom,
      lens.x - radius, lens.y - radius, radius * 2, radius * 2,
    );
    ctx.globalAlpha = 1;
  };
  drawScene(point.panel === 'left' ? leftCanvas : rightCanvas, 1);
  // Ghost of the other panel on the B half, alternating with the blink phase.
  ctx.save();
  ctx.beginPath();
  ctx.rect(lens.x, lens.y - radius, radius, radius * 2);
  ctx.clip();
  drawScene(point.panel === 'left' ? rightCanvas : leftCanvas, phase === 0 ? 0.92 : 0.25);
  ctx.restore();
  line(ctx, lens.x, lens.y - radius, lens.x, lens.y + radius, 'rgba(255,246,229,0.9)', 3);
  ctx.restore();
  // Bezel, handle, crosshair and A/B tags.
  ctx.beginPath();
  ctx.arc(lens.x, lens.y, radius + 5, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(lens.x, lens.y, radius + 5, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 4;
  ctx.stroke();
  line(ctx, lens.x + radius * 0.72, lens.y + radius * 0.72, lens.x + radius * 1.18, lens.y + radius * 1.18, PALETTE.ink, 17);
  line(ctx, lens.x + radius * 0.72, lens.y + radius * 0.72, lens.x + radius * 1.18, lens.y + radius * 1.18, PALETTE.gold, 9);
  line(ctx, lens.x - 16, lens.y, lens.x + 16, lens.y, 'rgba(255,246,229,0.95)', 3);
  line(ctx, lens.x, lens.y - 16, lens.x, lens.y + 16, 'rgba(255,246,229,0.95)', 3);
  tag(ctx, lens.x - radius + 26, lens.y - radius + 24, 'A', PALETTE.teal);
  tag(ctx, lens.x + radius - 26, lens.y - radius + 24, 'B', PALETTE.coral);
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const label = 'BLINK LENS A-B';
  const width = ctx.measureText(label).width + 22;
  ctx.fillStyle = PALETTE.ink;
  ctx.beginPath();
  ctx.roundRect(lens.x - width / 2, lens.y + radius + 12, width, 28, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText(label, lens.x, lens.y + radius + 32);
}

function tag(ctx, x, y, text, fill) {
  circle(ctx, x, y, 15, fill);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.textBaseline = 'alphabetic';
}

export function lensScenePoint(game, lens) {
  if (!lens) return null;
  return panelPoint(lens.x, lens.y, game.deal.level.mirror);
}

export const LENS_PANEL = PANEL;
