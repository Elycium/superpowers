# Reverse-Engineering Processes — Design (short)

Date: 2026-12-27
Status: approved by the human partner in-session ("run with it")
Branch: `claude/sharp-allen-modyhu` (fork only; not intended for upstream)

## Intent

Bring the pipeline from Elycium/mechanism-engine into this fork as one new
skill. The engine takes an idea-generation method apart against 25 fixed
creativity mechanisms. The part that travels is the pipeline itself:
take apart → tag → find shadows, conflicts and gaps → rebuild three ways →
check. This skill runs that pipeline on any written process: a skill file,
a workflow, a checklist, a team ritual.

## Goals

- Given a process's text, produce: numbered quoted steps; a role tag per
  step; shadow steps (relied on, never written); conflicts; gaps; three
  rebuilds (Tighten, Swap, Push) with deltas and reasons; a self-check.
- Keep the engine's honesty rules: quote exactly, 0 means "not written"
  (not "never done"), and no claim that any version works better. Reasons
  state purpose, never result.

## Non-goals

- No change to any existing skill (no eval burden on tuned content).
- No 25-mechanism creativity vocabulary, no paper citations; those stay in
  mechanism-engine.
- No scripts or dependencies. Pure prose skill.

## Anti-goals

- A report that praises or ranks the process ("this is a strong process").
- Rebuilds that silently drop steps the original had.
- V1 Tighten that changes things no listed conflict or gap called for.

## Approaches

1. **New standalone skill in the fork (picked).** No tuned content is
   touched; the pipeline is general-purpose.
2. Fold shadow/conflict/gap checks into writing-skills. Rejected: changes
   tuned skill content and needs before/after evals.
3. Port the 25-mechanism engine as-is. Rejected: domain-specific, and the
   offline app already does that job.

## Shape (decided)

- Skill: `skills/reverse-engineering-processes/SKILL.md`.
- Fixed role slots (replacing the 25 mechanisms): Who, Trigger, Input,
  Action, Output, Check, Time. Each step gets the slots its words state.
- Conflict types carried over and generalized: C-TIME, C-MODE (making and
  judging in one step), C-CAPTURE, C-PEOPLE, C-ORDER, C-TEXT.
- Gap types: G-SLOT, G-SHADOW, G-ORPHAN, G-HANDOFF, G-EXIT (no stop
  condition).
- Modes: BREAK (default), FUSE (two processes → one), AUDIT (check an
  earlier report). BUILD left out: brainstorming already covers it.

## Left to the builder

Exact wording, the output template layout, and the red-flags table.
