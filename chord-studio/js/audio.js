let context = null;
let active = [];
let loopToken = 0;

function audioContext() {
  if (!context) context = new AudioContext();
  return context;
}

export async function unlockAudio() {
  const ctx = audioContext();
  if (ctx.state === "suspended") await ctx.resume();
  return ctx;
}

function voice(ctx, midi, start, duration, gainValue, tone) {
  const freq = 440 * 2 ** ((midi - 69) / 12);
  const oscA = ctx.createOscillator();
  const oscB = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  const bass = tone === "bass";
  oscA.type = bass ? "sine" : "triangle";
  oscB.type = bass ? "triangle" : "sine";
  oscA.frequency.value = freq;
  oscB.frequency.value = freq * (bass ? 2 : 1.004);
  filter.type = "lowpass";
  filter.frequency.value = bass ? 700 : 2200;
  const attack = bass ? 0.015 : 0.03;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + attack);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, gainValue * 0.72), start + Math.min(0.22, duration * 0.45));
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscA.connect(filter);
  oscB.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  oscA.start(start);
  oscB.start(start);
  oscA.stop(start + duration + 0.03);
  oscB.stop(start + duration + 0.03);
  active.push(oscA, oscB);
}

function scheduleNotes(ctx, notes, start, duration, pattern, bass) {
  const chordNotes = bass == null ? notes : notes.filter((note) => note !== bass);
  const level = 0.14 / Math.max(1, chordNotes.length);
  if (bass != null) voice(ctx, bass, start, duration * 0.96, 0.18, "bass");
  if (pattern === "arp") {
    const step = duration / Math.max(1, chordNotes.length);
    chordNotes.forEach((note, index) => {
      voice(ctx, note, start + index * step, Math.max(0.12, step * 0.9), level * 1.4, "chord");
    });
    return;
  }
  const spread = pattern === "strum" ? 0.028 : 0;
  chordNotes.forEach((note, index) => {
    voice(ctx, note, start + index * spread, duration * 0.94, level, "chord");
  });
}

export async function playChord(notes, duration = 1.1, options = {}) {
  const ctx = await unlockAudio();
  stopPlayback();
  scheduleNotes(ctx, notes, ctx.currentTime + 0.01, duration, options.pattern || "block", options.bass ?? null);
}

export async function playSequence(steps, tempo, onStep, options = {}) {
  const ctx = await unlockAudio();
  stopPlayback();
  const token = loopToken;
  const beat = 60 / tempo;
  const startAt = ctx.currentTime + 0.04;
  let when = startAt;
  const cycle = () => {
    steps.forEach((step, index) => {
      const duration = step.beats * beat;
      scheduleNotes(ctx, step.notes, when, duration, options.pattern || "block", step.bass ?? null);
      const delay = Math.max(0, (when - ctx.currentTime) * 1000);
      const timer = setTimeout(() => {
        if (token === loopToken) onStep?.(index);
      }, delay);
      active.push({ stop() { clearTimeout(timer); } });
      when += duration;
    });
  };
  cycle();
  if (options.loop) {
    const cycleMs = steps.reduce((sum, step) => sum + step.beats, 0) * beat * 1000;
    const loopTimer = () => {
      if (token !== loopToken) return;
      cycle();
      const next = setTimeout(loopTimer, cycleMs);
      active.push({ stop() { clearTimeout(next); } });
    };
    const first = setTimeout(loopTimer, cycleMs);
    active.push({ stop() { clearTimeout(first); } });
    return;
  }
  const endDelay = Math.max(0, (when - ctx.currentTime) * 1000);
  const endTimer = setTimeout(() => {
    if (token === loopToken) onStep?.(-1);
  }, endDelay);
  active.push({ stop() { clearTimeout(endTimer); } });
}

export function stopPlayback() {
  loopToken += 1;
  for (const node of active) {
    try { node.stop(); } catch { /* already stopped */ }
  }
  active = [];
}
