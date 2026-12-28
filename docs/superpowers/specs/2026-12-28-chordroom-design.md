# Chordroom Design

Date: 2026-12-28

## Intent

Chordroom is a commercial-ready browser studio for exploring chord progressions. A songwriter picks a key, scale, genre, and mood, auditions chords by ear, builds a progression with smooth voice leading, and downloads MIDI for a DAW.

The approved direction is a playable browser studio. A DAW plugin, audio chord detection, and artist-named packs stay out of this version.

## Goals

- Hear every chord and every progression before keeping it.
- Explore a genre and mood palette, with stable chords near the center and more colorful chords farther out.
- Suggest the next chord in three tiers: diatonic, borrowed, and adventurous.
- Edit voicing: triad or seventh, close, open, or drop-2, plus inversion.
- Keep a main progression and three sketch lanes, saved in the browser.
- Bind the current palette to the computer keyboard.
- Export a standard MIDI file with tempo and chord timing.

## Non-goals

- VST, AU, or other plugin packaging.
- Listening to audio or MIDI to detect a key.
- Artist, song, or trademarked pack names.
- Accounts, cloud sync, or a server.

## Product surface

One page, dark studio layout.

- Top bar: product name, key, scale, tempo, play, stop, MIDI export.
- Left: Explore. Genre and mood controls, then a chord map. Clicking a chord plays it. A second action adds it to the active lane.
- Center: the active progression. Reorder, remove, change duration, choose voicing, and switch lanes.
- Right: Suggest. Three groups of next chords for the last chord in the lane, or for the tonic when the lane is empty.
- Bottom: keyboard bind. Keys A S D F G H J K play the eight current bind chords. The sounding chord name stays visible.

## Harmony rules

- Twelve keys: C, Db, D, Eb, E, F, F#, G, Ab, A, Bb, B.
- Scales: major, natural minor, harmonic minor, Dorian, Mixolydian, Lydian, Phrygian.
- Chord spelling follows the key. Flat keys use flats.
- Diatonic chords are built by stacking thirds in the selected scale.
- Borrowed chords come from the parallel mode: for major, iv, bVI, bVII, bIII, and minor iv; for minor, IV, V, and major I.
- Adventurous chords are secondary dominants of the next diatonic targets, the tritone substitute of V, and the Neapolitan.
- Voice leading chooses the inversion and octave placement that keeps common tones and minimizes movement from the previous chord, inside a comfortable keyboard range.
- Default chord length is one bar of four beats. Tempo defaults to 96 BPM.

## Library

Genres, with bright, neutral, and dark moods: Pop, Neo Soul, Cinematic, Jazz, Lo-fi, Dance, Rock, Gospel. Each pair supplies a chord map and a short starter progression. Names describe genre and mood only.

## Architecture

Static files under `chord-studio/`. Harmony, library, and MIDI writing are plain JavaScript modules with Node tests. The page uses those modules, Web Audio for playback, and `localStorage` for the session. No network calls and no secrets.

## Persistence

The session stores key, scale, tempo, genre, mood, voicing choices, and all lanes in `localStorage`. A reload restores the last session. Clearing site data starts fresh.

## Failure behavior

- An empty lane cannot be played or exported; the controls say the lane is empty.
- An unknown key or scale falls back to C major.
- MIDI export writes only the active lane.
- Audio starts only after a click or key press, because browsers block sound before a gesture.
