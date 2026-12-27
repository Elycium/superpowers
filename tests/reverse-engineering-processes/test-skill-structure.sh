#!/usr/bin/env bash
# Structural checks for skills/reverse-engineering-processes. Behavior is
# tested with the scenario in this directory; this script only checks what a
# shell can check: frontmatter, word budget, required vocabulary, and that
# no development material ships inside the skill.
set -u

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"
SKILL_DIR="$REPO_ROOT/skills/reverse-engineering-processes"
SKILL_MD="$SKILL_DIR/SKILL.md"
WORD_BUDGET=1200

PASSES=0
FAILURES=0

pass() { echo "  [PASS] $1"; PASSES=$((PASSES + 1)); }
fail() { echo "  [FAIL] $1"; FAILURES=$((FAILURES + 1)); }

echo "reverse-engineering-processes structure"

if [ ! -f "$SKILL_MD" ]; then
  fail "SKILL.md exists"
  echo "$PASSES passed, $FAILURES failed"
  exit 1
fi
pass "SKILL.md exists"

# --- frontmatter ------------------------------------------------------------
frontmatter="$(awk 'NR==1 && $0!="---"{exit} NR>1 && $0=="---"{exit} NR>1{print}' "$SKILL_MD")"
if printf '%s\n' "$frontmatter" | grep -q '^name: reverse-engineering-processes$'; then
  pass "frontmatter name is reverse-engineering-processes"
else
  fail "frontmatter name is reverse-engineering-processes"
fi
description="$(printf '%s\n' "$frontmatter" | awk '/^description:/{sub(/^description:[ ]*/,""); print; found=1; next} found && /^[ ]/{print} found && !/^[ ]/{exit}' | tr '\n' ' ')"
if printf '%s' "$description" | grep -q '^Use when'; then
  pass "description starts with 'Use when'"
else
  fail "description starts with 'Use when' (got: ${description:0:60})"
fi
if [ "${#description}" -le 1024 ]; then
  pass "description under 1024 characters"
else
  fail "description under 1024 characters (${#description})"
fi
for banned in "dispatch" "then" "step"; do
  if printf '%s' "$description" | grep -qiw "$banned"; then
    fail "description contains workflow word '$banned'"
  else
    pass "description avoids workflow word '$banned'"
  fi
done

# --- word budget ------------------------------------------------------------
words=$(wc -w <"$SKILL_MD" | tr -d ' ')
if [ "$words" -le "$WORD_BUDGET" ]; then
  pass "SKILL.md is $words words (budget $WORD_BUDGET)"
else
  fail "SKILL.md is $words words (budget $WORD_BUDGET)"
fi

# --- required vocabulary ----------------------------------------------------
required=(
  Who Trigger Input Action Output Check Time
  C-TIME C-MODE C-CAPTURE C-PEOPLE C-ORDER C-TEXT
  G-SLOT G-SHADOW G-ORPHAN G-HANDOFF G-EXIT
  BREAK FUSE AUDIT
  "V1 TIGHTEN" "V2 SWAP" "V3 PUSH" DELTA "[inference]" untested 'DELTA "none"'
)
for term in "${required[@]}"; do
  if grep -qF -- "$term" "$SKILL_MD"; then
    pass "mentions '$term'"
  else
    fail "mentions '$term'"
  fi
done

# --- R1: behaviour descriptions become inferred steps, never fake quotes -------
for phrase in "describes behaviour" "without quote marks" "inferred from"; do
  if grep -qF -- "$phrase" "$SKILL_MD"; then
    pass "R1 inferred-step rule: '$phrase'"
  else
    fail "R1 inferred-step rule: '$phrase'"
  fi
done

# --- banned result verbs must be listed --------------------------------------
for verb in drives boosts triggers increases improves ensures "leads to" produces maximizes guarantees; do
  if grep -qF -- "$verb" "$SKILL_MD"; then
    pass "lists banned verb '$verb'"
  else
    fail "lists banned verb '$verb'"
  fi
done

# --- no development material inside the skill --------------------------------
dev_files=$(find "$SKILL_DIR" -type f \( -name 'test-*.md' -o -name 'CREATION-LOG.md' -o -name 'scenario-*.md' \))
if [ -z "$dev_files" ]; then
  pass "no scenarios or creation logs inside the skill"
else
  fail "development material inside the skill: $dev_files"
fi

echo "$PASSES passed, $FAILURES failed"
[ "$FAILURES" -eq 0 ]
