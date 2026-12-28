let context = null;
let active = [];

function audioContext() {
  if (!context) context = new AudioContext();
  return context;
}

export async function unlockAudio() {
  const ctx = audioContext();
  if (ctx.state === "suspended") await ctx.resume();
  return ctx;
}

function voice(ctx, midi, start, duration, gainValue) {
  const freq = 440 * 2 ** ((midi - 69) / 12);
  const oscA = ctx.createOscillator();
  const oscB = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  oscA.type = "triangle";
  oscB.type = "sine";
  oscA.frequency.value = freq;
  oscB.frequency.value = freq * 1.003;
  filter.type = "lowpass";
  filter.frequency.value = 1800;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(gainValue * 0.7, start + Math.min(0.18, duration * 0.4));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscA.connect(filter);
  oscB.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  oscA.start(start);
  oscB.start(start);
  oscA.stop(start + duration + 0.02);
  oscB.stop(start + duration + 0.02);
  active.push(oscA, oscB);
}

export async function playChord(notes, duration = 1.1) {
  const ctx = await unlockAudio();
  stopPlayback();
  const start = ctx.currentTime + 0.01;
  const level = 0.16 / Math.max(1, notes.length);
  notes.forEach((note) => voice(ctx, note, start, duration, level));
}

export async function playSequence(steps, tempo, onStep) {
  const ctx = await unlockAudio();
  stopPlayback();
  const beat = 60 / tempo;
  let when = ctx.currentTime + 0.04;
  steps.forEach((step, index) => {
    const duration = step.beats * beat;
    const level = 0.15 / Math.max(1, step.notes.length);
    step.notes.forEach((note) => voice(ctx, note, when, duration * 0.92, level));
    const delay = Math.max(0, (when - ctx.currentTime) * 1000);
    const timer = setTimeout(() => onStep?.(index), delay);
    active.push({ stop() { clearTimeout(timer); } });
    when += duration;
  });
  const endDelay = Math.max(0, (when - ctx.currentTime) * 1000);
  const endTimer = setTimeout(() => onStep?.(-1), endDelay);
  active.push({ stop() { clearTimeout(endTimer); } });
}

export function stopPlayback() {
  for (const node of active) {
    try { node.stop(); } catch { /* already stopped */ }
  }
  active = [];
}
