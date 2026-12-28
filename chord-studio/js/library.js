import {
  buildChord,
  diatonicChords,
  keyPitchClass,
  normalizeKey,
  normalizeScale,
  suggestChords,
} from "./theory.js";

export const GENRES = [
  { id: "pop", label: "Pop" },
  { id: "neoSoul", label: "Neo Soul" },
  { id: "cinematic", label: "Cinematic" },
  { id: "jazz", label: "Jazz" },
  { id: "lofi", label: "Lo-fi" },
  { id: "dance", label: "Dance" },
  { id: "rock", label: "Rock" },
  { id: "gospel", label: "Gospel" },
];

export const MOODS = [
  { id: "bright", label: "Bright" },
  { id: "neutral", label: "Neutral" },
  { id: "dark", label: "Dark" },
];

const STARTERS = {
  pop: {
    bright: [0, 4, 5, 3],
    neutral: [0, 5, 3, 4],
    dark: [5, 3, 0, 4],
  },
  neoSoul: {
    bright: [0, 3, 1, 4],
    neutral: [1, 4, 0, 5],
    dark: [5, 1, 3, 4],
  },
  cinematic: {
    bright: [0, 3, 4, 0],
    neutral: [0, 5, 2, 4],
    dark: [0, 6, 5, 4],
  },
  jazz: {
    bright: [1, 4, 0, 5],
    neutral: [0, 5, 1, 4],
    dark: [1, 4, 0, 3],
  },
  lofi: {
    bright: [0, 3, 5, 4],
    neutral: [1, 4, 0, 0],
    dark: [5, 3, 0, 1],
  },
  dance: {
    bright: [0, 4, 5, 3],
    neutral: [5, 3, 0, 4],
    dark: [0, 5, 3, 4],
  },
  rock: {
    bright: [0, 3, 4, 0],
    neutral: [0, 6, 3, 4],
    dark: [0, 5, 3, 4],
  },
  gospel: {
    bright: [0, 3, 0, 4],
    neutral: [0, 1, 3, 4],
    dark: [5, 3, 0, 4],
  },
};

const EXTRA = {
  pop: {
    bright: [[2, "add9", "add"], [4, "sus4", "sus"]],
    neutral: [[5, "min7", "iv"], [3, "six", "IV6"]],
    dark: [[8, "maj7", "bVI"], [10, "maj7", "bVII"]],
  },
  neoSoul: {
    bright: [[0, "maj9", "I"], [5, "maj9", "IV"], [2, "min9", "ii"]],
    neutral: [[0, "maj9", "I"], [9, "min9", "vi"], [4, "dom13", "V"]],
    dark: [[3, "maj9", "bIII"], [8, "maj9", "bVI"], [10, "dom9", "bVII"]],
  },
  cinematic: {
    bright: [[4, "sus4", "sus"], [9, "add9", "add"]],
    neutral: [[5, "sus4", "sus"], [8, "maj7", "bVI"]],
    dark: [[1, "maj7", "bII"], [8, "maj7", "bVI"], [3, "madd9", "bIII"]],
  },
  jazz: {
    bright: [[1, "min9", "ii"], [4, "dom13", "V"], [0, "maj9", "I"]],
    neutral: [[1, "min9", "ii"], [4, "dom7s9", "V"], [9, "min9", "vi"]],
    dark: [[1, "m7b5", "ii"], [4, "dom7s9", "V"], [8, "maj7", "bVI"]],
  },
  lofi: {
    bright: [[0, "maj9", "I"], [5, "maj9", "IV"], [3, "maj9", "bIII"]],
    neutral: [[2, "min9", "iii"], [9, "min9", "vi"], [4, "sus4", "sus"]],
    dark: [[5, "min9", "iv"], [8, "maj9", "bVI"], [10, "dom9", "bVII"]],
  },
  dance: {
    bright: [[0, "sus4", "sus"], [5, "min9", "iv"], [7, "sus4", "sus"]],
    neutral: [[5, "min9", "iv"], [3, "six", "bIII6"], [4, "sus4", "sus"]],
    dark: [[8, "maj7", "bVI"], [10, "maj7", "bVII"], [5, "min9", "iv"]],
  },
  rock: {
    bright: [[4, "sus4", "sus"], [5, "sus2", "5"], [10, "maj", "bVII"]],
    neutral: [[10, "maj", "bVII"], [3, "sus4", "sus"], [7, "sus4", "sus"]],
    dark: [[8, "maj", "bVI"], [10, "maj", "bVII"], [5, "sus4", "sus"]],
  },
  gospel: {
    bright: [[0, "six", "I6"], [4, "dom9", "V"], [5, "maj9", "IV"]],
    neutral: [[1, "min9", "ii"], [4, "dom13", "V"], [5, "min9", "vi"]],
    dark: [[3, "maj9", "IV"], [8, "maj7", "bVI"], [4, "sus4", "sus"]],
  },
};

function resolveGenre(genreId) {
  return GENRES.some((genre) => genre.id === genreId) ? genreId : GENRES[0].id;
}

function resolveMood(moodId) {
  return MOODS.some((mood) => mood.id === moodId) ? moodId : "neutral";
}

function simplifyQuality(quality, color) {
  if (color === "ninths") {
    if (quality === "maj7") return "maj9";
    if (quality === "min7") return "min9";
    if (quality === "dom7") return "dom9";
    if (quality === "maj") return "add9";
    if (quality === "min") return "madd9";
  }
  if (color !== "triads") return quality;
  if (["min9", "min7", "min6", "madd9", "minMaj7"].includes(quality)) return "min";
  if (["m7b5", "dim7"].includes(quality)) return "dim";
  if (["sus2", "sus4"].includes(quality)) return quality;
  return "maj";
}

function colorChord(tonicPc, key, offset, quality, roman, color) {
  const root = (tonicPc + offset) % 12;
  return buildChord(root, simplifyQuality(quality, color), key, roman);
}

function isMinorChord(chord) {
  return ["min", "min7", "dim", "dim7", "m7b5", "minMaj7"].includes(chord.quality);
}

export function chordMap(genreId, moodId, key, scaleId, color = "sevenths") {
  const genre = resolveGenre(genreId);
  const mood = resolveMood(moodId);
  const tonicKey = normalizeKey(key);
  const scale = normalizeScale(scaleId);
  const diatonic = diatonicChords(tonicKey, scale, color);
  const tonicPc = keyPitchClass(tonicKey);
  const extras = (EXTRA[genre][mood] || []).map(([offset, quality, roman]) =>
    colorChord(tonicPc, tonicKey, offset, quality, roman, color),
  );
  const suggestions = suggestChords(tonicKey, scale, diatonic[0], color)
    .filter((item) => item.tier !== "diatonic")
    .slice(0, mood === "dark" ? 5 : 3);

  const nodes = [];
  const seen = new Set();
  const add = (chord, ring, angle) => {
    if (seen.has(chord.symbol)) return;
    seen.add(chord.symbol);
    const radius = ring === "core" ? 0 : ring === "inner" ? 24 : 34;
    const radians = (angle * Math.PI) / 180;
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    nodes.push({
      chord,
      ring,
      x: clamp(50 + Math.cos(radians) * radius, 16, 84),
      y: clamp(50 + Math.sin(radians) * radius * 0.9, 14, 86),
    });
  };

  add(diatonic[0], "core", 0);
  diatonic.slice(1).forEach((chord, index) => {
    const angle = -90 + index * (360 / 6);
    add(chord, "inner", angle);
  });

  const outer = [...extras, ...suggestions];
  outer.forEach((chord, index) => {
    const dark = isMinorChord(chord) || chord.roman.startsWith("b") || mood === "dark";
    const angle = dark ? 140 + index * 18 : -40 + index * 18;
    add(chord, "outer", angle);
  });

  return nodes.slice(0, 23);
}

export function starterProgression(genreId, moodId, key, scaleId, color = "sevenths") {
  const genre = resolveGenre(genreId);
  const mood = resolveMood(moodId);
  const degrees = STARTERS[genre][mood];
  const diatonic = diatonicChords(normalizeKey(key), normalizeScale(scaleId), color);
  return degrees.map((degree) => diatonic[degree % diatonic.length]);
}

export function bindPalette(genreId, moodId, key, scaleId, color = "sevenths") {
  return chordMap(genreId, moodId, key, scaleId, color).slice(0, 8).map((node) => node.chord);
}
