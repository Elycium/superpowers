import test from "node:test";
import assert from "node:assert/strict";
import { GENRES, MOODS, chordMap, starterProgression } from "../js/library.js";

test("every genre and mood returns a playable chord map", () => {
  assert.equal(MOODS.length, 3);
  for (const genre of GENRES) {
    for (const mood of MOODS) {
      const map = chordMap(genre.id, mood.id, "C", "major", "sevenths");
      assert.ok(map.length >= 8, `${genre.id} ${mood.id} map too small`);
      assert.ok(map.every((item) => item.chord && item.chord.symbol && Number.isFinite(item.x)));
      const starter = starterProgression(genre.id, mood.id, "A", "naturalMinor", "triads");
      assert.ok(starter.length >= 4, `${genre.id} starter too short`);
    }
  }
});

test("neo soul bright colors are ninth chords", () => {
  const symbols = chordMap("neoSoul", "bright", "C", "major", "sevenths").map((item) => item.chord.symbol);
  assert.ok(symbols.includes("Cmaj9"), symbols.join(", "));
  assert.ok(symbols.includes("Fmaj9"), symbols.join(", "));
  assert.ok(symbols.includes("Dm9"), symbols.join(", "));
});

test("unknown genre falls back to the first genre", () => {
  const map = chordMap("not-a-genre", "bright", "C", "major", "triads");
  const fallback = chordMap(GENRES[0].id, "bright", "C", "major", "triads");
  assert.deepEqual(map.map((item) => item.chord.symbol), fallback.map((item) => item.chord.symbol));
});
