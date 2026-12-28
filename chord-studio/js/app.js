import { playChord, playSequence, stopPlayback } from "./audio.js";
import { bindPalette, chordMap, GENRES, MOODS, starterProgression } from "./library.js";
import { encodeMidi, midiFileName } from "./midi.js";
import { loadSession, saveSession } from "./session.js";
import {
  buildChord,
  diatonicChords,
  KEYS,
  SCALES,
  suggestChords,
  voiceChord,
  bassNote,
} from "./theory.js";

const BIND_KEYS = ["a", "s", "d", "f", "g", "h", "j", "k"];
const storage = window.localStorage;
let session = loadSession(storage);
let selected = null;
let playingIndex = -1;
const undoStack = [];

const els = {
  key: document.querySelector("#key-select"),
  scale: document.querySelector("#scale-select"),
  tempo: document.querySelector("#tempo-input"),
  color: document.querySelector("#color-select"),
  voicing: document.querySelector("#voicing-select"),
  genre: document.querySelector("#genre-row"),
  mood: document.querySelector("#mood-row"),
  map: document.querySelector("#chord-map"),
  lanes: document.querySelector("#lane-row"),
  progression: document.querySelector("#progression"),
  empty: document.querySelector("#empty-lane"),
  suggest: document.querySelector("#suggest-groups"),
  bind: document.querySelector("#bind-keys"),
  status: document.querySelector("#status"),
  dockStatus: document.querySelector("#dock-status"),
  now: document.querySelector("#now-playing"),
  selectedSymbol: document.querySelector("#selected-symbol"),
  selectedRoman: document.querySelector("#selected-roman"),
};

function activeLane() {
  return session.lanes[session.activeLane];
}

function persist() {
  saveSession(storage, session);
}

function setStatus(message) {
  els.status.textContent = message;
  if (els.dockStatus) els.dockStatus.textContent = message;
}

function voicedNotes(chord, previousNotes) {
  const inversion = session.inversion === "auto" ? "auto" : Number(session.inversion);
  return voiceChord(chord, previousNotes, session.voicing, previousNotes ? inversion : (inversion === "auto" ? 0 : inversion));
}

function laneSteps() {
  const steps = [];
  let previous = null;
  for (const entry of activeLane().chords) {
    const chord = buildChord(entry.rootPc, entry.quality, session.key, entry.roman);
    chord.symbol = entry.symbol || chord.symbol;
    const notes = voicedNotes(chord, previous);
    const bass = session.bass ? bassNote(chord, notes) : null;
    steps.push({ chord, notes: bass == null ? notes : [bass, ...notes], bass, beats: entry.beats || 4 });
    previous = notes;
  }
  return steps;
}

function rememberChord(chord) {
  return {
    symbol: chord.symbol,
    rootPc: chord.rootPc,
    rootName: chord.rootName,
    quality: chord.quality,
    roman: chord.roman || "",
    beats: 4,
  };
}

async function hear(chord) {
  selected = chord;
  const notes = voicedNotes(chord, null);
  const bass = session.bass ? bassNote(chord, notes) : null;
  await playChord(bass == null ? notes : [bass, ...notes], 1.15, { pattern: session.pattern, bass });
  els.now.textContent = chord.symbol;
  setStatus(`${chord.symbol} ${chord.roman ? "· " + chord.roman : ""}`.trim());
  renderSelected();
  renderMap();
}

function rememberLane() {
  undoStack.push(JSON.stringify(activeLane().chords));
  if (undoStack.length > 40) undoStack.shift();
}

function addChord(chord) {
  rememberLane();
  activeLane().chords.push(rememberChord(chord));
  persist();
  render();
  setStatus(`Added ${chord.symbol} to ${activeLane().name}.`);
}

function fillSelect(select, items, valueKey, labelKey, current) {
  select.innerHTML = "";
  for (const item of items) {
    const option = document.createElement("option");
    option.value = item[valueKey] ?? item;
    option.textContent = item[labelKey] ?? item;
    select.append(option);
  }
  select.value = current;
}

function renderChips(container, items, current, onPick) {
  container.innerHTML = "";
  for (const item of items) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `chip${item.id === current ? " is-on" : ""}`;
    button.textContent = item.label;
    button.addEventListener("click", () => onPick(item.id));
    container.append(button);
  }
}

function renderSelected() {
  els.selectedSymbol.textContent = selected ? selected.symbol : "—";
  els.selectedRoman.textContent = selected?.roman || "";
}

const MAP_SLOTS = {
  core: [[3, 3]],
  inner: [[2, 3], [2, 4], [3, 4], [4, 4], [4, 3], [4, 2], [3, 2], [2, 2]],
  outer: [[1, 3], [1, 5], [3, 5], [5, 5], [5, 3], [5, 1], [3, 1], [1, 1], [1, 2], [1, 4], [2, 5], [4, 5], [5, 4], [5, 2], [4, 1], [2, 1]],
};

function renderMap() {
  const nodes = chordMap(session.genreId, session.moodId, session.key, session.scaleId, session.color);
  const used = { core: 0, inner: 0, outer: 0 };
  els.map.innerHTML = "";
  for (const node of nodes) {
    const slots = MAP_SLOTS[node.ring] || MAP_SLOTS.outer;
    const slot = slots[used[node.ring] % slots.length];
    used[node.ring] += 1;
    const button = document.createElement("button");
    button.type = "button";
    button.className = `chord-node ${node.ring}${selected?.symbol === node.chord.symbol ? " is-on" : ""}`;
    button.style.gridRow = String(slot[0]);
    button.style.gridColumn = String(slot[1]);
    button.textContent = node.chord.symbol;
    button.title = node.chord.roman || node.chord.symbol;
    button.addEventListener("click", () => hear(node.chord));
    els.map.append(button);
  }
}

function renderLanes() {
  els.lanes.innerHTML = "";
  session.lanes.forEach((lane, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `lane-chip${index === session.activeLane ? " is-on" : ""}`;
    button.textContent = `${lane.name} · ${lane.chords.length}`;
    button.addEventListener("click", () => {
      session.activeLane = index;
      persist();
      render();
    });
    els.lanes.append(button);
  });
}

function renderProgression() {
  const chords = activeLane().chords;
  els.progression.innerHTML = "";
  els.empty.hidden = chords.length > 0;
  chords.forEach((entry, index) => {
    const item = document.createElement("li");
    item.className = `step${playingIndex === index ? " is-playing" : ""}`;
    item.innerHTML = `
      <span class="meta">${index + 1}</span>
      <div>
        <strong>${entry.symbol}</strong>
        <div class="meta">${entry.roman || "Chord"} · ${entry.beats} beats</div>
      </div>
    `;
    const actions = document.createElement("div");
    actions.className = "step-actions";
    const buttons = [
      ["Play", () => hear(buildChord(entry.rootPc, entry.quality, session.key, entry.roman))],
      ["◀", () => moveChord(index, -1)],
      ["▶", () => moveChord(index, 1)],
      [`${entry.beats} beats`, () => toggleBeats(index)],
      ["Remove", () => removeChord(index)],
    ];
    for (const [label, handler] of buttons) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.addEventListener("click", handler);
      actions.append(button);
    }
    item.append(actions);
    els.progression.append(item);
  });
}

function moveChord(index, direction) {
  const chords = activeLane().chords;
  const next = index + direction;
  if (next < 0 || next >= chords.length) return;
  rememberLane();
  [chords[index], chords[next]] = [chords[next], chords[index]];
  persist();
  renderProgression();
}

function toggleBeats(index) {
  rememberLane();
  const entry = activeLane().chords[index];
  entry.beats = entry.beats === 4 ? 2 : entry.beats === 2 ? 8 : 4;
  persist();
  renderProgression();
}

function removeChord(index) {
  rememberLane();
  activeLane().chords.splice(index, 1);
  persist();
  render();
}

function renderSuggest() {
  const lane = activeLane().chords;
  const last = lane.length
    ? buildChord(lane[lane.length - 1].rootPc, lane[lane.length - 1].quality, session.key, lane[lane.length - 1].roman)
    : diatonicChords(session.key, session.scaleId, session.color)[0];
  const groups = [
    ["diatonic", "Diatonic"],
    ["borrowed", "Borrowed"],
    ["adventurous", "Adventurous"],
  ];
  const suggestions = suggestChords(session.key, session.scaleId, last, session.color);
  els.suggest.innerHTML = "";
  for (const [tier, label] of groups) {
    const group = document.createElement("div");
    group.className = "suggest-group";
    group.innerHTML = `<h3>${label}</h3>`;
    const list = document.createElement("div");
    list.className = "suggest-list";
    for (const chord of suggestions.filter((item) => item.tier === tier).slice(0, 6)) {
      const row = document.createElement("div");
      row.className = "suggest-item";
      const hearButton = document.createElement("button");
      hearButton.type = "button";
      hearButton.className = "suggest-hear";
      hearButton.innerHTML = `<span><strong>${chord.symbol}</strong> <span class="meta">${chord.roman}</span></span><span class="meta">${chord.reason}</span>`;
      hearButton.addEventListener("click", () => hear(chord));
      const addButton = document.createElement("button");
      addButton.type = "button";
      addButton.textContent = "Add";
      addButton.addEventListener("click", () => addChord(chord));
      row.append(hearButton, addButton);
      list.append(row);
    }
    group.append(list);
    els.suggest.append(group);
  }
}

function currentBind() {
  return bindPalette(session.genreId, session.moodId, session.key, session.scaleId, session.color);
}

function renderBind() {
  const palette = currentBind();
  els.bind.innerHTML = "";
  palette.forEach((chord, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "bind-key";
    button.innerHTML = `<b>${BIND_KEYS[index].toUpperCase()}</b>${chord.symbol}`;
    button.addEventListener("click", () => hear(chord));
    els.bind.append(button);
  });
}

function render() {
  fillSelect(els.key, KEYS.map((key) => ({ id: key, label: key })), "id", "label", session.key);
  fillSelect(els.scale, SCALES, "id", "label", session.scaleId);
  els.tempo.value = String(session.tempo);
  els.color.value = session.color;
  els.voicing.value = session.voicing;
  const pattern = document.querySelector("#pattern-select");
  const bass = document.querySelector("#bass-toggle");
  const loop = document.querySelector("#loop-toggle");
  if (pattern) pattern.value = session.pattern;
  if (bass) bass.checked = session.bass;
  if (loop) loop.checked = session.loop;
  const line = document.querySelector("#progression-text");
  if (line) {
    const symbols = activeLane().chords.map((chord) => chord.symbol);
    line.textContent = symbols.length ? symbols.join(" – ") : "No chords yet.";
  }
  renderChips(els.genre, GENRES, session.genreId, (id) => { session.genreId = id; persist(); render(); });
  renderChips(els.mood, MOODS, session.moodId, (id) => { session.moodId = id; persist(); render(); });
  renderMap();
  renderLanes();
  renderProgression();
  renderSuggest();
  renderBind();
  renderSelected();
}

function isTypingTarget(target) {
  return target instanceof HTMLElement && (
    target.tagName === "INPUT" || target.tagName === "SELECT" || target.tagName === "TEXTAREA" || target.isContentEditable
  );
}

async function playLane() {
  const steps = laneSteps();
  if (!steps.length) {
    setStatus("This lane is empty. Add a chord before playing.");
    return;
  }
  setStatus(`Playing ${activeLane().name}.`);
  await playSequence(steps, session.tempo, (index) => {
    playingIndex = index;
    if (index >= 0) els.now.textContent = steps[index].chord.symbol;
    else {
      els.now.textContent = "Ready";
      setStatus("Playback finished.");
    }
    renderProgression();
  }, { pattern: session.pattern, loop: session.loop });
}

function exportMidi() {
  const steps = laneSteps();
  if (!steps.length) {
    setStatus("This lane is empty. Add a chord before exporting MIDI.");
    return;
  }
  const bytes = encodeMidi(steps, session.tempo);
  const blob = new Blob([bytes], { type: "audio/midi" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const scale = SCALES.find((item) => item.id === session.scaleId)?.label || "Major";
  link.href = url;
  link.download = midiFileName(session.key, scale);
  link.click();
  URL.revokeObjectURL(url);
  setStatus(`Exported ${steps.length} chords as MIDI.`);
}

function bindControls() {
  els.key.addEventListener("change", () => { session.key = els.key.value; selected = null; els.now.textContent = "Ready"; setStatus("Choose a chord to hear it."); persist(); render(); });
  els.scale.addEventListener("change", () => { session.scaleId = els.scale.value; selected = null; els.now.textContent = "Ready"; setStatus("Choose a chord to hear it."); persist(); render(); });
  els.tempo.addEventListener("change", () => {
    session.tempo = Math.min(180, Math.max(48, Number(els.tempo.value) || 96));
    persist();
    render();
  });
  els.color.addEventListener("change", () => { session.color = els.color.value; selected = null; els.now.textContent = "Ready"; setStatus("Choose a chord to hear it."); persist(); render(); });
  els.voicing.addEventListener("change", () => { session.voicing = els.voicing.value; persist(); render(); });
  document.querySelector("#play-btn").addEventListener("click", playLane);
  document.querySelector("#stop-btn").addEventListener("click", () => {
    stopPlayback();
    playingIndex = -1;
    els.now.textContent = "Ready";
    setStatus("Stopped.");
    renderProgression();
  });
  document.querySelector("#export-btn").addEventListener("click", exportMidi);
  document.querySelector("#add-selected").addEventListener("click", () => {
    if (!selected) {
      setStatus("Select a chord before adding it.");
      return;
    }
    addChord(selected);
  });
  document.querySelector("#pattern-select").addEventListener("change", (event) => {
    session.pattern = event.target.value;
    persist();
  });
  document.querySelector("#bass-toggle").addEventListener("change", (event) => {
    session.bass = event.target.checked;
    persist();
  });
  document.querySelector("#loop-toggle").addEventListener("change", (event) => {
    session.loop = event.target.checked;
    persist();
  });
  document.querySelector("#undo-btn").addEventListener("click", () => {
    const previous = undoStack.pop();
    if (!previous) {
      setStatus("Nothing to undo.");
      return;
    }
    activeLane().chords = JSON.parse(previous);
    persist();
    render();
    setStatus("Undid the last lane change.");
  });
  document.querySelector("#copy-btn").addEventListener("click", async () => {
    const symbols = activeLane().chords.map((chord) => chord.symbol);
    if (!symbols.length) {
      setStatus("This lane is empty. Add a chord before copying.");
      return;
    }
    const text = `${session.key} ${SCALES.find((item) => item.id === session.scaleId)?.label || ""}: ${symbols.join(" – ")}`;
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied the progression.");
    } catch {
      setStatus(text);
    }
  });
  const transpose = (amount) => {
    if (!activeLane().chords.length) {
      setStatus("This lane is empty. Add a chord before transposing.");
      return;
    }
    rememberLane();
    activeLane().chords = activeLane().chords.map((entry) => {
      const chord = buildChord(entry.rootPc + amount, entry.quality, session.key, entry.roman);
      return { ...rememberChord(chord), beats: entry.beats };
    });
    persist();
    render();
    setStatus(`Transposed ${activeLane().name}.`);
  };
  document.querySelector("#transpose-down").addEventListener("click", () => transpose(-1));
  document.querySelector("#transpose-up").addEventListener("click", () => transpose(1));
  document.querySelector("#clear-btn").addEventListener("click", () => {
    rememberLane();
    activeLane().chords = [];
    persist();
    render();
    setStatus(`${activeLane().name} cleared.`);
  });
  document.querySelector("#starter-btn").addEventListener("click", () => {
    rememberLane();
    const starter = starterProgression(session.genreId, session.moodId, session.key, session.scaleId, session.color);
    activeLane().chords = starter.map(rememberChord);
    persist();
    render();
    setStatus(`Loaded a ${session.moodId} starter into ${activeLane().name}.`);
  });
  window.addEventListener("keydown", (event) => {
    if (isTypingTarget(event.target) || event.metaKey || event.ctrlKey || event.altKey) return;
    const index = BIND_KEYS.indexOf(event.key.toLowerCase());
    if (index === -1) return;
    const chord = currentBind()[index];
    if (!chord) return;
    event.preventDefault();
    hear(chord);
  });
}

bindControls();
render();
