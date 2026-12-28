export const KEYS = ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];

export const SCALES = [
  { id: "major", label: "Major" },
  { id: "naturalMinor", label: "Natural minor" },
  { id: "harmonicMinor", label: "Harmonic minor" },
  { id: "dorian", label: "Dorian" },
  { id: "mixolydian", label: "Mixolydian" },
  { id: "lydian", label: "Lydian" },
  { id: "phrygian", label: "Phrygian" },
];

const SCALE_INTERVALS = {
  major: [0, 2, 4, 5, 7, 9, 11],
  naturalMinor: [0, 2, 3, 5, 7, 8, 10],
  harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
};

const KEY_PC = {
  C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5,
  "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11,
};

const LETTERS = ["C", "D", "E", "F", "G", "A", "B"];
const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const SHARP_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const FLAT_NAMES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const SHARP_KEYS = new Set(["G", "D", "A", "E", "B", "F#"]);

const QUALITY_INTERVALS = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
  maj7: [0, 4, 7, 11],
  min7: [0, 3, 7, 10],
  dom7: [0, 4, 7, 10],
  m7b5: [0, 3, 6, 10],
  dim7: [0, 3, 6, 9],
  maj7s5: [0, 4, 8, 11],
  minMaj7: [0, 3, 7, 11],
  maj9: [0, 4, 7, 11, 14],
  min9: [0, 3, 7, 10, 14],
  dom9: [0, 4, 7, 10, 14],
  six: [0, 4, 7, 9],
  min6: [0, 3, 7, 9],
  add9: [0, 4, 7, 14],
  madd9: [0, 3, 7, 14],
  dom13: [0, 4, 7, 10, 21],
  dom7s9: [0, 4, 7, 10, 15],
};

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];

export function normalizeKey(key) {
  if (key === "C#" || key === "Db") return "Db";
  if (key === "D#" || key === "Eb") return "Eb";
  if (key === "G#" || key === "Ab") return "Ab";
  if (key === "A#" || key === "Bb") return "Bb";
  if (key === "Gb") return "F#";
  return KEYS.includes(key) ? key : "C";
}

export function normalizeScale(scaleId) {
  return SCALE_INTERVALS[scaleId] ? scaleId : "major";
}

export function keyPitchClass(key) {
  return KEY_PC[normalizeKey(key)];
}

export function scalePitchClasses(key, scaleId) {
  const tonic = keyPitchClass(key);
  return SCALE_INTERVALS[normalizeScale(scaleId)].map((step) => (tonic + step) % 12);
}

function spellLetter(letter, targetPc) {
  const natural = LETTER_PC[letter];
  let diff = (targetPc - natural + 12) % 12;
  if (diff > 6) diff -= 12;
  if (diff === 0) return letter;
  if (diff === 1) return `${letter}#`;
  if (diff === -1) return `${letter}b`;
  if (diff === 2) return `${letter}##`;
  if (diff === -2) return `${letter}bb`;
  return letter;
}

export function spellScale(key, scaleId) {
  const tonic = normalizeKey(key);
  const letterIndex = LETTERS.indexOf(tonic[0]);
  const pcs = scalePitchClasses(tonic, scaleId);
  return pcs.map((pc, degree) => spellLetter(LETTERS[(letterIndex + degree) % 7], pc));
}

export function spellPitch(pc, key) {
  const tonic = normalizeKey(key);
  const names = SHARP_KEYS.has(tonic) ? SHARP_NAMES : FLAT_NAMES;
  return names[((pc % 12) + 12) % 12];
}

function mod12(value) {
  return ((value % 12) + 12) % 12;
}

function detectQuality(intervals, color) {
  const third = intervals[1];
  const fifth = intervals[2];
  const seventh = intervals[3];
  let triad = "maj";
  if (third === 3 && fifth === 7) triad = "min";
  else if (third === 3 && fifth === 6) triad = "dim";
  else if (third === 4 && fifth === 8) triad = "aug";
  else if (third === 4 && fifth === 7) triad = "maj";
  if (color !== "sevenths") return triad;
  if (triad === "maj" && seventh === 11) return "maj7";
  if (triad === "maj" && seventh === 10) return "dom7";
  if (triad === "min" && seventh === 10) return "min7";
  if (triad === "min" && seventh === 11) return "minMaj7";
  if (triad === "dim" && seventh === 10) return "m7b5";
  if (triad === "dim" && seventh === 9) return "dim7";
  if (triad === "aug" && seventh === 11) return "maj7s5";
  return triad;
}

function qualitySuffix(quality) {
  switch (quality) {
    case "maj": return "";
    case "min": return "m";
    case "dim": return "dim";
    case "aug": return "aug";
    case "maj7": return "maj7";
    case "min7": return "m7";
    case "dom7": return "7";
    case "m7b5": return "m7b5";
    case "dim7": return "dim7";
    case "maj7s5": return "maj7#5";
    case "minMaj7": return "mMaj7";
    case "sus2": return "sus2";
    case "sus4": return "sus4";
    case "maj9": return "maj9";
    case "min9": return "m9";
    case "dom9": return "9";
    case "six": return "6";
    case "min6": return "m6";
    case "add9": return "add9";
    case "madd9": return "madd9";
    case "dom13": return "13";
    case "dom7s9": return "7#9";
    default: return "";
  }
}

function romanFor(degree, quality, color) {
  let base = ROMAN[degree];
  const minorish = ["min", "dim", "min7", "min9", "m7b5", "dim7", "minMaj7", "min6", "madd9"].includes(quality);
  if (minorish) base = base.toLowerCase();
  if (quality === "dim" || quality === "dim7") base += "°";
  if (quality === "m7b5") base += "ø";
  if (quality === "aug" || quality === "maj7s5") base += "+";
  if (color === "sevenths") {
    if (quality === "maj7" || quality === "maj7s5" || quality === "minMaj7") base += "maj7";
    else if (quality === "dom7") base += "7";
    else if (quality === "min7" || quality === "min9" || quality === "m7b5") base += "7";
    else if (quality === "dim7") base += "7";
  }
  return base;
}

export function buildChord(rootPc, quality, key, roman = "") {
  const pc = mod12(rootPc);
  const intervals = QUALITY_INTERVALS[quality] || QUALITY_INTERVALS.maj;
  const rootName = spellPitch(pc, key);
  return {
    symbol: `${rootName}${qualitySuffix(quality)}`,
    rootPc: pc,
    rootName,
    quality,
    roman,
    intervals,
    pitchClasses: intervals.map((step) => mod12(pc + step)),
  };
}

function ninthQuality(quality) {
  if (quality === "maj7") return "maj9";
  if (quality === "min7") return "min9";
  if (quality === "dom7") return "dom9";
  return quality;
}

export function diatonicChords(key, scaleId, color = "sevenths") {
  const tonic = normalizeKey(key);
  const scale = normalizeScale(scaleId);
  const pcs = scalePitchClasses(tonic, scale);
  const names = spellScale(tonic, scale);
  const depth = color === "triads" ? "triads" : "sevenths";
  return pcs.map((rootPc, degree) => {
    const third = pcs[(degree + 2) % 7];
    const fifth = pcs[(degree + 4) % 7];
    const seventh = pcs[(degree + 6) % 7];
    const intervals = [
      0,
      mod12(third - rootPc),
      mod12(fifth - rootPc),
      mod12(seventh - rootPc),
    ];
    let quality = detectQuality(intervals, depth);
    if (color === "ninths") quality = ninthQuality(quality);
    const chord = buildChord(rootPc, quality, tonic, romanFor(degree, quality, depth));
    chord.rootName = names[degree];
    chord.symbol = `${names[degree]}${qualitySuffix(quality)}`;
    return chord;
  });
}

function placeAscending(pitchClasses, bassPc, bassMin, bassMax) {
  let bass = bassPc;
  while (bass < bassMin) bass += 12;
  while (bass > bassMax) bass -= 12;
  const notes = [bass];
  for (let i = 1; i < pitchClasses.length; i += 1) {
    let note = pitchClasses[i];
    while (note <= notes[notes.length - 1]) note += 12;
    notes.push(note);
  }
  return notes;
}

function rotate(list, amount) {
  const copy = list.slice();
  for (let i = 0; i < amount; i += 1) copy.push(copy.shift());
  return copy;
}

function applyMode(notes, mode) {
  const voiced = notes.slice();
  if (mode === "open" && voiced.length >= 3) {
    voiced[1] += 12;
    voiced.sort((a, b) => a - b);
  }
  if (mode === "drop2" && voiced.length >= 4) {
    const dropIndex = voiced.length - 2;
    voiced[dropIndex] -= 12;
    voiced.sort((a, b) => a - b);
  }
  return voiced;
}

function movementCost(previous, next) {
  const a = previous.slice().sort((x, y) => x - y);
  const b = next.slice().sort((x, y) => x - y);
  const count = Math.min(a.length, b.length);
  let cost = Math.abs(a.length - b.length) * 6;
  for (let i = 0; i < count; i += 1) {
    const leap = Math.abs(a[i] - b[i]);
    cost += leap;
    if (leap > 7) cost += leap;
    if (a[i] === b[i]) cost -= 2;
  }
  const span = b[b.length - 1] - b[0];
  if (span > 24) cost += span - 24;
  return cost;
}

export function bassNote(chord, notes = []) {
  let bass = 36 + chord.rootPc;
  const ceiling = notes.length ? Math.min(...notes) : 52;
  while (bass >= ceiling) bass -= 12;
  while (bass < 28) bass += 12;
  return bass;
}

export function voiceChord(chord, previous, mode = "close", inversion = "auto") {
  const pcs = chord.pitchClasses.slice();
  const inversions = inversion === "auto" || inversion === null || inversion === undefined
    ? pcs.map((_, index) => index)
    : [Math.max(0, Math.min(Number(inversion) || 0, pcs.length - 1))];

  const candidates = [];
  for (const inv of inversions) {
    const ordered = rotate(pcs, inv);
    for (const shift of [-12, 0, 12]) {
      const placed = applyMode(placeAscending(ordered, ordered[0] + 48 + shift, 40, 64), mode);
      if (placed[0] >= 36 && placed[placed.length - 1] <= 84) candidates.push(placed);
    }
  }

  if (!previous || previous.length === 0 || inversion !== "auto") {
    const preferred = candidates.find((notes) => notes[0] >= 48 && notes[0] <= 59) || candidates[0];
    return preferred;
  }

  let best = candidates[0];
  let bestCost = Infinity;
  for (const candidate of candidates) {
    const cost = movementCost(previous, candidate);
    if (cost < bestCost) {
      best = candidate;
      bestCost = cost;
    }
  }
  return best;
}

function triadQuality(quality) {
  if (["min", "min7", "minMaj7"].includes(quality)) return "min";
  if (["dim", "dim7", "m7b5"].includes(quality)) return "dim";
  if (["aug", "maj7s5"].includes(quality)) return "aug";
  return "maj";
}

function extended(color) {
  return color === "sevenths" || color === "ninths";
}

function colorQuality(base, color, seventhKind) {
  if (!extended(color)) return base;
  let quality = seventhKind || (base === "min" ? "min7" : base === "dim" ? "m7b5" : "maj7");
  if (color === "ninths") quality = ninthQuality(quality);
  return quality;
}

export function suggestChords(key, scaleId, lastChord, color = "sevenths") {
  const tonic = normalizeKey(key);
  const scale = normalizeScale(scaleId);
  const diatonic = diatonicChords(tonic, scale, color);
  const suggestions = [];
  const seen = new Set();

  const push = (chord, tier, reason) => {
    if (lastChord && chord.symbol === lastChord.symbol) return;
    const id = `${tier}:${chord.symbol}`;
    if (seen.has(id)) return;
    seen.add(id);
    suggestions.push({ ...chord, tier, reason });
  };

  for (const chord of diatonic) push(chord, "diatonic", "In the current scale");

  const majorish = ["major", "lydian", "mixolydian"].includes(scale);
  if (majorish) {
    const borrowed = [
      [mod12(keyPitchClass(tonic) + 5), colorQuality("min", color, extended(color) ? "min7" : "min"), "iv", "Borrowed minor subdominant"],
      [mod12(keyPitchClass(tonic) + 8), colorQuality("maj", color, extended(color) ? "maj7" : "maj"), "bVI", "Borrowed flat six"],
      [mod12(keyPitchClass(tonic) + 10), colorQuality("maj", color, extended(color) ? "maj7" : "maj"), "bVII", "Borrowed flat seven"],
      [mod12(keyPitchClass(tonic) + 3), colorQuality("maj", color, extended(color) ? "maj7" : "maj"), "bIII", "Borrowed flat three"],
    ];
    for (const [pc, quality, roman, reason] of borrowed) {
      push(buildChord(pc, quality, tonic, roman), "borrowed", reason);
    }
  } else {
    const borrowed = [
      [mod12(keyPitchClass(tonic) + 5), colorQuality("maj", color, extended(color) ? "maj7" : "maj"), "IV", "Borrowed major subdominant"],
      [mod12(keyPitchClass(tonic) + 7), colorQuality("maj", color, extended(color) ? "dom7" : "maj"), "V", "Borrowed major dominant"],
      [keyPitchClass(tonic), colorQuality("maj", color, extended(color) ? "maj7" : "maj"), "I", "Picardy tonic"],
    ];
    for (const [pc, quality, roman, reason] of borrowed) {
      push(buildChord(pc, quality, tonic, roman), "borrowed", reason);
    }
  }

  const tonicPc = keyPitchClass(tonic);
  push(buildChord(mod12(tonicPc + 1), colorQuality("maj", color, extended(color) ? "maj7" : "maj"), tonic, "bII"), "adventurous", "Neapolitan");
  push(buildChord(mod12(tonicPc + 1), "dom7", tonic, "subV7"), "adventurous", "Tritone substitute");

  const targets = diatonic.filter((_, degree) => degree !== 0);
  for (const target of targets) {
    const dominantPc = mod12(target.rootPc + 7);
    const already = diatonic.some((chord) => chord.rootPc === dominantPc && triadQuality(chord.quality) === "maj");
    if (already) continue;
    push(
      buildChord(dominantPc, "dom7", tonic, `V/${target.roman.replace(/maj7|7|°|ø|\+/g, "")}`),
      "adventurous",
      `Secondary dominant of ${target.symbol}`,
    );
  }

  return suggestions;
}
