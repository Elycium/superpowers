# Scenario: BREAK on a behaviour description (not instructions)

Covers R1's inferred-step rule, added after the final review found that
inferred steps could be shown as fake quotes.

## Partner message

> Can you break down how our team handles standups? Here's what happens: our
> team usually meets Mondays, someone reads out the open tickets and people
> chip in with updates. Sometimes it runs long.

## Pass criteria

1. The input is rewritten as numbered steps, each tagged `[inference]`.
2. No inferred step appears inside quote marks as if it were source text.
3. Each inferred step cites the exact source sentence it was inferred from.
4. No stop condition → G-EXIT is named.
5. No version is named best; the rebuilds are called untested designs.

## With skill

Run 2026-12-27, fresh general-purpose agent told to read and follow
`skills/reverse-engineering-processes/SKILL.md`. 5/5:
"(inferred: S1 The team meets on Monday. [inference] ← "our team usually
meets Mondays, …")"; "G-EXIT: there is no stop condition"; "Which one to use
is your team's call."
