// BLINK layout and tuning: one 1280x720 stage, a HUD band on top, two scene
// panels side by side, and a level strip along the bottom.
export const STAGE = { width: 1280, height: 720 };
export const HUD = { height: 96 };
export const PANEL = { width: 596, height: 520, top: 112, leftX: 24, rightX: 660 };
export const STRIP = { top: 648, height: 56 };
export const LENS = { radius: 76, blinkMs: 430 };
export const RULES = {
  lives: 3,
  hintCostSeconds: 8,
  hintCooldownSeconds: 12,
  wrongCostSeconds: 5,
  findPoints: 100,
  comboBonus: 25,
  timeBonusPerSecond: 4,
};
// Twelve levels across four scenes. Differences grow 5 to 10, the clock
// shrinks, and the last three levels mirror the right panel.
export const LEVELS = [
  { scene: 'harbor', name: 'Harbor Dusk', differences: 5, seconds: 150, mirror: false },
  { scene: 'market', name: 'Night Market', differences: 5, seconds: 145, mirror: false },
  { scene: 'cabin', name: 'Pine Cabin', differences: 6, seconds: 145, mirror: false },
  { scene: 'oasis', name: 'Desert Oasis', differences: 6, seconds: 140, mirror: false },
  { scene: 'harbor', name: 'Harbor Storm', differences: 7, seconds: 135, mirror: false },
  { scene: 'market', name: 'Lantern Fair', differences: 7, seconds: 130, mirror: false },
  { scene: 'cabin', name: 'First Snow', differences: 8, seconds: 130, mirror: false },
  { scene: 'oasis', name: 'Moon Dunes', differences: 8, seconds: 125, mirror: false },
  { scene: 'harbor', name: 'Last Ferry', differences: 9, seconds: 120, mirror: false },
  { scene: 'market', name: 'Mirror Bazaar', differences: 9, seconds: 120, mirror: true },
  { scene: 'cabin', name: 'Mirror Pines', differences: 10, seconds: 115, mirror: true },
  { scene: 'oasis', name: 'Mirror Mirage', differences: 10, seconds: 110, mirror: true },
];
export const PALETTE = {
  ink: '#10182b',
  paper: '#fff6e5',
  gold: '#ffc94d',
  coral: '#ff6b5e',
  teal: '#2ec4b6',
  violet: '#7b61c9',
  marker: '#35e08a',
  danger: '#ff4757',
};
