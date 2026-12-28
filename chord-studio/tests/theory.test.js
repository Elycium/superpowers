import test from "node:test";
import assert from "node:assert/strict";
import {
  bassNote,
  diatonicChords,
  scalePitchClasses,
  spellPitch,
  suggestChords,
  voiceChord,
  buildChord,
} from "../js/theory.js";

test("C major scale pitch classes", () => {
  assert.deepEqual(scalePitchClasses("C", "major"), [0, 2, 4, 5, 7, 9, 11]);
});

test("C major diatonic sevenths use correct symbols", () => {
  const chords = diatonicChords("C", "major", "sevenths");
  assert.deepEqual(
    chords.map((chord) => chord.symbol),
    ["Cmaj7", "Dm7", "Em7", "Fmaj7", "G7", "Am7", "Bm7b5"],
  );
  assert.equal(chords[0].roman, "Imaj7");
  assert.equal(chords[4].roman, "V7");
});

test("F major spells the fourth degree as Bb", () => {
  assert.equal(spellPitch(10, "F"), "Bb");
  const chords = diatonicChords("F", "major", "triads");
  assert.equal(chords[3].symbol, "Bb");
  assert.equal(chords[3].rootName, "Bb");
});

test("unknown key and scale fall back to C major", () => {
  assert.deepEqual(scalePitchClasses("H", "bebop"), [0, 2, 4, 5, 7, 9, 11]);
});

test("ninth mode suggests ninth chords", () => {
  const suggestions = suggestChords("C", "major", null, "ninths");
  assert.ok(suggestions.some((item) => item.symbol === "Cmaj9"));
  assert.ok(suggestions.some((item) => item.tier === "borrowed" && item.symbol === "Fm9"));
});

test("suggestions include diatonic, borrowed, and adventurous chords", () => {
  const tonic = buildChord(0, "maj7", "C");
  const suggestions = suggestChords("C", "major", tonic, "sevenths");
  const tiers = new Set(suggestions.map((item) => item.tier));
  assert.deepEqual([...tiers].sort(), ["adventurous", "borrowed", "diatonic"]);
  assert.ok(suggestions.some((item) => item.tier === "borrowed" && item.symbol.startsWith("Bb")));
  assert.ok(suggestions.some((item) => item.tier === "adventurous" && item.roman === "bII"));
});

test("extended qualities spell and contain the expected tones", () => {
  const maj9 = buildChord(0, "maj9", "C");
  const min9 = buildChord(2, "min9", "C");
  const six = buildChord(0, "six", "C");
  assert.equal(maj9.symbol, "Cmaj9");
  assert.deepEqual(maj9.pitchClasses, [0, 4, 7, 11, 2]);
  assert.equal(min9.symbol, "Dm9");
  assert.equal(six.symbol, "C6");
  assert.deepEqual(six.pitchClasses, [0, 4, 7, 9]);
});

test("bass note sits below the voiced chord", () => {
  const chord = buildChord(0, "maj7", "C");
  const notes = voiceChord(chord, null, "close", 0);
  const bass = bassNote(chord, notes);
  assert.ok(bass < Math.min(...notes));
  assert.equal(bass % 12, 0);
});

test("voice leading moves less than repeating root position", () => {
  const first = voiceChord(buildChord(0, "maj7", "C"), null, "close", 0);
  const next = buildChord(5, "maj7", "C");
  const led = voiceChord(next, first, "close", "auto");
  const rooted = voiceChord(next, null, "close", 0);
  const movement = (a, b) => a.reduce((sum, note, i) => sum + Math.abs(note - b[i]), 0);
  const ledSorted = [...led].sort((a, b) => a - b);
  const firstSorted = [...first].sort((a, b) => a - b);
  const rootSorted = [...rooted].sort((a, b) => a - b);
  assert.ok(movement(ledSorted, firstSorted) < movement(rootSorted, firstSorted));
});
