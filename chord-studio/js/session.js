import { KEYS, normalizeKey, normalizeScale } from "./theory.js";

export const STORAGE_KEY = "chordroom.session.v1";

const LANE_NAMES = ["Main", "Sketch 1", "Sketch 2", "Sketch 3"];

export function defaultSession() {
  return {
    key: "C",
    scaleId: "major",
    tempo: 96,
    genreId: "pop",
    moodId: "neutral",
    color: "sevenths",
    voicing: "close",
    inversion: "auto",
    pattern: "block",
    bass: true,
    loop: false,
    activeLane: 0,
    lanes: LANE_NAMES.map((name) => ({ name, chords: [] })),
  };
}

function cleanChord(entry) {
  if (!entry || typeof entry !== "object") return null;
  if (!Number.isFinite(entry.rootPc) || typeof entry.quality !== "string") return null;
  return {
    symbol: String(entry.symbol || ""),
    rootPc: ((entry.rootPc % 12) + 12) % 12,
    rootName: String(entry.rootName || ""),
    quality: entry.quality,
    roman: String(entry.roman || ""),
    beats: [2, 4, 8].includes(entry.beats) ? entry.beats : 4,
  };
}

export function sanitizeSession(raw) {
  const base = defaultSession();
  if (!raw || typeof raw !== "object") return base;
  const key = normalizeKey(raw.key);
  const scaleId = normalizeScale(raw.scaleId);
  const tempo = Number(raw.tempo);
  const lanes = LANE_NAMES.map((name, index) => {
    const source = Array.isArray(raw.lanes) ? raw.lanes[index] : null;
    const chords = Array.isArray(source?.chords) ? source.chords.map(cleanChord).filter(Boolean) : [];
    return { name, chords };
  });
  const activeLane = Number.isInteger(raw.activeLane) ? Math.min(3, Math.max(0, raw.activeLane)) : 0;
  return {
    ...base,
    key: KEYS.includes(key) ? key : "C",
    scaleId,
    tempo: Number.isFinite(tempo) ? Math.min(180, Math.max(48, Math.round(tempo))) : 96,
    genreId: typeof raw.genreId === "string" ? raw.genreId : base.genreId,
    moodId: typeof raw.moodId === "string" ? raw.moodId : base.moodId,
    color: ["triads", "sevenths", "ninths"].includes(raw.color) ? raw.color : "sevenths",
    voicing: ["close", "open", "drop2"].includes(raw.voicing) ? raw.voicing : "close",
    inversion: raw.inversion === "auto" || [0, 1, 2, 3].includes(raw.inversion) ? raw.inversion : "auto",
    pattern: ["block", "strum", "arp"].includes(raw.pattern) ? raw.pattern : "block",
    bass: raw.bass !== false,
    loop: raw.loop === true,
    activeLane,
    lanes,
  };
}

export function loadSession(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return defaultSession();
    return sanitizeSession(JSON.parse(raw));
  } catch {
    return defaultSession();
  }
}

export function saveSession(storage, session) {
  storage.setItem(STORAGE_KEY, JSON.stringify(sanitizeSession(session)));
}
