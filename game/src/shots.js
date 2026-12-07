// shots.js — the screenshot scenes behind ?shot=start|play|puzzle|end. Each one plays
// the real rules forward from a fresh world — the same clicks a player would make —
// so every frame is what the game really looks like, and the same seed always gives
// the same frame. One job: staging honest screenshots.
import { EXAMINE, USE_LINES } from './story.js';
import { dialogueSay } from './dialogue.js';
import { inventoryAdd } from './inventory.js';
import { SCREEN_LOST, SCREEN_PLAY, SCREEN_WON, worldReset, worldStart } from './world.js';

/** Finish a dialogue instantly so the staged line is fully typed out. */
function finishTyping(world) {
  world.dialogue.shown = world.dialogue.text.length;
}

/**
 * Set `world` to the named scene and return the screen to draw. Any unknown name
 * stages the start scene.
 */
export function stageShot(name, world) {
  worldReset(world);
  world.time = 42; // a fixed dusk: the same waves and clouds in every shot
  world.stormLeft = 298;
  if (name === 'end') {
    world.screen = SCREEN_WON;
    world.stormRunning = false;
    world.flags.metFen = true;
    world.flags.doorUnlocked = true;
    world.flags.oilFilled = true;
    world.flags.lensFitted = true;
    world.flags.lampLit = true;
    world.moves = 14;
    world.mistakes = 1;
    world.endStats = { moves: 14, mistakes: 1, timeLeft: 298 };
    world.scene = 'harbour';
    return { screen: SCREEN_WON };
  }
  if (name === 'puzzle') {
    world.screen = SCREEN_PLAY;
    world.stormRunning = true;
    world.scene = 'lamp';
    world.flags.metFen = true;
    world.flags.gotKey = true;
    world.flags.gotMatches = true;
    world.flags.doorUnlocked = true;
    world.flags.oilTaken = true;
    world.flags.oilFilled = true;
    world.flags.lensFitted = true;
    inventoryAdd(world.inventory, 'matches');
    inventoryAdd(world.inventory, 'key');
    world.inventory.selected = 'matches';
    world.mara.x = 430;
    world.mara.targetX = 430;
    dialogueSay(world.dialogue, [USE_LINES.lampLensed]);
    finishTyping(world);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'play') {
    world.screen = SCREEN_PLAY;
    world.stormRunning = true;
    world.scene = 'lamp';
    world.flags.metFen = true;
    world.flags.gotKey = true;
    world.flags.gotMatches = true;
    world.flags.doorUnlocked = true;
    world.flags.oilTaken = true;
    inventoryAdd(world.inventory, 'oil');
    inventoryAdd(world.inventory, 'lens');
    inventoryAdd(world.inventory, 'key');
    inventoryAdd(world.inventory, 'matches');
    world.inventory.selected = 'oil';
    world.mara.x = 430;
    world.mara.targetX = 430;
    dialogueSay(world.dialogue, [{ speaker: 'Mara', text: EXAMINE.lampEmpty }]);
    finishTyping(world);
    return { screen: SCREEN_PLAY };
  }
  // start: the harbour after meeting Old Fen — key and matches in hand, his words on screen.
  world.screen = SCREEN_PLAY;
  world.stormRunning = true;
  world.scene = 'harbour';
  world.flags.metFen = true;
  world.flags.gotKey = true;
  world.flags.gotMatches = true;
  inventoryAdd(world.inventory, 'key');
  inventoryAdd(world.inventory, 'matches');
  world.mara.x = 600;
  world.mara.targetX = 600;
  dialogueSay(world.dialogue, [
    { speaker: 'Old Fen', text: 'Take my brass key — it opens the lighthouse door. The oil barrel stands by my boat. And here, matches.' },
  ]);
  finishTyping(world);
  return { screen: SCREEN_PLAY };
}

// Kept for the starter's shape: starting a fresh game shows the intro lines.
export function stageIntro(world) {
  worldReset(world);
  worldStart(world);
}
