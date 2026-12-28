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
    bright: [[2, "addColor"], [4, "sus"]],
    neutral: [[5, "nine"], [3, "six"]],
    dark: [[8, "borrow"], [10, "borrow"]],
  },
  neoSoul: {
    bright: [[0, "nine"], [5, "nine"], [2, "nine"]],
    neutral: [[0, "nine"], [9, "nine"], [4, "thirteen"]],
    dark: [[3, "nine"], [8, "borrow"], [10, "nine"]],
  },
  cinematic: {
    bright: [[4, "sus"], [9, "add"]],
    neutral: [[5, "sus"], [8, "borrow"]],
    dark: [[1, "neo"], [8, "borrow"], [3, "minadd"]],
  },
  jazz: {
    bright: [[1, "nine"], [4, "thirteen"], [0, "nine"]],
    neutral: [[1, "nine"], [4, "alt"], [9, "nine"]],
    dark: [[1, "half"], [4, "alt"], [8, "borrow"]],
  },
  lofi: {
    bright: [[0, "nine"], [5, "nine"], [3, "nine"]],
    neutral: [[2, "nine"], [9, "nine"], [4, "sus"]],
    dark: [[5, "nine"], [8, "borrow"], [10, "borrow"]],
  },
  dance: {
    bright: [[0, "sus"], [5, "nine"], [7, "sus"]],
    neutral: [[5, "nine"], [3, "six"], [4, "sus"]],
    dark: [[8, "borrow"], [10, "borrow"], [5, "nine"]],
  },
  rock: {
    bright: [[4, "sus"], [5, "powerish"], [10, "borrow"]],
    neutral: [[10, "borrow"], [3, "sus"], [7, "sus"]],
    dark: [[8, "borrow"], [10, "borrow"], [5, "sus"]],
  },
  gospel: {
    bright: [[0, "six"], [4, "nine"], [3, "nine"]],
    neutral: [[1, "nine"], [4, "thirteen"], [5, "nine"]],
    dark: [[3, "nine"], [8, "borrow"], [4, "sus"]],
  },
};

function resolveGenre(genreId) {
  return GENRES.some((genre) => genre.id === genreId) ? genreId : GENRES[0].id;
}

function resolveMood(moodId) {
  return MOODS.some((mood) => mood.id === moodId) ? moodId : "neutral";
}

function colorChord(tonicPc, key, offset, kind, color) {
  const root = (tonicPc + offset) % 12;
  const seventh = color === "sevenths";
  switch (kind) {
    case "nine":
      return buildChord(root, seventh ? "min7" : "min", key, "color");
    case "six":
      return buildChord(root, seventh ? "maj7" : "maj", key, "6");
    case "sus":
      return buildChord(root, "sus4", key, "sus");
    case "add":
    case "addColor":
      return buildChord(root, seventh ? "maj7" : "maj", key, "add");
    case "minadd":
      return buildChord(root, seventh ? "min7" : "min", key, "add");
    case "borrow":
      return buildChord(root, seventh ? "maj7" : "maj", key, "borrow");
    case "neo":
      return buildChord(root, seventh ? "maj7" : "maj", key, "bII");
    case "thirteen":
      return buildChord(root, "dom7", key, "13");
    case "alt":
      return buildChord(root, "dom7", key, "alt");
    case "half":
      return buildChord(root, "m7b5", key, "ø");
    case "powerish":
      return buildChord(root, "sus2", key, "5");
    default:
      return buildChord(root, seventh ? "maj7" : "maj", key, "");
  }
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
  const extras = (EXTRA[genre][mood] || []).map(([offset, kind]) =>
    colorChord(tonicPc, tonicKey, offset, kind, color),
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
