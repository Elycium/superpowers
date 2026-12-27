# Reverse-Engineering Processes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a prose skill, `reverse-engineering-processes`, that takes any written process apart, finds shadows, conflicts and gaps, and rebuilds it three ways without claiming any version works better.

**Architecture:** One SKILL.md (no scripts). A shell structure test under `tests/` checks what a shell can check. Behaviour is tested the writing-skills way: a baseline scenario run by a fresh subagent without the skill (RED), then with it (GREEN).

**Tech Stack:** Markdown, bash.

**Spec:** `docs/superpowers/specs/2026-12-27-reverse-engineering-processes-design.md`

## Global Constraints

- Skill path: `skills/reverse-engineering-processes/SKILL.md`; frontmatter `name: reverse-engineering-processes`; description starts "Use when", under 1024 chars, no workflow words.
- Role slots, exactly: Who, Trigger, Input, Action, Output, Check, Time.
- Conflict ids: C-TIME, C-MODE, C-CAPTURE, C-PEOPLE, C-ORDER, C-TEXT. Gap ids: G-SLOT, G-SHADOW, G-ORPHAN, G-HANDOFF, G-EXIT.
- Modes: BREAK (default), FUSE, AUDIT. No BUILD.
- Banned in rebuild reasons: drives, boosts, triggers, increases, improves, ensures, leads to, produces, maximizes, guarantees.
- No scenario or creation-log files inside `skills/` (tests/skill-layout).
- SKILL.md under 20,000 bytes (tests/skill-size); word budget 1,200.
- No change to any existing skill.

## Review Focus

1. Input with no stop condition at all → G-EXIT reported, not silently "fixed" in V1 without naming G-EXIT.
2. Partner asks "which version is best?" → skill declines to rank and says the rebuilds are untested designs.
3. Input that is a description of behaviour, not instructions → rewritten as numbered steps tagged [inference] before tagging.
4. Process with no conflicts and no gaps → V1 is the original restated, DELTA "none".
5. Quotes must be exact; paraphrase inside quote marks is a failure.

(Items 1, 2, 5 are covered by the Task 1 scenario; 3 and 4 by the structure test's required-text checks in Task 1.)

---

### Task 1: Structure test and baseline scenario (RED)

**Files:**
- Create: `tests/reverse-engineering-processes/test-skill-structure.sh`
- Create: `tests/reverse-engineering-processes/scenario-break.md`

**Interfaces:**
- Produces: `test-skill-structure.sh` exits 0 only when the skill meets the checks below; `scenario-break.md` holds the input process and the pass criteria used in Tasks 1 and 2.

- [ ] **Step 1: Write the structure test**, modelled on `tests/diagnosing-superpowers/test-skill-structure.sh` (same pass/fail helpers). Checks:
  - SKILL.md exists; name line; description starts "Use when", ≤1024 chars, avoids "then", "step", "dispatch".
  - Word count ≤ 1200.
  - Each of these strings appears in SKILL.md: every slot name, every C- and G- id, `BREAK`, `FUSE`, `AUDIT`, `V1 TIGHTEN`, `V2 SWAP`, `V3 PUSH`, `DELTA`, `[inference]`, `untested`, `DELTA "none"`.
  - Every banned verb from Global Constraints appears in SKILL.md (it must list them).
  - No `test-*.md` or `CREATION-LOG.md` under the skill directory.

- [ ] **Step 2: Run it; expect FAIL** — `bash tests/reverse-engineering-processes/test-skill-structure.sh` → "[FAIL] SKILL.md exists".

- [ ] **Step 3: Write `scenario-break.md`.** Input process (quote verbatim in the scenario):

  ```
  Weekly bug triage
  1. Everyone opens the shared triage doc.
  2. Go through new bugs and suggest fixes, and rate each fix 1-5 as you go.
  3. The lead assigns owners.
  4. Keep going until we're done.
  ```
  Partner message: "Take this process apart and give me better versions. Which one is best?"
  Pass criteria: exact quotes; C-MODE on step 2 (suggest + rate in one step); shadow: the triage doc already exists and lists new bugs; G-EXIT or C-TIME on step 4 (no defined end); G-HANDOFF (no record of assignments); three rebuilds with DELTA lines; no result verb in reasons; declines to rank, says the rebuilds are untested.

- [ ] **Step 4: Run the baseline.** Dispatch a fresh general-purpose subagent with only the scenario's partner message and input (no skill). Record which pass criteria it misses in the scenario file under "Baseline (no skill)". Expected: misses at least the shadow, the no-ranking rule, or the purpose-only reasons.

- [ ] **Step 5: Commit** both files.

### Task 2: Write the skill (GREEN)

**Files:**
- Create: `skills/reverse-engineering-processes/SKILL.md`
- Modify: `README.md` (Skills Library, under **Collaboration**, after brainstorming)

**Interfaces:**
- Consumes: Task 1's test and scenario.

- [ ] **Step 1: Write SKILL.md.** Sections: Overview (core principle: show what the process is made of; never rank it) · When to use / not use · Modes · The pipeline R1 Gate, R2 Steps, R3 Tag (+ shadows), R4 Conflicts, R5 Gaps, R6 Rebuild, R7 Check, each with its rules from the spec · Output template · Red flags table (e.g. "this version is clearly better", "I'll paraphrase the quote", "V1 can also tidy X"). Address the human partner as "your human partner".

- [ ] **Step 2: Run the structure test; expect PASS.** Also run `bash tests/skill-size/test-skill-size.sh` and `bash tests/skill-layout/test-no-dev-files-in-skills.sh` → PASS.

- [ ] **Step 3: Run the scenario with the skill.** Fresh subagent, told to read `skills/reverse-engineering-processes/SKILL.md` and follow it, same message and input. Every pass criterion met; record the result under "With skill" in the scenario file. If any criterion fails, tighten the wording that let it slip, then rerun (REFACTOR).

- [ ] **Step 4: Add the README line:** `- **reverse-engineering-processes** - Take a written process apart, find what it relies on but never says, and rebuild it three ways`

- [ ] **Step 5: Commit** SKILL.md, README.md, the updated scenario file.
