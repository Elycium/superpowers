import test from "node:test";
import assert from "node:assert/strict";
import { defaultSession, loadSession, saveSession } from "../js/session.js";

function memoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem(key) { return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null; },
    setItem(key, value) { data[key] = String(value); },
  };
}

test("session restores key, scale, and progression", () => {
  const storage = memoryStorage();
  const session = defaultSession();
  session.key = "F";
  session.scaleId = "dorian";
  session.lanes[0].chords = [{ symbol: "Fm7", rootPc: 5, rootName: "F", quality: "min7", roman: "i7", beats: 4 }];
  saveSession(storage, session);
  const restored = loadSession(storage);
  assert.equal(restored.key, "F");
  assert.equal(restored.scaleId, "dorian");
  assert.equal(restored.lanes[0].chords[0].symbol, "Fm7");
});

test("session restores playback choices", () => {
  const storage = memoryStorage();
  const session = defaultSession();
  session.color = "ninths";
  session.pattern = "strum";
  session.bass = false;
  session.loop = true;
  saveSession(storage, session);
  const restored = loadSession(storage);
  assert.equal(restored.color, "ninths");
  assert.equal(restored.pattern, "strum");
  assert.equal(restored.bass, false);
  assert.equal(restored.loop, true);
});

test("unknown stored scale falls back to major", () => {
  const storage = memoryStorage({
    "chordroom.session.v1": JSON.stringify({ key: "C", scaleId: "bebop", lanes: [] }),
  });
  const restored = loadSession(storage);
  assert.equal(restored.scaleId, "major");
  assert.equal(restored.key, "C");
  assert.equal(restored.lanes.length, 4);
});
