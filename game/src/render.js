// Rendering: HUD with the big remaining counter, both panels with paired
// iris markers, hint diamond, particles, overlays and the 12-level strip.
import { HUD, LEVELS, PANEL, PALETTE, STAGE, STRIP } from './config.js';
import { stageXFor } from './differences.js';
import { SCREEN, remainingCount } from './state.js';
import { circle, line, polygon, rect, roundRect } from './shapes.js';
import { drawBlinkLens } from './blink-lens.js';

export function buttonsFor(game) {
  if (game.screen === SCREEN.TITLE) {
    return [{ id: 'play', x: 530, y: 632, w: 220, h: 56, label: '▶ PLAY' }];
  }
  if (game.screen === SCREEN.PLAY) {
    return [
      { id: 'hint', x: 1092, y: 18, w: 164, h: 60, label: 'HINT -8s' },
      { id: 'restart', x: 1012, y: 18, w: 68, h: 60, label: 'R' },
    ];
  }
  if (game.screen === SCREEN.CLEAR) return [{ id: 'next', x: 490, y: 452, w: 300, h: 68, label: 'NEXT LEVEL' }];
  if (game.screen === SCREEN.OVER) return [{ id: 'retry', x: 490, y: 452, w: 300, h: 68, label: 'TRY AGAIN' }];
  if (game.screen === SCREEN.WIN) return [{ id: 'again', x: 490, y: 452, w: 300, h: 68, label: 'PLAY AGAIN' }];
  return [];
}

function text(ctx, value, x, y, size, fill, align = 'left', weight = 800) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.fillStyle = fill;
  ctx.fillText(value, x, y);
}

function drawHud(ctx, game) {
  rect(ctx, 0, 0, STAGE.width, HUD.height, PALETTE.ink);
  text(ctx, 'BLINK', 28, 58, 52, PALETTE.paper);
  text(ctx, 'a blink-lens spot-the-difference', 30, 84, 19, PALETTE.gold, 'left', 600);
  if (!game.deal) return;
  const left = remainingCount(game);
  roundRect(ctx, 536, 12, 224, 72, 16, left <= 2 ? PALETTE.coral : PALETTE.teal);
  text(ctx, `${left} LEFT`, 648, 66, 50, '#ffffff', 'center');
  text(ctx, `LEVEL ${game.levelIndex + 1}/12`, 800, 42, 26, PALETTE.paper);
  text(ctx, game.deal.level.name, 800, 72, 20, PALETTE.gold, 'left', 600);
  text(ctx, `SCORE ${game.score}`, 330, 42, 26, PALETTE.paper);
  for (let i = 0; i < 3; i += 1) {
    drawHeart(ctx, 344 + i * 34, 66, 13, i < game.lives ? PALETTE.danger : '#3a4468');
  }
  if (game.combo >= 2) text(ctx, `COMBO x${game.combo}`, 444, 74, 21, PALETTE.gold);
  const fraction = Math.max(0, game.secondsLeft / game.deal.level.seconds);
  rect(ctx, 0, HUD.height, STAGE.width, 14, '#26304f');
  rect(ctx, 0, HUD.height, STAGE.width * fraction, 14, fraction < 0.25 ? PALETTE.danger : PALETTE.gold);
  text(ctx, `${Math.ceil(game.secondsLeft)}s`, 1264, HUD.height + 12, 19, '#ffffff', 'right');
}

function drawHeart(ctx, x, y, size, fill) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.9);
  ctx.bezierCurveTo(x - size * 1.4, y, x - size * 0.7, y - size * 1.1, x, y - size * 0.35);
  ctx.bezierCurveTo(x + size * 0.7, y - size * 1.1, x + size * 1.4, y, x, y + size * 0.9);
  ctx.fillStyle = fill;
  ctx.fill();
}

function drawMarker(ctx, x, y, radius, pulse) {
  ctx.beginPath();
  ctx.arc(x, y, radius + pulse + 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, radius + pulse, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.marker;
  ctx.lineWidth = 4;
  ctx.stroke();
  circle(ctx, x + radius * 0.72, y - radius * 0.72, 10, PALETTE.marker);
  text(ctx, '✓', x + radius * 0.72, y - radius * 0.72 + 5, 13, '#ffffff', 'center');
}

function drawPanels(ctx, game, leftCanvas, rightCanvas, nowMs, particles) {
  const mirror = game.deal.level.mirror;
  // Blink comparator: holding Space flickers both panels between picture A
  // and picture B in place, so only real differences move.
  const blinkPhase = Math.floor(nowMs / 430) % 2;
  const shown = game.blinkHold
    ? [blinkPhase === 0 ? leftCanvas : rightCanvas, blinkPhase === 0 ? leftCanvas : rightCanvas]
    : [leftCanvas, rightCanvas];
  for (const [panel, canvas, x] of [['left', shown[0], PANEL.leftX], ['right', shown[1], PANEL.rightX]]) {
    ctx.save();
    if (game.shakeUntil && nowMs < game.shakeUntil) {
      ctx.translate(Math.sin(nowMs / 18) * 5, 0);
    }
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    roundRect(ctx, x - 5, PANEL.top - 5, PANEL.width + 10, PANEL.height + 10, 18, PALETTE.paper);
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.roundRect(x, PANEL.top, PANEL.width, PANEL.height, 14);
    ctx.clip();
    if (panel === 'right' && mirror) {
      ctx.translate(x + PANEL.width, PANEL.top);
      ctx.scale(-1, 1);
      ctx.drawImage(canvas, 0, 0);
    } else {
      ctx.drawImage(canvas, x, PANEL.top);
    }
    ctx.restore();
    text(ctx, panel === 'left' ? 'A' : 'B', x + 26, PANEL.top + 38, 30, 'rgba(255,255,255,0.92)', 'center');
    if (panel === 'right' && mirror) {
      roundRect(ctx, x + PANEL.width - 196, PANEL.top + 14, 182, 38, 19, PALETTE.coral);
      text(ctx, 'MIRROR MODE', x + PANEL.width - 105, PANEL.top + 40, 20, '#ffffff', 'center');
    }
  }
  for (const diff of game.deal.differences) {
    if (!game.foundIds.has(diff.id)) continue;
    const age = game.lastFind && game.lastFind.diff.id === diff.id ? game.elapsed - game.lastFind.at : 9;
    const pulse = age < 0.45 ? Math.sin((age / 0.45) * Math.PI) * 9 : 0;
    for (const panel of ['left', 'right']) {
      drawMarker(ctx, stageXFor(panel, diff.x, mirror), PANEL.top + diff.y, Math.min(diff.r, 42), pulse);
    }
  }
  if (game.hintDiffId && game.elapsed < game.hintUntil) {
    const diff = game.deal.differences.find((d) => d.id === game.hintDiffId);
    if (diff) {
      const pulse = 1 + Math.sin(nowMs / 140) * 0.14;
      for (const panel of ['left', 'right']) {
        const x = stageXFor(panel, diff.x, mirror);
        const y = PANEL.top + diff.y;
        const r = 74 * pulse;
        polygon(ctx, [[x, y - r], [x + r, y], [x, y + r], [x - r, y]], 'rgba(255,201,77,0.16)');
        ctx.beginPath();
        ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y);
        ctx.closePath();
        ctx.strokeStyle = PALETTE.gold;
        ctx.lineWidth = 5;
        ctx.setLineDash([12, 9]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      const labelX = stageXFor('left', diff.x, mirror);
      roundRect(ctx, labelX - 42, PANEL.top + diff.y - 118, 84, 32, 16, PALETTE.gold);
      text(ctx, 'HINT', labelX, PANEL.top + diff.y - 95, 20, PALETTE.ink, 'center');
    }
  }
  if (game.lastMistake && game.elapsed - game.lastMistake.at < 0.55) {
    const { x, y } = game.lastMistake;
    line(ctx, x - 20, y - 20, x + 20, y + 20, PALETTE.danger, 8);
    line(ctx, x + 20, y - 20, x - 20, y + 20, PALETTE.danger, 8);
  }
  for (const particle of particles) {
    ctx.globalAlpha = Math.max(0, particle.life);
    circle(ctx, particle.x, particle.y, particle.r, particle.color);
  }
  ctx.globalAlpha = 1;
  if (game.reticle) {
    const { x, y } = game.reticle;
    ctx.beginPath();
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.strokeStyle = PALETTE.paper;
    ctx.lineWidth = 4;
    ctx.stroke();
    line(ctx, x - 36, y, x - 14, y, PALETTE.paper, 4);
    line(ctx, x + 14, y, x + 36, y, PALETTE.paper, 4);
    line(ctx, x, y - 36, x, y - 14, PALETTE.paper, 4);
    line(ctx, x, y + 14, x, y + 36, PALETTE.paper, 4);
  }
}

function drawStrip(ctx, game) {
  rect(ctx, 0, STRIP.top, STAGE.width, STRIP.height + 16, PALETTE.ink);
  text(ctx, 'HOLD SPACE TO BLINK A/B', 28, STRIP.top + 36, 19, PALETTE.gold, 'left', 700);
  LEVELS.forEach((level, i) => {
    const x = 462 + i * 46;
    const done = game.stars[i] > 0;
    const current = game.deal && i === game.levelIndex;
    circle(ctx, x, STRIP.top + 28, current ? 21 : 17, done ? PALETTE.marker : current ? PALETTE.gold : '#3a4468');
    text(ctx, done ? '★' : `${i + 1}`, x, STRIP.top + 35, 17, current || done ? PALETTE.ink : PALETTE.paper, 'center');
  });
  const found = game.deal ? game.foundIds.size : 0;
  const total = game.deal ? game.deal.differences.length : 0;
  text(ctx, `${found}/${total} FOUND · H HINT`, 1252, STRIP.top + 36, 18, PALETTE.gold, 'right', 600);
}

function drawButtons(ctx, game) {
  for (const button of buttonsFor(game)) {
    const isLevel = button.id.startsWith('level-');
    roundRect(ctx, button.x, button.y, button.w, button.h, 16, isLevel ? '#26304f' : PALETTE.gold);
    text(ctx, button.label, button.x + button.w / 2, button.y + button.h / 2 + (isLevel ? 8 : 11), isLevel ? 24 : 30, isLevel ? PALETTE.paper : PALETTE.ink, 'center');
    if (isLevel) {
      const index = Number(button.id.slice(6));
      if (game.stars[index] > 0) text(ctx, '★'.repeat(game.stars[index]), button.x + button.w / 2, button.y + 42, 15, PALETTE.gold, 'center');
    }
  }
}

// Title attract mode: the two pictures fill the frame, one giant Blink Lens
// straddles the seam split A/B over the boat, and only three thin markers
// show. The rest of the differences stay hidden for the viewer to hunt.
const HERO = { y: 16, h: 688, w: 616, leftX: 16, rightX: 648, cropX: 60, cropW: 465 };
function heroPoint(panelX, diff) {
  return {
    x: panelX + ((diff.x - HERO.cropX) / HERO.cropW) * HERO.w,
    y: HERO.y + (diff.y / PANEL.height) * HERO.h,
  };
}
function pill(ctx, label, x, y, align = 'left') {
  ctx.font = '700 22px system-ui, sans-serif';
  const w = ctx.measureText(label).width + 36;
  const px = align === 'right' ? x - w : x;
  roundRect(ctx, px, y, w, 42, 21, 'rgba(16,24,43,0.78)');
  text(ctx, label, px + w / 2, y + 29, 22, PALETTE.paper, 'center', 700);
}
function drawHero(ctx, game, leftCanvas, rightCanvas) {
  rect(ctx, 0, 0, STAGE.width, STAGE.height, '#141233');
  for (const [canvas, x] of [[leftCanvas, HERO.leftX], [rightCanvas, HERO.rightX]]) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, HERO.y, HERO.w, HERO.h, 18);
    ctx.clip();
    ctx.drawImage(canvas, HERO.cropX, 0, HERO.cropW, PANEL.height, x, HERO.y, HERO.w, HERO.h);
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(x, HERO.y, HERO.w, HERO.h, 18);
    ctx.strokeStyle = PALETTE.paper;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  if (game.deal) {
    for (const diff of game.deal.differences) {
      if (!game.foundIds.has(diff.id)) continue;
      for (const panelX of [HERO.leftX, HERO.rightX]) {
        const p = heroPoint(panelX, diff);
        if (p.x < panelX + 30 || p.x > panelX + HERO.w - 30) continue;
        drawMarker(ctx, p.x, p.y, 40, 0);
      }
    }
  }
  // Giant seam lens: left half picture A, right half picture B, zoomed on
  // the boat so its flag lie reads at thumbnail size.
  const cx = 640; const cy = 348; const r = 150;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const srcW = 230; const srcH = 230;
  ctx.drawImage(leftCanvas, 330 - srcW / 2, 345 - srcH / 2, srcW, srcH, cx - r, cy - r, r * 2, r * 2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(cx, cy - r, r, r * 2);
  ctx.clip();
  ctx.drawImage(rightCanvas, 330 - srcW / 2, 345 - srcH / 2, srcW, srcH, cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
  line(ctx, cx, cy - r, cx, cy + r, 'rgba(255,246,229,0.95)', 4);
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 12;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 5;
  ctx.stroke();
  line(ctx, cx + r * 0.72, cy + r * 0.72, cx + r * 1.22, cy + r * 1.22, PALETTE.ink, 22);
  line(ctx, cx + r * 0.72, cy + r * 0.72, cx + r * 1.22, cy + r * 1.22, PALETTE.gold, 12);
  circle(ctx, cx - r + 42, cy - r + 40, 24, PALETTE.teal);
  text(ctx, 'A', cx - r + 42, cy - r + 49, 26, '#ffffff', 'center');
  circle(ctx, cx + r - 42, cy - r + 40, 24, PALETTE.coral);
  text(ctx, 'B', cx + r - 42, cy - r + 49, 26, '#ffffff', 'center');
  text(ctx, 'BLINK', 44, 88, 68, PALETTE.paper);
  text(ctx, 'Spot it. Blink it.', 46, 126, 27, PALETTE.gold, 'left', 700);
  pill(ctx, '90 DIFFERENCES · 12 LEVELS', 1236, 36, 'right');
  pill(ctx, 'HOLD SPACE TO BLINK', 36, 640);
  pill(ctx, 'MIRROR FINALE', 1244, 640, 'right');
  drawButtons(ctx, game);
}

function drawOverlay(ctx, game) {
  if (game.screen === SCREEN.PLAY || game.screen === SCREEN.TITLE) return;
  ctx.fillStyle = 'rgba(16,24,43,0.45)';
  rect(ctx, 0, HUD.height, STAGE.width, STAGE.height - HUD.height, ctx.fillStyle);
  if (game.screen === SCREEN.CLEAR || game.screen === SCREEN.WIN) {
    const clear = game.lastClear || { stars: 3, timeBonus: 0 };
    text(ctx, game.screen === SCREEN.WIN ? 'YOU SAW THROUGH EVERY LIE' : 'LEVEL CLEAR', 640, 262, 58, PALETTE.paper, 'center');
    text(ctx, '★'.repeat(clear.stars) + '☆'.repeat(3 - clear.stars), 640, 348, 76, PALETTE.gold, 'center');
    text(ctx, `Score ${game.score} · time bonus +${clear.timeBonus} · best combo x${Math.max(game.bestCombo, 1)}`, 640, 404, 27, '#ffffff', 'center', 600);
    if (game.screen === SCREEN.WIN) {
      const totalStars = game.stars.reduce((sum, s) => sum + s, 0);
      text(ctx, `CAMPAIGN COMPLETE · ${totalStars}/36 STARS · 90 DIFFERENCES FOUND`, 640, 444, 24, PALETTE.gold, 'center');
    }
  } else if (game.screen === SCREEN.OVER) {
    text(ctx, game.message === 'Time up' ? 'TIME UP' : 'OUT OF HEARTS', 640, 272, 72, PALETTE.paper, 'center');
    text(ctx, `${remainingCount(game)} differences stayed hidden · Score ${game.score}`, 640, 340, 28, '#ffffff', 'center', 600);
    text(ctx, 'The lens remembers. Run it back.', 640, 388, 24, PALETTE.gold, 'center', 600);
  }
  drawButtons(ctx, game);
}

export function renderGame(ctx, game, leftCanvas, rightCanvas, lens, nowMs, particles) {
  if (game.screen === SCREEN.TITLE && game.deal) {
    drawHero(ctx, game, leftCanvas, rightCanvas);
    return;
  }
  rect(ctx, 0, 0, STAGE.width, STAGE.height, '#1b2440');
  if (game.deal) drawPanels(ctx, game, leftCanvas, rightCanvas, nowMs, particles);
  drawHud(ctx, game);
  if (game.deal) drawStrip(ctx, game);
  if (game.screen === SCREEN.PLAY) drawButtons(ctx, game);
  drawBlinkLens(ctx, game, leftCanvas, rightCanvas, lens, nowMs);
  drawOverlay(ctx, game);
}
