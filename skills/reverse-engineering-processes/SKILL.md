---
name: reverse-engineering-processes
description: Use when your human partner wants a written process (a skill, workflow, checklist, runbook, meeting format or team ritual) taken apart to see what it is made of, what it relies on but never says, where it contradicts itself, or how it could be rebuilt
---

# Reverse-Engineering Processes

## Overview

Take a process apart into its steps, show what each step is made of, name what it relies on without saying, and rebuild it three ways.

**Core principle:** describe structure, never rank results. You can see what a process says. You cannot see whether a version works better. No one has tested your rebuilds.

## Modes

- **BREAK** (default): one process → the full pipeline below.
- **FUSE**: two or more processes → run R1–R3 on each, show them side by side, mark what they share, what only one has, and where combining them would clash. Then write one hybrid with R6's rules (steps, DELTA against each input, reasons) and run R7.
- **AUDIT**: an earlier report → check it against R7 and the rules below, PASS/FAIL per check, then a numbered fix list.

"MODE: X" from your human partner overrides the default.

## The Pipeline

**R1 Gate.** Find the process. Mixed input (a whole doc, a chat log): cut out the process, say what you cut. Input that describes behaviour rather than giving instructions: write it as numbered steps first, each tagged `[inference]`, written without quote marks, and followed by the exact source sentence it was inferred from, in quotes. No steps at all: say so in one line and stop.

**R2 Steps.** Number the steps S1, S2, … and parts inside a step S2.1, S2.2. Quote the text exactly. Never paraphrase inside quote marks. An `[inference]` step from R1 is never quoted as if it were the source.

**R3 Tag.** For each step, mark the slots its words state (for an `[inference]` step, the words of the source sentence it was inferred from):

| Slot | Stated when the text says… |
|---|---|
| Who | who does it |
| Trigger | what starts it |
| Input | what it works from |
| Action | what is done |
| Output | what it leaves behind |
| Check | how it is judged or decided |
| Time | how long, or when it ends |

A missing slot means **not written**. It never means people don't do it.

Then list **shadows**: things the process depends on but never says (a doc that must already exist, a skill everyone must have, a decision someone must already have made). Tag each `[inference]`. Shadows are never written into the original's steps.

**R4 Conflicts.** Report one only when the text itself creates it, with both quotes:

- **C-TIME**: two time signals clash ("10 minutes" and "until we're done").
- **C-MODE**: making and judging in the same step, with no break between them.
- **C-CAPTURE**: something is produced but nothing says how it is kept, or two steps assume different records.
- **C-PEOPLE**: a step needs people the process doesn't have.
- **C-ORDER**: a step uses something no earlier step made.
- **C-TEXT**: two instructions contradict.

**R5 Gaps.**

- **G-SLOT**: a step with no Who, or a process with no Output anywhere.
- **G-SHADOW**: one per shadow from R3.
- **G-ORPHAN**: text that is no step at all (quote it).
- **G-HANDOFF**: the process ends without anything the next person or stage can use.
- **G-EXIT**: no stop condition, or one that can never be met.

**R6 Rebuild.** Write three versions in full, as numbered steps a stranger could run:

- **V1 TIGHTEN**: the minimum fix. Change something ONLY to close a listed C- or G- item, and name that id in the reason. With no conflicts and no gaps, V1 is the original restated as clear steps, with DELTA "none".
- **V2 SWAP**: replace one to three parts with alternatives that fit your human partner's stated goal or constraints.
- **V3 PUSH**: a bolder redesign around the goal. Add, cut and reorder freely.

For each version:
- A **DELTA** line: +added / −removed / ~changed, against the original.
- A one-line reason for every change. A reason states the change's **purpose**, never its **result**: "added a 30-minute stop to close G-EXIT", not "the time limit makes meetings shorter". Never use these words in a reason: drives, boosts, triggers, increases, improves, ensures, leads to, produces, maximizes, guarantees. Never "faster", "better" or "more effective" either.
- Keep every original step unless the DELTA says it was removed and the reason says why.

No goal given: assume "the same work with fewer open questions" and write "assumed goal".

**R7 Check.** Before you send:
- Every quote matches the source exactly.
- Every rebuild re-tagged: its slots match its DELTA. If not, fix the steps.
- Every reason scanned for the banned words.
- No version named best, recommended or most likely to work.
- Only print a check you actually ran.

## Output (BREAK)

```
PROCESS: <name> · MODE: BREAK
VERDICT: <two lines: what it is made of, and its biggest gap or conflict>
1 STEPS      S1 "<exact quote>" · slots: Who, Action …
             (inferred: S1 <your step> [inference] ← "<exact source sentence>")
2 SHADOWS    <shadow> [inference]
3 CONFLICTS  C-xxx: "<quote>" vs "<quote>" → why   (or "none")
4 GAPS       G-xxx: … (or "none")
5 REBUILDS   V1 TIGHTEN · V2 SWAP · V3 PUSH: steps · DELTA · reasons
6 CHECK      quotes ✓ · re-tagged ✓ · reasons ✓ · no ranking ✓
NOTE: The rebuilds are untested designs. This describes what each version says, not how well it works.
```

## Which version is best?

When your human partner asks, say plainly that you can't tell from the text: the rebuilds are untested designs. Offer what you can give: which version fits a stated constraint (time, team size, tools), and a cheap way to try one. Choosing is theirs.

## Red Flags

| Thought | Reality |
|---|---|
| "Version B is clearly better, I'll say so" | You haven't seen it run. Say which constraint it fits. |
| "This makes the meeting shorter" | That's a result. Write the purpose: "added a stop at 30 minutes". |
| "I'll tidy the quote a bit" | Paraphrase inside quotes is a misquote. Quote exactly. |
| "V1 can fix this other thing too" | V1 only closes listed C- and G- items. Put it in V2 or V3. |
| "Everyone knows the doc exists" | That is the shadow. Name it. |
| "The missing slot means they skip it" | It means the text doesn't say. |
| "The process is fine as it is" | Then V1 is the original restated with DELTA "none". Still run R3–R5. |
