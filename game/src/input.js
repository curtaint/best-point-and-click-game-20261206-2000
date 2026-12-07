// input.js — mouse and keyboard: where the pointer is, what it hovers, what the
// cursor promises, and which key does what. One job: turning presses into intents.
import { DIALOGUE_H, INVENTORY_H, VIEW_H, VIEW_W } from './config.js';

export function createInput() {
  return { x: 0, y: 0, hovered: null, hoveredItem: null };
}

/** Map a pointer event on the canvas to the game's 1280x720 stage. */
export function inputStagePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
  const offsetX = (rect.width - VIEW_W * scale) / 2;
  const offsetY = (rect.height - VIEW_H * scale) / 2;
  return {
    x: (event.clientX - rect.left - offsetX) / scale,
    y: (event.clientY - rect.top - offsetY) / scale,
  };
}

export function inputInDialogueBar(y) {
  return y >= VIEW_H - INVENTORY_H - DIALOGUE_H && y < VIEW_H - INVENTORY_H;
}

export function inputInInventoryBar(y) {
  return y >= VIEW_H - INVENTORY_H;
}

/** The inventory slot (by index) under a stage point, or -1. */
export function inputInventorySlot(x, y, count) {
  if (!inputInInventoryBar(y)) return -1;
  const slotW = 86;
  const startX = (VIEW_W - Math.max(count, 1) * slotW) / 2;
  const index = Math.floor((x - startX) / slotW);
  return index >= 0 && index < count ? index : -1;
}

/** The cursor the game promises over a hotspot: talk, take, use, go, or look. */
export function inputCursorFor(hovered, hoveredItem) {
  if (hoveredItem) return 'pointer';
  if (!hovered) return 'default';
  if (hovered.verb === 'talk') return 'pointer';
  if (hovered.verb === 'take') return 'grab';
  if (hovered.verb === 'go') return 'pointer';
  if (hovered.verb === 'use') return 'crosshair';
  return 'help';
}
