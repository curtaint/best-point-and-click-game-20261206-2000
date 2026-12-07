// audio.js — every sound the game makes, synthesized live with WebAudio: no audio
// files, no network. One job: the soundscape.
export function createAudio() {
  return { context: null, muted: false };
}

function ensureContext(audio) {
  if (audio.context) return audio.context;
  try {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    audio.context = Ctor ? new Ctor() : null;
  } catch {
    audio.context = null;
  }
  return audio.context;
}

function tone(audio, frequency, duration, type, gainValue, when = 0) {
  if (audio.muted) return;
  const ctx = ensureContext(audio);
  if (!ctx) return;
  if (ctx.state === 'suspended') void ctx.resume();
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  const start = ctx.currentTime + when;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.05);
}

export function soundClick(audio) {
  tone(audio, 660, 0.07, 'triangle', 0.08);
}

export function soundPickup(audio) {
  tone(audio, 523, 0.12, 'sine', 0.12);
  tone(audio, 784, 0.18, 'sine', 0.12, 0.09);
}

export function soundTalk(audio) {
  tone(audio, 392, 0.09, 'triangle', 0.06);
  tone(audio, 330, 0.09, 'triangle', 0.06, 0.08);
}

export function soundDoor(audio) {
  tone(audio, 110, 0.5, 'sawtooth', 0.05);
  tone(audio, 165, 0.4, 'sawtooth', 0.04, 0.15);
}

export function soundWrong(audio) {
  tone(audio, 196, 0.25, 'square', 0.05);
  tone(audio, 147, 0.3, 'square', 0.05, 0.12);
}

export function soundWin(audio) {
  [523, 659, 784, 1047].forEach((frequency, index) => {
    tone(audio, frequency, 0.35, 'sine', 0.12, index * 0.14);
  });
}

export function soundLose(audio) {
  [392, 330, 262, 196].forEach((frequency, index) => {
    tone(audio, frequency, 0.4, 'triangle', 0.09, index * 0.18);
  });
}

export function audioToggleMute(audio) {
  audio.muted = !audio.muted;
  return audio.muted;
}
