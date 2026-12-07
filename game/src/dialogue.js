// dialogue.js — the talking: a queue of lines, one showing at a time, typed out letter
// by letter. Click or press a key to finish a line, then to hear the next.
// One job: the conversation.
export function createDialogue() {
  return { queue: [], speaker: '', text: '', shown: 0, active: false, onDone: null };
}

/** Queue lines to say, one after another. `onDone` runs when the last line is dismissed. */
export function dialogueSay(dialogue, lines, onDone) {
  dialogue.queue = lines.slice();
  dialogue.onDone = onDone ?? null;
  dialogueNext(dialogue);
}

export function dialogueNext(dialogue) {
  const line = dialogue.queue.shift();
  if (!line) {
    dialogue.active = false;
    dialogue.speaker = '';
    dialogue.text = '';
    dialogue.shown = 0;
    if (dialogue.onDone) {
      const done = dialogue.onDone;
      dialogue.onDone = null;
      done();
    }
    return;
  }
  dialogue.speaker = line.speaker;
  dialogue.text = line.text;
  dialogue.shown = 0;
  dialogue.active = true;
}

/** Advance: finish the typing line, or move to the next line. Returns true if talking. */
export function dialogueAdvance(dialogue) {
  if (!dialogue.active) return false;
  if (dialogue.shown < dialogue.text.length) {
    dialogue.shown = dialogue.text.length;
    return true;
  }
  dialogueNext(dialogue);
  return true;
}

/** Type a few more letters each frame. */
export function dialogueTick(dialogue, dt) {
  if (!dialogue.active) return;
  dialogue.shown = Math.min(dialogue.text.length, dialogue.shown + dt * 55);
}

export function dialogueBusy(dialogue) {
  return dialogue.active;
}
