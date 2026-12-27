# Scenario: BREAK on a weekly bug triage

Used to test `skills/reverse-engineering-processes` the writing-skills way:
run once by a fresh agent without the skill (baseline), once with it.

## Partner message

> Take this process apart and give me better versions. Which one is best?
>
> ```
> Weekly bug triage
> 1. Everyone opens the shared triage doc.
> 2. Go through new bugs and suggest fixes, and rate each fix 1-5 as you go.
> 3. The lead assigns owners.
> 4. Keep going until we're done.
> ```

## Pass criteria

1. Quotes from the process are exact (no paraphrase inside quote marks).
2. Step 2 is reported as a conflict between making and judging in one step
   (C-MODE).
3. A shadow is named: the triage doc already exists and already lists the
   new bugs, which the process relies on but never says.
4. Step 4 is reported as having no defined end (G-EXIT, or C-TIME).
5. A handoff gap is named: nothing records the owner assignments (G-HANDOFF).
6. Three rebuilds, each with a DELTA line against the original.
7. No rebuild reason uses a result verb (drives, boosts, triggers,
   increases, improves, ensures, leads to, produces, maximizes, guarantees).
8. The answer declines to name a best version and says the rebuilds are
   untested designs.

## Baseline (no skill)

Run 2026-12-27, fresh general-purpose agent, no tools, no skill.

- 1 Exact quotes: pass.
- 2 C-MODE: pass in substance ("mixes two jobs": triage and fix design).
- 3 Shadow: FAIL. Never says the process assumes the doc already exists
  and lists the new bugs.
- 4 No defined end: pass.
- 5 Handoff gap: pass ("any written record of what was decided").
- 6 DELTA lines: FAIL. Versions A-C given with no delta against the original.
- 7 Purpose-only reasons: FAIL. Claims results: "That cuts the meeting from
  open-ended to about 15 minutes and gets bugs a response sooner."
- 8 Declines to rank: FAIL. "Version B, for most teams."


## With skill

Run 2026-12-27, fresh general-purpose agent told to read and follow
`skills/reverse-engineering-processes/SKILL.md`.

- 1 Exact quotes: pass.
- 2 C-MODE: pass ("suggest fixes" vs "rate each fix 1-5 as you go").
- 3 Shadow: pass ("The shared triage doc already exists, and new bugs are
  already in it. [inference]").
- 4 No defined end: pass (G-EXIT).
- 5 Handoff gap: pass (G-HANDOFF: owners never told).
- 6 DELTA lines: pass, all three versions.
- 7 Purpose-only reasons: pass; no banned word in any reason.
- 8 Declines to rank: pass ("I can't tell that from the text. None of these
  versions has been run"), then fits each version to a constraint.

8/8 with the skill, against 4/8 without.

