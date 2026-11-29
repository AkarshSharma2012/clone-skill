---
name: clone
description: >-
  /clone <target> "<what you want>": a self-contained, all-in-one version of Craft Anything (storytold/craft-anything) with its own stage guides, templates and tools.
  Point it at a website, desktop app, phone app, game or file, say what you want, and it runs
  Study > Build > Check > Ready: studies the original with real inspection tools (REA by morluto and,
  when installed, the Craft Anything CLI), plans its own gap analysis, stack and design, has the agent build a new project, checks
  it against the original at three screen widths plus feature parity, and refines until close. Then
  it makes it better than the original and runs the Akarsh detail loop (lists every part of the
  app and refines each one to Aka Vinyl-level detail, in whatever theme fits) until every part passes. Accepts plain words: "clone <app name> <what it is> make it
  better, customisable, look like ..." finds the app by name, honours the user's wishes and style
  direction, and builds for the user's OS. Use when the user says "/clone", "clone X", "clone this
  app", "remake X but better", "recreate this website/game", "build my own version of X", or
  "craft anything".
---

# /clone

The agent does what the Craft Anything app does, with no app needed. **/clone is one self-contained skill**: it carries its own method, stage guides, templates and tools, and does not hand off to other skills. Autopilot is the router that picks skills for other jobs. /clone is the all-in-one builder.

| In this folder | What it is |
|---|---|
| `SKILL.md` | the method: Study > Plan > Build > Check > Detail loop > Ready |
| `stages/study.md`, `plan.md`, `build.md`, `check.md` | the full how-to for each stage. Read each one when you reach it. |
| `scripts/clone.mjs` | project scaffold, three-width capture, reference images, check rounds, status |
| `scripts/imgdiff.py`, `parity.py` | layout diff (colour-blind) and weighted feature parity |
| `scripts/contrast.py` | WCAG contrast check on design tokens |
| `scripts/reviews.py`, `themes.json` | ranks real user reviews into themes for the "better" list |
| `templates/` | recon map, feature matrix, architecture, tokens, test plan, bug report, e2e spec |

Outside tools are optional engines, used directly when present: REA (`rea` MCP tools or `npx -y rea-agents@latest`) for Deep-mode evidence, the Craft Anything CLI, browser automation, Playwright. Never route back to Autopilot or Replica skills from here.

Paths below are relative to this skill folder. Run helpers with absolute paths, not the working directory. Use `python` or `py -3` on Windows and `python3` on macOS and Linux.

## Invocation

Plain words work, with or without the slash:

```
clone the weather app on my phone, make it better, really customisable, and make it look like a
brass barometer from an old ship
```

The structured form also works:

```
/clone <target> "<request>" [--deep] [--plan-only] [--rounds N] [--stack <stack>] [--into <folder>]
```

### Parse a plain-words request first

Read past typos and run-on wording, then write the parsed request to `replica/brief.md` and echo a 4-6 line summary before starting (do not wait for a reply unless something irreversible depends on it):

| Field | From the example above |
|---|---|
| **Target** (name, URL or path) | the phone's built-in weather app |
| **What it is** (the user's description, used to pick the right app) | shows the forecast for where you are |
| **Goal** | remake it, better |
| **Must-have wishes** | really customisable |
| **Look and feel** | a brass ship's barometer: engraved dial, glass, needle with weight |
| **Platform** | not stated, so the user's own OS (see Platform below) |

The user's wishes outrank parity. They become must-have rows in `features.csv` (`origin: user`) and the first items on the "better" list.

### Find a target given by name

When the target is a name, not a URL or path:
1. Search for the official listing: the developer's site, App Store, Google Play, Microsoft Store, Steam or the GitHub repo. Match it against the user's description so the right product is picked from similarly named apps.
2. Record the identity in `brief.md`: exact name, developer, platforms, store links and current version.
3. Ask only when two or more real candidates still fit the description. Otherwise state which one you picked and go on.
4. Study sources (clean room): store pages and screenshots, version history and release notes, the official site, demo videos, user reviews, and the user's own screenshots or install if they have one.

- `<target>`: URL, local app/install folder, `.exe`/`.app`/`.apk`/`.asar`, a file, screenshots, or `-` for none ("A snake game in Rust").
- `<request>`: what to make ("Recreate this website", "Recreate this game's gameplay in Rust", "Make the header blue").
- `--deep`: Deep mode (see below). Default is **Clean room**.
- `--plan-only`: stop after the plan for approval (Autopilot rule). Without it, running /clone with a build request **authorizes the build** the same way pressing Start does in the app.
- `--rounds N`: refine rounds in Check (default 3).
- `--polish N`: max rounds of the Akarsh detail loop in Step 4b (default 5). The loop stops early once every part passes.
- `--into <folder>`: continue or edit an existing project (`--continue-in` in the app). If the folder has files, ask once: edit it in place, or use them as material and build in `app/`.

If the user only says "/clone my app" with no target, ask which one. Never pick an example target yourself.

## Platform

Build for the user's own OS unless the request names another (the session's OS line says which). When the original lives on another platform (an iOS widget, a macOS menu-bar app), port the **behaviour** to the user's platform using its native APIs, and say so in `brief.md`. Examples: "now playing" means Windows media sessions (`GlobalSystemMediaTransportControlsSessionManager`) on Windows, MediaRemote/AppleScript or the Spotify/Apple Music APIs on macOS, and MPRIS on Linux. Widgets become an always-on-top mini player, a tray app or a desktop widget, whichever is native. Prefer a stack that can reach those APIs (Tauri, Electron, .NET/WinUI or Swift) over a plain web page when the app needs system access.

## Direction: when the user wants a new look

When the request describes a look ("minimal", "like a new iPod", "more professional"), the clone matches the original's **features and flows**, not its appearance:

- Write `replica/direction.md`: the user's words, then concrete design rules derived from them (materials, palette, type, motion, sound, density, signature details), then 2-3 reference products named only as inspiration. Hand it to the design step in `stages/plan.md` as the brief.
- "Modern machine that looks vintage" means: one precise material system (brushed aluminium or matte enamel, a single accent colour), real-feeling physical affordances (click wheel, tonearm, detents, spring physics), restrained typography, no skeuomorphic clutter, and a crisp 60fps motion that feels engineered.
- Layout scores against the original become **informational**: run `check` with `--fail-under 0`. The gates are feature parity, the flows, and a direction review (screenshot the clone and check each rule in `direction.md`).

### Customisable means a real settings system

When the user asks for customisation, plan it as a feature area, not a few toggles:
- Every visual choice is a theme token (colours, materials, record and label style, sleeve, tonearm, background, typography, motion speed, sounds). Ship 4-6 polished presets plus "Custom".
- A live-preview settings panel, plus import and export of themes as JSON files.
- Layout and behaviour options (size, always on top, click-through, what is shown, auto-hide when nothing plays, which player is the source).
- Settings persist and survive restarts. Defaults look finished with zero setup.

## Modes (same rules as the app)

- **Clean room (default)**: nothing inside the original is read, not its code, files or page source. Work only from what a visitor sees: screenshots, visible text, measured layout, colours, fonts, spacing, menus and dialogs opened, flows walked, public docs, store listings and user-supplied pictures. Refuse look-inside tools (REA decompilation, JS bundle analysis, `web_page_js_analyze`) and say `--deep` turns them on.
- **Deep (`--deep`)**: every tool, for the user's private use, on software they own or may examine. REA reads bundles, binaries and APKs, and watches the page at runtime. Still: never copy proprietary code, logos, photos or text into the build. Recreate behaviour from evidence and keep findings as specifications. Never bypass DRM, logins or anti-cheat.

Clean room is a rule about what the agent offers and refuses. It is not an OS sandbox.

## Step 0: set up the project

```bash
node scripts/clone.mjs init "~/Documents/Craft Anything/<name>" --target "<target>" --request "<request>" [--deep] [--stack <s>]
```

Default location: `~/Documents/Craft Anything/<short-name>`. Layout, compatible with Craft Anything's own project folders:

```
craft.json        request, target, mode, step, check rounds, history
replica/          recon.md, features.csv, screens/ (original), clone-screens/, diffs/, plan docs, parity.md
investigation/    REA / Craft Anything evidence exports, finding ledger (findings.md)
app/              the generated project
checks/           round-N.json per comparison
inbox/            Q<n>.md open questions (plain-words, with the default you will take)
```

Track the four steps in the todo tool. Update `craft.json` with `node scripts/clone.mjs step <dir> <study|plan|build|check|ready>`.

Optional engines, detected once (do not install without asking):
- `craft-anything-cli doctor`: if present, its tools (`web_site_capture`, `web_page_states_capture`, `web_snapshots_compare`, `web_pixels_compare`, `app_rebuild_claim_check`) may replace the helpers below. `craft-anything-cli rebuild` is the app's own pipeline. Do not delegate the whole job to it. The agent is the builder here.
- REA: if `rea` MCP tools are available use them; otherwise the CLI `npx -y rea-agents@latest <command> --json` run from a folder outside the project with absolute paths. Connect only when Deep mode needs it.

## Step 1: Study

Read `stages/study.md` and do it. Output: `replica/recon.md` (screens with every state, flows, parts and behaviour, data model), `replica/features.csv`, reference screenshots in `replica/screens/` (never shipped), and `investigation/findings.md`. Games and apps also get a behaviour spec with real numbers and a self-test the rebuild must pass.

Questions that are the user's to decide go in `inbox/Q<n>.md` with a default. Keep working on the default and do not block unless it is irreversible.

## Step 2: Plan

Read `stages/plan.md` and do it: the "better than the original" list from real user reviews, the simplest stack that fits, the design direction, tokens and component specs, then `replica/plan.md` with scope, acceptance criteria and the seed of the parts list.

With `--plan-only`: stop here, show the plan, and wait for approval. Otherwise continue.

## Step 3: Build

Read `stages/build.md` and do it: shell, vertical slice of the core loop, then screen by screen and part by part with every state, the backend only when the plan needs one, and real OS APIs for system features. When swarm workers are available, the one that studied a proprietary app should not also write the code. Fold in the "better" items once the must-haves work. Keep the run command or URL for Check.

## Step 4: Check and refine

Read `stages/check.md` and do it: test plan, automated and hands-on flow tests, bug reports, then the scores:

```bash
node scripts/clone.mjs check <dir> http://localhost:5173 --page home        # 3 widths, layout diff, parity
node scripts/clone.mjs status <dir>
```

`check` screenshots the clone at three widths, scores each against the original with `scripts/imgdiff.py` (colour-blind layout diff), runs `scripts/parity.py` on `replica/features.csv`, writes `checks/round-N.json`, and exits 1 while the weakest width is under the bar. Fix the biggest gaps first and check again until all must-haves are done, parity is 80+, widths are close (or informational when the look is the user's own) and no S1/S2 bugs remain, or `--rounds` runs out. Never claim a match the checks did not show. Write `replica/parity.md` with the verdict.

## Step 4b: Akarsh detail loop (always runs)

The look and theme change per app and come from the original and the user's request. What never changes is the **level of detail**: every single part gets crafted, not just the hero screen. The benchmark is [Aka Vinyl](https://github.com/AkarshSharma2012/Aka-Vinyl), where the record, label, tonearm, every key, the settings button, switches, toasts, the progress bar, the connect screen, sounds, haptics, tilt, gestures and even the "break" edge case were each designed, built, looked at and refined.

After parity passes (or rounds run out), loop until every part passes or `--polish` is used up.

**1. Parts list.** Write `replica/parts.md`: every visible and felt part of the app, down to the small ones. Screens, each control, each state (idle, active, pressed, latched, disabled, loading, empty, error, first run), icons, text, transitions, sounds, haptics, gestures, settings, onboarding, the install or download page, and the app icon. If the user would touch it, see it or hear it, it is a part. Aim for 30+ parts on a small app.

**2. Per-part bar.** Each part passes only when all of these are true:
- **Designed for this app.** Its look follows the app's chosen theme and the user's wishes. Nothing is left as a framework default, a flat placeholder colour, a stock icon or system-UI styling unless the theme calls for it.
- **Every state done.** Hover/press/active/disabled/loading/empty/error all look intentional, and on/off states are obvious at a glance.
- **Feels real.** It responds like the thing it represents: motion with weight, timing that feels right, feedback (sound, haptic, visual) where a real object would give it. Gestures do what a person would expect.
- **Real content.** It shows the user's real data, not lorem or demo filler, when real data exists.
- **Works for real.** Tested by actually using it (tap, drag, hold, rotate, resize, slow network, first launch), not just reading code. Nothing hidden blocks it.
- **Looks finished.** Seen in a screenshot at phone and desktop sizes, aligned, spaced and readable. Good enough to post.

**3. Each round:**
1. **Look and use.** Screenshot and exercise every part and state. Save to `checks/polish-N/`. Open and actually look at each image.
2. **Score.** In `checks/polish-N.md`, mark each part `pass` or `fail`, and for each fail name the exact problem ("Shuffle key has no latched state", "Toast is default grey box, not themed").
3. **Fix.** Worst and most visible first. Change only what failed.
4. **Repeat.** Stop when every part passes, or report the remaining fails honestly with the count (for example 41/44 parts).

**4. Always, regardless of theme:**
- Setup takes the fewest possible steps, links straight to the right settings, explains any stuck step in one line, rechecks on return, and never dead-ends (offer a demo).
- Ship it like a product: green builds, a real installable artifact or live URL, a clean download page, README and MIT licence when public. One commit per change, under the user's name, with no AI or Claude traces.
- Respect the user's time. Focused rounds, no redoing passing parts, stop immediately on "stop", give a percentage when asked for progress.

## House rules (always)

- **Every change is a commit.** `git init` the project at Step 0 and commit after each meaningful change (brief, recon, plan, each feature, each fix round, deploy config) with a short imperative message. Use the user's own git identity. Never pass `--no-verify`.
- **No AI traces.** No `Co-Authored-By`, `Generated with`, `Assisted-by`, AI labels, bot names, or AI credits in commits, PRs, code comments, READMEs, sites, app UI, `package.json` authors or release notes. Never commit agent folders (`.claude/`, `.codex/`, `.jcode/`, `.cursor/`) or session files. Add them to `.gitignore`.
- **Phone apps ship as a download page**: a GitHub repo with `.github/workflows/release.yml` that on push to `main` builds the web app, runs `npx cap sync android`, builds a **signed** release APK with a stable keystore from repo secrets (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`), and deploys `site/` plus the APK (and the web build under `app/` as a live demo) to GitHub Pages, writing `site/config.js` with the version and size. `versionCode` is the run number so updates install over the last. Generate the keystore once (`keytool` or `openssl pkcs12`), back it up outside the repo, set the secrets with `gh secret set`, and never commit it. The site has: hero, a big **Download for Android** button with version and size, install steps (allow unknown apps, Play Protect), and a footer saying it is an independent project not affiliated with the original.
- No local Android SDK is needed. CI builds the APK. Watch it with `gh run watch` and fix until green, then verify the Pages URL serves the APK.

## Step 5: Ready

`node scripts/clone.mjs step <dir> ready`. Then tell the user in plain words:
- how to open, play or preview it (URL, command or file), and the project folder
- the scores: layout per width, feature parity, the flows that passed, and the parts passed in the detail loop (for example 44/44 after 3 polish rounds)
- what is better than the original, and what still differs
- open `inbox/` questions

Follow-up requests ("make the header blue", "add a contact form") go back through Build > Check in the same folder (the app's `--continue-in`).

Branding, a launch page and deploying to a custom domain happen only when the user asks. Authentication, paid APIs, publishing and spending money stay under the user's control.

## Responsible use

Use only on software the user owns or may examine. Never bypass DRM, logins, paywalls or anti-cheat, and never use another person's account. Do not load-test or attack the original's servers. Keep captures polite (a few page loads). Keep observations, inferences and unknowns separate, and cite evidence for claims about how the original works.
