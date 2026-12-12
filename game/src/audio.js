// Synthesized sound: no audio files. A tiny WebAudio kit for card
// plays, hits, coins and the archive's low ambient hum.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}
export function isMuted() {
  return muted;
}

function ensureCtx() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume();
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

function noiseBurst(dur, gain, filterFreq) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  playCard() { noiseBurst(0.12, 0.12, 2400); tone(520, 0.1, 'triangle', 0.05, 760); },
  hit() { noiseBurst(0.16, 0.22, 900); tone(140, 0.16, 'sine', 0.16, 70); },
  block() { tone(300, 0.12, 'square', 0.05, 210); },
  hurt() { tone(220, 0.22, 'sawtooth', 0.08, 110); },
  coin() { tone(1180, 0.09, 'sine', 0.07); setTimeout(() => tone(1560, 0.14, 'sine', 0.07), 70); },
  heal() { tone(440, 0.3, 'sine', 0.06, 660); },
  death() { tone(320, 0.5, 'triangle', 0.1, 60); noiseBurst(0.4, 0.1, 600); },
  turn() { tone(392, 0.12, 'triangle', 0.05); },
  victory() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.32, 'triangle', 0.08), i * 130)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.08), i * 180)); },
  click() { tone(700, 0.05, 'triangle', 0.04); },
};
