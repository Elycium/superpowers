# Chordroom Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a playable browser studio for exploring, voicing, and exporting chord progressions.

**Architecture:** Pure harmony, library, and MIDI modules are tested in Node. The static page wires those modules to Web Audio, lane editing, keyboard bind, and local session storage.

**Tech Stack:** Static HTML, CSS, and ES modules. Node's built-in test runner. Web Audio. No runtime dependencies.

**Spec:** `docs/superpowers/specs/2026-12-28-chordroom-design.md`

## Global Constraints

- App root: `chord-studio/`.
- Keys: C, Db, D, Eb, E, F, F#, G, Ab, A, Bb, B.
- Scales: major, natural minor, harmonic minor, Dorian, Mixolydian, Lydian, Phrygian.
- Default tempo 96 BPM. Default chord length 4 beats.
- No plugin packaging, audio detection, artist packs, accounts, or server.
- Tests run with `node --test chord-studio/tests/*.test.js`.

## Review Focus

- Empty lane: Play and Export stay inert and the page says the lane is empty.
- Flat key spelling: F major diatonic chords use Bb, not A#.
- Reload: the last key, lane, and progression return from `localStorage`.
- Unknown stored scale: the studio opens in C major instead of breaking.
- Keyboard bind while typing in a control: letter keys do not trigger chords.

---

### Task 1: Harmony engine

**Files:**
- Create: `chord-studio/js/theory.js`
- Test: `chord-studio/tests/theory.test.js`

**Interfaces:**
- Produces: `KEYS`, `SCALES`, `normalizeKey(key)`, `scalePitchClasses(key, scaleId)`, `spellPitch(pc, key)`, `diatonicChords(key, scaleId, color)`, `buildChord(rootPc, quality, key)`, `voiceChord(chord, previous, mode, inversion)`, `suggestChords(key, scaleId, lastChord, color)`

- [ ] **Step 1: Write failing tests** for C major diatonic sevenths, F major Bb spelling, borrowed and adventurous suggestions, and voice-leading movement smaller than root-position jumps.
- [ ] **Step 2: Run tests and confirm they fail.**
- [ ] **Step 3: Implement `theory.js`.**
- [ ] **Step 4: Run tests and confirm they pass.**
- [ ] **Step 5: Commit.**

### Task 2: Library and MIDI

**Files:**
- Create: `chord-studio/js/library.js`
- Create: `chord-studio/js/midi.js`
- Test: `chord-studio/tests/library.test.js`
- Test: `chord-studio/tests/midi.test.js`

**Interfaces:**
- Consumes: `diatonicChords`, `buildChord`, `voiceChord` from `theory.js`
- Produces: `GENRES`, `MOODS`, `chordMap(genreId, moodId, key, scaleId, color)`, `starterProgression(genreId, moodId, key, scaleId, color)`, `encodeMidi(progression, tempo)`

- [ ] **Step 1: Write failing tests** that every genre and mood returns a non-empty map, and that a two-chord export starts with `MThd` and contains a tempo event.
- [ ] **Step 2: Run tests and confirm they fail.**
- [ ] **Step 3: Implement library and MIDI encoder.**
- [ ] **Step 4: Run tests and confirm they pass.**
- [ ] **Step 5: Commit.**

### Task 3: Studio page

**Files:**
- Create: `chord-studio/index.html`
- Create: `chord-studio/styles.css`
- Create: `chord-studio/js/audio.js`
- Create: `chord-studio/js/session.js`
- Create: `chord-studio/js/app.js`
- Create: `chord-studio/package.json`
- Create: `chord-studio/README.md`
- Test: `chord-studio/tests/session.test.js`

**Interfaces:**
- Consumes: theory, library, and MIDI modules.
- Produces: a page that plays chords, edits lanes, binds keys, restores a session, and downloads MIDI.

- [ ] **Step 1: Write a failing session test** for restore, and for unknown scale falling back to major.
- [ ] **Step 2: Implement the page, audio, session, and styles.**
- [ ] **Step 3: Run the full test command and confirm it passes.**
- [ ] **Step 4: Serve the page and verify play, add, suggest, lane switch, keyboard bind, reload, and MIDI download in the browser.**
- [ ] **Step 5: Commit.**
