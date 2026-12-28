function pushVlq(bytes, value) {
  const buffer = [value & 0x7f];
  let rest = value >> 7;
  while (rest > 0) {
    buffer.unshift((rest & 0x7f) | 0x80);
    rest >>= 7;
  }
  bytes.push(...buffer);
}

function pushUint32(bytes, value) {
  bytes.push((value >> 24) & 0xff, (value >> 16) & 0xff, (value >> 8) & 0xff, value & 0xff);
}

function pushUint16(bytes, value) {
  bytes.push((value >> 8) & 0xff, value & 0xff);
}

export function encodeMidi(progression, tempo = 96) {
  if (!Array.isArray(progression) || progression.length === 0) {
    throw new Error("Cannot export an empty lane");
  }

  const ticksPerBeat = 480;
  const track = [];
  const bpm = Number.isFinite(tempo) && tempo > 0 ? tempo : 96;
  const micros = Math.round(60000000 / bpm);

  track.push(0x00, 0xff, 0x51, 0x03, (micros >> 16) & 0xff, (micros >> 8) & 0xff, micros & 0xff);

  for (const step of progression) {
    const notes = (step.notes || []).filter((note) => Number.isFinite(note));
    const beats = Number.isFinite(step.beats) && step.beats > 0 ? step.beats : 4;
    const duration = Math.round(beats * ticksPerBeat);
    notes.forEach((note, index) => {
      pushVlq(track, index === 0 ? 0 : 0);
      track.push(0x90, note & 0x7f, 88);
    });
    notes.forEach((note, index) => {
      pushVlq(track, index === 0 ? duration : 0);
      track.push(0x80, note & 0x7f, 0);
    });
  }

  track.push(0x00, 0xff, 0x2f, 0x00);

  const bytes = [];
  bytes.push(0x4d, 0x54, 0x68, 0x64);
  pushUint32(bytes, 6);
  pushUint16(bytes, 0);
  pushUint16(bytes, 1);
  pushUint16(bytes, ticksPerBeat);
  bytes.push(0x4d, 0x54, 0x72, 0x6b);
  pushUint32(bytes, track.length);
  bytes.push(...track);
  return Uint8Array.from(bytes);
}

export function midiFileName(key, scaleLabel) {
  const safe = `${key}-${scaleLabel}`.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return `chordroom-${safe}.mid`;
}
