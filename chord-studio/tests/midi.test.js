import test from "node:test";
import assert from "node:assert/strict";
import { encodeMidi } from "../js/midi.js";
import { buildChord, voiceChord } from "../js/theory.js";

test("MIDI export starts with a header and includes tempo", () => {
  const first = buildChord(0, "maj7", "C");
  const second = buildChord(7, "dom7", "C");
  const progression = [
    { chord: first, notes: voiceChord(first, null, "close", 0), beats: 4 },
    { chord: second, notes: voiceChord(second, null, "close", 0), beats: 4 },
  ];
  const bytes = encodeMidi(progression, 96);
  const text = String.fromCharCode(...bytes.slice(0, 4));
  assert.equal(text, "MThd");
  assert.ok(bytes.length > 30);
  const hasTempo = bytes.some((value, index) => value === 0xff && bytes[index + 1] === 0x51);
  assert.equal(hasTempo, true);
});

test("empty progression cannot be encoded", () => {
  assert.throws(() => encodeMidi([], 96), /empty/i);
});
