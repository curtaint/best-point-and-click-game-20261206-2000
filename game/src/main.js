// main.js — the bootstrap: the canvas, the game loop, and every click and key.
// It wires the world, the renderer, the input and the sounds together, and stages
// the screenshot scenes behind ?shot=. One job: running the game.
import { STEP, VIEW_H, VIEW_W } from './config.js';
import { createWorld, worldAdvanceDialogue, worldClickGround, worldClickInventory, worldDialogueBusy, worldHotspotAt, worldHotspots, worldReset, worldStart, worldStep, worldUseHotspot, SCREEN_LOST, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './world.js';
import { renderGame } from './render.js';
import { createAudio, audioToggleMute, soundClick, soundDoor, soundLose, soundPickup, soundTalk, soundWin, soundWrong } from './audio.js';
import { createInput, inputCursorFor, inputInDialogueBar, inputInInventoryBar, inputInventorySlot, inputStagePoint } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '1') || 1;
const shotName = params.get('shot');

const world = createWorld(seed);
const input = createInput();
const audio = createAudio();
let lastScreen = world.screen;
let shotStaged = false;

function resizeCanvas() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.floor(canvas.clientWidth * ratio);
  canvas.height = Math.floor(canvas.clientHeight * ratio);
}

function drawFrame() {
  const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  const offsetX = (canvas.width - VIEW_W * scale) / 2;
  const offsetY = (canvas.height - VIEW_H * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0c0a08';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  renderGame(ctx, world, input);
}

function announce(text) {
  status.textContent = text;
}

function playScreenSound() {
  if (world.screen === SCREEN_WON && lastScreen !== SCREEN_WON) soundWin(audio);
  if (world.screen === SCREEN_LOST && lastScreen !== SCREEN_LOST) soundLose(audio);
  lastScreen = world.screen;
}

/** A click on the stage: dialogue first, then the title or ending button, then the game. */
function onStageClick(point) {
  if (worldDialogueBusy(world)) {
    worldAdvanceDialogue(world);
    soundClick(audio);
    return;
  }
  if (world.screen === SCREEN_TITLE) {
    if (point.x >= VIEW_W / 2 - 130 && point.x <= VIEW_W / 2 + 130 && point.y >= 460 && point.y <= 516) {
      worldStart(world);
      announce('The night begins. Find oil, a lens, and a spark.');
      soundTalk(audio);
    }
    return;
  }
  if (world.screen === SCREEN_WON || world.screen === SCREEN_LOST) {
    if (point.x >= VIEW_W / 2 - 130 && point.x <= VIEW_W / 2 + 130 && point.y >= 460 && point.y <= 516) {
      worldReset(world);
      worldStart(world);
      announce('A new night begins.');
    }
    return;
  }
  if (inputInInventoryBar(point.y)) {
    const slot = inputInventorySlot(point.x, point.y, world.inventory.carried.length);
    if (slot >= 0) {
      worldClickInventory(world, world.inventory.carried[slot]);
      soundClick(audio);
    }
    return;
  }
  if (inputInDialogueBar(point.y)) return;
  const spot = worldHotspotAt(world, point.x, point.y);
  if (spot) {
    const before = world.flags.doorUnlocked;
    worldUseHotspot(world, spot);
    if (spot.id === 'fen') soundTalk(audio);
    else if (spot.id === 'barrel' || spot.id === 'crate') soundPickup(audio);
    else if (spot.id === 'door' && world.flags.doorUnlocked !== before) soundDoor(audio);
    else if (spot.id === 'lamp' && world.inventory.selected === 'matches') soundWrong(audio);
    else soundClick(audio);
    announce(`${spot.label}.`);
    return;
  }
  worldClickGround(world, point.x);
  soundClick(audio);
}

function onStageMove(point) {
  input.x = point.x;
  input.y = point.y;
  if (world.screen !== SCREEN_PLAY) {
    input.hovered = null;
    input.hoveredItem = null;
    canvas.style.cursor = 'default';
    return;
  }
  if (inputInInventoryBar(point.y)) {
    const slot = inputInventorySlot(point.x, point.y, world.inventory.carried.length);
    input.hoveredItem = slot >= 0 ? world.inventory.carried[slot] : null;
    input.hovered = null;
  } else {
    input.hoveredItem = null;
    input.hovered = worldHotspotAt(world, point.x, point.y);
  }
  canvas.style.cursor = inputCursorFor(input.hovered, input.hoveredItem);
}

/** Tab cycles the hotspots; Enter uses the focused one or advances dialogue. */
let focusIndex = -1;
function onKeyDown(event) {
  if (event.key === 'm' || event.key === 'M') {
    const muted = audioToggleMute(audio);
    announce(muted ? 'Sound off.' : 'Sound on.');
    return;
  }
  if (event.key === 'r' || event.key === 'R') {
    worldReset(world);
    worldStart(world);
    announce('A new night begins.');
    return;
  }
  if (worldDialogueBusy(world)) {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') {
      event.preventDefault();
      worldAdvanceDialogue(world);
    }
    return;
  }
  if (world.screen === SCREEN_TITLE && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    worldStart(world);
    return;
  }
  if ((world.screen === SCREEN_WON || world.screen === SCREEN_LOST) && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    worldReset(world);
    worldStart(world);
    return;
  }
  if (event.key === 'Tab') {
    event.preventDefault();
    const spots = worldHotspots(world);
    if (spots.length === 0) return;
    focusIndex = (focusIndex + 1) % spots.length;
    const spot = spots[focusIndex];
    input.hovered = spot;
    announce(`${spot.label}. Press Enter to use it.`);
    return;
  }
  if (event.key === 'Enter' && input.hovered) {
    event.preventDefault();
    worldUseHotspot(world, input.hovered);
  }
  if (event.key === 'Escape') {
    world.inventory.selected = null;
    input.hovered = null;
  }
}

canvas.addEventListener('pointermove', (event) => onStageMove(inputStagePoint(canvas, event)));
canvas.addEventListener('pointerdown', (event) => onStageClick(inputStagePoint(canvas, event)));
window.addEventListener('keydown', onKeyDown);
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// A screenshot scene renders one fixed frame of the real game.
if (shotName) {
  stageShot(shotName, world);
  shotStaged = true;
  resizeCanvas();
  drawFrame();
  announce(`Screenshot scene: ${shotName}.`);
} else {
  let last = performance.now();
  let accumulator = 0;
  function loop(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    accumulator += dt;
    while (accumulator >= STEP) {
      worldStep(world, STEP);
      accumulator -= STEP;
    }
    playScreenSound();
    drawFrame();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

export { shotStaged };
