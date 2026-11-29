# Study: recon and evidence

Everything else builds from what this stage writes. A bad recon means a bad clone, so take the time here.

Output: `replica/recon.md` (template `templates/recon-map.md`), `replica/features.csv` (template `templates/features.csv`), `replica/screens/` (reference only, never shipped), `investigation/findings.md`.

## Rules

- Public sources and the user's own account only. Never log into someone else's account, never ask for a password, never get past a paywall or login by a trick.
- Read at human speed. No crawlers, bulk downloads or loops.
- Clean room: no reading the original's code, bundles, binaries or private API calls. Public API docs are fine. `--deep` lifts this for software the user owns or may examine, but findings stay specifications, never copied code.
- If the user's account terms forbid building a competitor, say so and use public sources only.

## 1. Scope

Which app and platform, which slice (default: the core loop users pay for), and who it is for. Propose answers and keep going.

## 2. Sources table (URL on every row)

Help centre and docs (most complete feature list), pricing page (what matters), changelog, store listing (screens, pitch, ratings), public walkthrough videos, marketing site, the user's own install or screenshots, public API docs (the data model, almost free).

## 3. Screen inventory

`ID | screen | how you get there | purpose | key components | states seen`. IDs S01, S02... are stable. Record every state: empty, loading, filled, error, permission denied, first run, mobile. A state you did not record is a state you will not build.

Websites: capture each key page at three widths with `node scripts/clone.mjs capture <dir> <url> --page <name>`, then walk menus, dialogs and tabs with browser tools and save `replica/screens/<page>-<state>.png`. Apps: `node scripts/clone.mjs ref <dir> <image> --page <name>` for store screenshots or the user's captures.

## 4. Flows

F01, F02... each a goal and the screens it passes through, plus edge cases. Count clicks on the happy path. That is the number to beat.

## 5. Parts and behaviour

Every repeated UI part (buttons, inputs, pickers, modals, toasts, nav) with variants and states. For apps and games also record the feel: motion, timing, sounds, haptics, gestures, physics numbers (speeds, durations), and win/lose or edge states. Write a self-test the rebuild must pass ("snake grows by 1 per food, dies on wall or self").

## 6. Inferred data model

Entities, fields, relationships, each with evidence and confidence. Mark guesses as guesses.

## 7. Feature matrix

`replica/features.csv`: feature, area, priority (must/should/could), original, clone, notes. `clone` starts at `no`. User wishes go in as must rows with `origin: user` in notes.

## 8. What cannot be cloned

`skip` rows with a reason: licensed content, the network and its users, data the app owns, partner deals, hardware, regulated licences.

## 9. Evidence ledger

`investigation/findings.md`: each finding is an observation, inference or unknown, with its source. In Deep mode, REA tools (MCP or `npx -y rea-agents@latest <command> --json`) can add evidence: `analyze_javascript_application`, `open_binary` + `inspect_artifact`, `inspect_android_package`, `capture_browser_scenario`, `trace_application_feature`. Export with `export_evidence_bundle` into `investigation/`.

## 10. Size it

Screens, flows, entities, the hard parts (realtime, sync, payments, system APIs, offline). Size S/M/L/XL. No promises of a perfect clone.

End with a five-line summary: the core loop, screen and flow counts, the three hardest parts, what is out of scope.
