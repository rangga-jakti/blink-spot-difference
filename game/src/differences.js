// Difference engine: deals each level a seeded subset of its scene's twelve
// possible mutations, and answers hit tests on either panel, mirror included.
import { LEVELS, PANEL } from './config.js';
import { pickSubset } from './random.js';
import { HARBOR_DIFFERENCES, drawHarbor } from './scene-harbor.js';
import { MARKET_DIFFERENCES, drawMarket } from './scene-market.js';
import { CABIN_DIFFERENCES, drawCabin } from './scene-cabin.js';
import { OASIS_DIFFERENCES, drawOasis } from './scene-oasis.js';

export const SCENES = {
  harbor: { differences: HARBOR_DIFFERENCES, draw: drawHarbor },
  market: { differences: MARKET_DIFFERENCES, draw: drawMarket },
  cabin: { differences: CABIN_DIFFERENCES, draw: drawCabin },
  oasis: { differences: OASIS_DIFFERENCES, draw: drawOasis },
};

export function dealLevel(levelIndex, seed = 20261215) {
  const level = LEVELS[levelIndex];
  const scene = SCENES[level.scene];
  const dealt = pickSubset(scene.differences, level.differences, seed + levelIndex * 7919);
  return { level, scene, differences: dealt, mutatedIds: new Set(dealt.map((d) => d.id)) };
}

// Convert a stage point to scene coordinates. Returns which panel was hit
// ('left' or 'right') plus x,y inside the 596x520 scene, un-mirroring the
// right panel on mirror levels. Null when the point is outside both panels.
export function panelPoint(stageX, stageY, mirror) {
  const y = stageY - PANEL.top;
  if (y < 0 || y > PANEL.height) return null;
  const leftX = stageX - PANEL.leftX;
  if (leftX >= 0 && leftX <= PANEL.width) return { panel: 'left', x: leftX, y };
  const rightX = stageX - PANEL.rightX;
  if (rightX >= 0 && rightX <= PANEL.width) {
    return { panel: 'right', x: mirror ? PANEL.width - rightX : rightX, y };
  }
  return null;
}

export function differenceAt(differences, foundIds, x, y) {
  let best = null;
  let bestDistance = Infinity;
  for (const diff of differences) {
    if (foundIds.has(diff.id)) continue;
    const distance = Math.hypot(diff.x - x, diff.y - y);
    if (distance <= diff.r && distance < bestDistance) {
      best = diff;
      bestDistance = distance;
    }
  }
  return best;
}

// Scene x to stage x on a given panel, for markers and the hint ring.
export function stageXFor(panel, sceneX, mirror) {
  if (panel === 'left') return PANEL.leftX + sceneX;
  return PANEL.rightX + (mirror ? PANEL.width - sceneX : sceneX);
}
