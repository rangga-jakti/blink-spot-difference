// WebAudio synth: every sound is generated, no audio files. A soft pluck on
// a find that rises with the combo, a low buzz on a mistake, a chime on hint.
let context = null;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, start, duration, type, gainPeak) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const at = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(gainPeak, at + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + duration + 0.05);
}

export function playFind(combo) {
  const base = 523 * Math.pow(1.059, Math.min(combo, 10));
  tone(base, 0, 0.22, 'sine', 0.22);
  tone(base * 1.5, 0.06, 0.3, 'triangle', 0.16);
}

export function playMistake() {
  tone(147, 0, 0.28, 'sawtooth', 0.1);
  tone(139, 0.05, 0.3, 'sawtooth', 0.08);
}

export function playHint() {
  tone(880, 0, 0.18, 'sine', 0.12);
  tone(1175, 0.1, 0.24, 'sine', 0.1);
}

export function playClear() {
  [523, 659, 784, 1047].forEach((freq, i) => tone(freq, i * 0.11, 0.4, 'triangle', 0.18));
}

export function playOver() {
  [392, 330, 262].forEach((freq, i) => tone(freq, i * 0.16, 0.42, 'triangle', 0.16));
}

export function playClick() {
  tone(660, 0, 0.08, 'sine', 0.08);
}
