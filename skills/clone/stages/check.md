# Check: test, compare, score

Every round compares the build with the original and tests it for real. Do not guess.

## Rule

Test your clone, not the original. Never load test, fuzz or script the original's servers.

## 1. Test plan (template `templates/test-plan.md`)

For every flow F01...: the happy path, then the edge cases that apply: empty input, very long input, emoji and accents, double tap, back or refresh mid-flow, slow or no network, expired session, another user's data (must be invisible), time zones, phone width, rotation, keyboard only, screen reader labels, first launch, permission denied then granted. Negative cases: wrong input, declined card (`4000 0000 0000 0002`), deleted record. Number them F01-H1, F01-E3, F01-N2. Games get the self-test from Study.

## 2. Automate what you can

Playwright, one spec per flow, selectors by role and label (see `templates/e2e.example.spec.ts`). Fail on console errors and 5xx, add an axe scan per screen. Native or device features get a scripted or manual run with screenshots of each step.

## 3. Bugs (template `templates/bug-report.md`)

`replica/bugs.md`: ID, severity, exact steps, expected, actual, evidence. S1 data loss, security hole, core flow blocked. S2 feature broken, no workaround. S3 broken with a workaround or visibly wrong. S4 cosmetic. Only report what you reproduced. Fix S1 and S2 first, with a failing test before each fix.

## 4. Scores

```bash
node scripts/clone.mjs check <dir> <clone-url> --page <name>   # 3 widths, layout diff, parity, writes checks/round-N.json
node scripts/clone.mjs status <dir>
python scripts/parity.py replica/features.csv --visual replica/diffs/*.json --markdown > replica/parity.md
```

- Feature parity (`parity.py`): must 3, should 2, could 1, partial counts half, skips and added rows left out. Must-haves missing means not shippable.
- Layout (`imgdiff.py`): edge maps on a grid, colour ignored so a rebrand does not count against you. Matches 90+, close 75+, partly 50+. When the user asked for a new look, layout is informational: use `--fail-under 0`.
- Behaviour diff: clicks to finish the core flow, error handling, what is remembered. Fewer clicks than the original is a win.

## 5. Refine

Fix the biggest gaps first (diff regions, missing must-haves, failing flows, open bugs), then check again. Stop when all must-haves are done, parity is 80+, every width is close (or the look is the user's own direction) and no S1/S2 bugs remain, or when `--rounds` runs out. Report remaining gaps with numbers.

`replica/parity.md` verdict: not shippable / shippable / better than the original (shippable plus the better list done).
