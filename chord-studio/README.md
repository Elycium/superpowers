# Chordroom

Chordroom is a browser studio for exploring chord progressions. Pick a key, scale, genre, and mood, audition chords, build a lane, and export MIDI.

## Run

```bash
cd chord-studio
python3 -m http.server 4173 --bind 127.0.0.1
```

Open http://127.0.0.1:4173.

On Android, open the published Chordroom link in Chrome. Tap a chord to hear it, use the pads at the bottom, and keep Play, Stop, and Export on the bar at the bottom of the screen.

## Test

```bash
cd chord-studio
npm test
```

## Use

- Click a chord on the map or in Suggest to hear it.
- Add the selected chord to the active lane.
- Switch between Main and three sketch lanes.
- Press A S D F G H J K to play the bound palette.
- Choose triads, sevenths, or ninths, then block, strum, or arpeggio playback.
- Turn bass and loop on or off, transpose the lane, undo a change, and copy the progression.
- Export MIDI writes the active lane at the current tempo, including the bass note when bass is on.

The session stays in this browser. Audio starts after the first click or key press.
