// world.js — the game itself: where Mara is, what each hotspot does, the puzzle chain
// (key → door → oil → lens → spark), the storm clock, and winning and losing.
// One job: the rules. Nothing here draws a pixel.

import { FLOOR_Y, SCENES, STEP, STORM_SECONDS, WALK_SPEED, WRONG_USE_PENALTY } from './config.js';
import { EXAMINE, INTRO_LINES, LOSE_LINE, USE_LINES, WIN_LINES, fenDialogue } from './story.js';
import { createDialogue, dialogueAdvance, dialogueBusy, dialogueSay, dialogueTick } from './dialogue.js';
import { createInventory, inventoryAdd, inventoryHas, inventoryRemove, inventorySelect } from './inventory.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WON = 'won';
export const SCREEN_LOST = 'lost';

export function createWorld(seed) {
  return {
    seed,
    time: 0,
    screen: SCREEN_TITLE,
    scene: SCENES.harbour,
    mara: { x: 240, y: FLOOR_Y, targetX: 240, walking: false, face: 1, bob: 0 },
    inventory: createInventory(),
    dialogue: createDialogue(),
    flags: {
      metFen: false,
      gotKey: false,
      gotMatches: false,
      doorUnlocked: false,
      oilTaken: false,
      oilFilled: false,
      lensTaken: false,
      lensFitted: false,
      lampLit: false,
    },
    stormLeft: STORM_SECONDS,
    stormRunning: false,
    moves: 0,
    mistakes: 0,
    hovered: null,
    endStats: null,
  };
}

export function worldReset(world) {
  const fresh = createWorld(world.seed);
  Object.keys(fresh).forEach((key) => { world[key] = fresh[key]; });
}

export function worldStart(world) {
  world.screen = SCREEN_PLAY;
  world.stormRunning = true;
  dialogueSay(world.dialogue, INTRO_LINES);
}

/** Which objectives are done, in story order. */
export function worldObjectives(world) {
  const f = world.flags;
  return [
    { id: 'fen', done: f.metFen },
    { id: 'door', done: f.doorUnlocked },
    { id: 'oil', done: f.oilFilled },
    { id: 'lens', done: f.lensFitted },
    { id: 'light', done: f.lampLit },
  ];
}

export function worldWon(world) {
  return world.flags.lampLit;
}

// ---- hotspots: where a click can land, in each scene -------------------------

/**
 * A hotspot: a labelled place in a scene that answers a click. `verb` is what the
 * cursor promises (talk, take, look, use, go); `when` hides it once it is spent.
 */
export function worldHotspots(world) {
  const f = world.flags;
  if (world.scene === SCENES.harbour) {
    return [
      { id: 'fen', x: 880, y: 330, w: 150, h: 260, label: 'Old Fen', verb: 'talk' },
      { id: 'boat', x: 700, y: 430, w: 190, h: 90, label: 'Fen’s rowboat', verb: 'look' },
      { id: 'barrel', x: 470, y: 430, w: 120, h: 130, label: 'Oil barrel', verb: 'take', when: () => !f.oilTaken },
      { id: 'board', x: 130, y: 300, w: 130, h: 150, label: 'Notice board', verb: 'look' },
      { id: 'door', x: 1080, y: 300, w: 130, h: 260, label: f.doorUnlocked ? 'Lighthouse door (open)' : 'Lighthouse door', verb: f.doorUnlocked ? 'go' : 'use' },
      { id: 'path', x: 1010, y: 480, w: 230, h: 80, label: 'Cliff path', verb: 'go', when: () => f.doorUnlocked },
    ].filter((spot) => !spot.when || spot.when());
  }
  return [
    { id: 'lamp', x: 520, y: 130, w: 240, h: 330, label: 'The great lamp', verb: 'use' },
    { id: 'crate', x: 180, y: 400, w: 170, h: 160, label: 'Lens crate', verb: 'take', when: () => !f.lensTaken },
    { id: 'window', x: 950, y: 230, w: 210, h: 220, label: 'Bay window', verb: 'look' },
    { id: 'stairs', x: 1060, y: 430, w: 180, h: 110, label: 'Stairs down', verb: 'go' },
  ].filter((spot) => !spot.when || spot.when());
}

export function worldHotspotAt(world, x, y) {
  return worldHotspots(world).find((spot) => x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) ?? null;
}

// ---- actions -----------------------------------------------------------------

function say(world, lines, onDone) {
  dialogueSay(world.dialogue, Array.isArray(lines) ? lines : [lines], onDone);
}

function loseTime(world, seconds) {
  world.stormLeft = Math.max(0, world.stormLeft - seconds);
  world.mistakes += 1;
}

function walkTo(world, x) {
  world.mara.targetX = Math.max(60, Math.min(1220, x));
  world.mara.walking = true;
  world.moves += 1;
}

function finishTalkWithFen(world) {
  world.flags.metFen = true;
  if (!world.flags.gotKey) {
    world.flags.gotKey = true;
    inventoryAdd(world.inventory, 'key');
  }
  if (!world.flags.gotMatches) {
    world.flags.gotMatches = true;
    inventoryAdd(world.inventory, 'matches');
  }
}

function lightTheLamp(world) {
  world.flags.lampLit = true;
  say(world, WIN_LINES, () => {
    world.screen = SCREEN_WON;
    world.stormRunning = false;
    world.endStats = { moves: world.moves, mistakes: world.mistakes, timeLeft: Math.ceil(world.stormLeft) };
  });
}

function loseTheNight(world) {
  world.screen = SCREEN_LOST;
  world.stormRunning = false;
  world.endStats = { moves: world.moves, mistakes: world.mistakes, timeLeft: 0 };
  say(world, [LOSE_LINE]);
}

/** Use the selected inventory item (or bare hands) on a hotspot. */
export function worldUseHotspot(world, spot) {
  const f = world.flags;
  const item = world.inventory.selected;
  walkTo(world, spot.x + spot.w / 2);
  if (world.scene === SCENES.harbour) {
    if (spot.id === 'fen') {
      say(world, fenDialogue(f), () => finishTalkWithFen(world));
      return;
    }
    if (spot.id === 'boat') { say(world, [{ speaker: 'Mara', text: EXAMINE.boat }]); return; }
    if (spot.id === 'board') { say(world, [{ speaker: 'Mara', text: EXAMINE.board }]); return; }
    if (spot.id === 'barrel') {
      if (!f.metFen) {
        say(world, [{ speaker: 'Mara', text: 'The oil belongs to the harbour. I should ask Fen first — he keeps the barrel.' }]);
        return;
      }
      f.oilTaken = true;
      inventoryAdd(world.inventory, 'oil');
      say(world, [USE_LINES.takeOil]);
      return;
    }
    if (spot.id === 'door') {
      if (!f.doorUnlocked) {
        if (item === 'key') {
          f.doorUnlocked = true;
          say(world, [USE_LINES.keyOnDoor]);
        } else {
          say(world, [{ speaker: 'Mara', text: EXAMINE.doorLocked }]);
          if (item) loseTime(world, WRONG_USE_PENALTY);
        }
        return;
      }
      world.scene = SCENES.lamp;
      world.mara.x = 1150;
      world.mara.targetX = 1150;
      return;
    }
    if (spot.id === 'path') {
      world.scene = SCENES.lamp;
      world.mara.x = 1150;
      world.mara.targetX = 1150;
      return;
    }
    return;
  }
  // The lamp room.
  if (spot.id === 'lamp') {
    if (item === 'oil' && !f.oilFilled) {
      f.oilFilled = true;
      inventoryRemove(world.inventory, 'oil');
      say(world, [USE_LINES.oilOnLamp]);
    } else if (item === 'lens' && f.oilFilled && !f.lensFitted) {
      f.lensFitted = true;
      inventoryRemove(world.inventory, 'lens');
      say(world, [USE_LINES.lensOnLamp]);
    } else if (item === 'matches' && f.oilFilled && f.lensFitted) {
      say(world, [USE_LINES.matchesOnLamp], () => lightTheLamp(world));
    } else if (item === 'matches') {
      say(world, [USE_LINES.matchesTooSoon]);
      loseTime(world, WRONG_USE_PENALTY);
    } else if (item === 'lens' && !f.oilFilled) {
      say(world, [USE_LINES.needOilFirst]);
      loseTime(world, WRONG_USE_PENALTY);
    } else if (item === 'oil' && f.oilFilled) {
      say(world, [{ speaker: 'Mara', text: 'The lamp is already full. No more oil will fit.' }]);
    } else if (item) {
      say(world, [USE_LINES.wrongPlace]);
      loseTime(world, WRONG_USE_PENALTY);
    } else if (!f.oilFilled) {
      say(world, [{ speaker: 'Mara', text: EXAMINE.lampEmpty }]);
    } else if (!f.lensFitted) {
      say(world, [{ speaker: 'Mara', text: EXAMINE.lampOiled }]);
    } else {
      say(world, [{ speaker: 'Mara', text: EXAMINE.lampLensed }]);
    }
    return;
  }
  if (spot.id === 'crate') {
    f.lensTaken = true;
    inventoryAdd(world.inventory, 'lens');
    say(world, [USE_LINES.takeLens]);
    return;
  }
  if (spot.id === 'window') { say(world, [{ speaker: 'Mara', text: EXAMINE.window }]); return; }
  if (spot.id === 'stairs') {
    world.scene = SCENES.harbour;
    world.mara.x = 1080;
    world.mara.targetX = 1080;
  }
}

/** A click on empty ground: walk there. A click on the inventory strip is handled by input. */
export function worldClickGround(world, x) {
  if (dialogueBusy(world.dialogue)) return;
  walkTo(world, x);
}

export function worldClickInventory(world, id) {
  inventorySelect(world.inventory, id);
}

/** Advance the world one step: walking, the typewriter, and the storm clock. */
export function worldStep(world, dt) {
  world.time += dt;
  dialogueTick(world.dialogue, dt);
  if (world.screen !== SCREEN_PLAY) return;
  const mara = world.mara;
  if (mara.walking) {
    const distance = mara.targetX - mara.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(distance) <= step) {
      mara.x = mara.targetX;
      mara.walking = false;
    } else {
      mara.x += Math.sign(distance) * step;
      mara.face = Math.sign(distance);
      mara.bob += dt * 10;
    }
  }
  if (world.stormRunning && !dialogueBusy(world.dialogue)) {
    world.stormLeft -= dt;
    if (world.stormLeft <= 0) {
      world.stormLeft = 0;
      loseTheNight(world);
    }
  }
}

/** Click or key: advance dialogue first, otherwise it is a game click. */
export function worldAdvanceDialogue(world) {
  return dialogueAdvance(world.dialogue);
}

export function worldDialogueBusy(world) {
  return dialogueBusy(world.dialogue);
}

// Re-exported for the step loop in main.js.
export { STEP };
