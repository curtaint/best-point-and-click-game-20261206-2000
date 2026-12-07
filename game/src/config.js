// config.js — every constant the game tunes from: the stage, the palette, the storm clock.
// One job: numbers and names. Nothing here reads input or draws anything.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const FLOOR_Y = 580; // the ground line Mara walks on in the harbour scene
export const INVENTORY_H = 92; // the strip along the bottom of the screen
export const DIALOGUE_H = 118; // the dialogue bar above the inventory strip
export const STEP = 1 / 60;
export const STORM_SECONDS = 360; // the fleet reaches the rocks when the clock runs out
export const WRONG_USE_PENALTY = 20; // seconds lost on a wrong item use
export const WALK_SPEED = 260; // pixels per second

export const PALETTE = {
  skyTop: '#1b2a52',
  skyMid: '#3c5a8a',
  skyLow: '#d98a4e',
  seaDeep: '#16324a',
  seaLight: '#2e6b8a',
  sand: '#c9a06b',
  wood: '#6b4a2f',
  woodLight: '#8a613c',
  stone: '#7d7468',
  stoneDark: '#5b5348',
  lighthouse: '#e8ddc8',
  lighthouseBand: '#b3402e',
  cloak: '#b3402e',
  cloakDark: '#7e2a1d',
  gold: '#f2c14e',
  goldDim: '#a8822f',
  ink: '#14100c',
  paper: '#f4ead2',
  paperDark: '#d9c9a3',
  fenCoat: '#3e5c43',
};

export const SCENES = {
  harbour: 'harbour',
  lamp: 'lamp',
};
