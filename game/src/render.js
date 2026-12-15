// Rendering: HUD with the big remaining counter, both panels with paired
// iris markers, hint diamond, particles, overlays and the 12-level strip.
import { HUD, LEVELS, PANEL, PALETTE, STAGE, STRIP } from './config.js';
import { stageXFor } from './differences.js';
import { SCREEN, remainingCount } from './state.js';
import { circle, line, polygon, rect, roundRect } from './shapes.js';
import { drawBlinkLens } from './blink-lens.js';

export function buttonsFor(game) {
  if (game.screen === SCREEN.TITLE) {
    const buttons = [{ id: 'play', x: 490, y: 470, w: 300, h: 68, label: 'PLAY' }];
    LEVELS.forEach((level, i) => {
      buttons.push({
        id: `level-${i}`,
        x: 316 + (i % 6) * 112,
        y: 560 + Math.floor(i / 6) * 62,
        w: 100, h: 50,
        label: `${i + 1}`,
      });
    });
    return buttons;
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
  text(ctx, '90 differences · 12 levels · 4 worlds', 30, 84, 19, PALETTE.gold, 'left', 600);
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
  ctx.arc(x, y, radius + pulse, 0, Math.PI * 2);
  ctx.strokeStyle = PALETTE.marker;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, radius + pulse + 7, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 3;
  ctx.stroke();
  circle(ctx, x + radius * 0.72, y - radius * 0.72, 13, PALETTE.marker);
  text(ctx, '✓', x + radius * 0.72, y - radius * 0.72 + 7, 17, '#ffffff', 'center');
}

function drawPanels(ctx, game, leftCanvas, rightCanvas, nowMs, particles) {
  const mirror = game.deal.level.mirror;
  for (const [panel, canvas, x] of [['left', leftCanvas, PANEL.leftX], ['right', rightCanvas, PANEL.rightX]]) {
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
  text(ctx, '90 DIFFERENCES · MIRROR FINALE', 28, STRIP.top + 36, 19, '#cfd8ff', 'left', 600);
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

function drawOverlay(ctx, game) {
  if (game.screen === SCREEN.PLAY) return;
  ctx.fillStyle = 'rgba(16,24,43,0.45)';
  rect(ctx, 0, HUD.height, STAGE.width, STAGE.height - HUD.height, ctx.fillStyle);
  if (game.screen === SCREEN.TITLE) {
    text(ctx, 'BLINK', 640, 252, 128, PALETTE.paper, 'center');
    text(ctx, 'a blink-lens spot-the-difference', 640, 306, 34, PALETTE.gold, 'center', 600);
    text(ctx, 'Two pictures. One is lying. Sweep the Blink Lens: real differences flicker.', 640, 362, 25, '#ffffff', 'center', 600);
    text(ctx, '90 differences · 12 levels · 4 worlds · mirror finale', 640, 402, 23, '#cfd8ff', 'center', 600);
    text(ctx, 'or pick a level', 640, 548, 20, '#cfd8ff', 'center', 600);
  } else if (game.screen === SCREEN.CLEAR || game.screen === SCREEN.WIN) {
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
  rect(ctx, 0, 0, STAGE.width, STAGE.height, '#1b2440');
  if (game.deal) drawPanels(ctx, game, leftCanvas, rightCanvas, nowMs, particles);
  drawHud(ctx, game);
  if (game.deal) drawStrip(ctx, game);
  if (game.screen === SCREEN.PLAY) drawButtons(ctx, game);
  drawBlinkLens(ctx, game, leftCanvas, rightCanvas, lens, nowMs);
  drawOverlay(ctx, game);
}
