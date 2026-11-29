# Clone

**Point it at any app. Get back your own, better version.**

An all-in-one agent skill. Give it an app, website, game or file and say what you want. It studies the original, plans something better, builds it, checks it against the original, then goes through every single part of the result until each one is properly finished.

[Install](INSTALL.md) · [How it works](#how-it-works) · [Made with it: Aka Vinyl](https://github.com/AkarshSharma2012/Aka-Vinyl)

## Tell your agent to install it

> Set up the Clone skill from https://github.com/AkarshSharma2012/clone-skill. Read INSTALL.md, use the installer for this host, keep my existing setup, and show me how to use it.

## Use it

```text
/clone https://example.com "Recreate this website"
/clone - "A snake game in Rust"
/clone ./MyApp.apk "Remake this, make it better and really customisable" --deep
clone the weather app on my phone, make it look like a brass barometer from an old ship
```

Plain words work, typos and all. It figures out the target, the goal, your wishes and the look you want, writes them down, and gets going.

| Option | What it does |
| --- | --- |
| `--plan-only` | stop after the plan so you can approve it |
| `--deep` | allow looking inside software you own (bundles, binaries, APKs). Default is clean room: only what a visitor can see |
| `--rounds N` | how many compare-and-fix rounds against the original (default 3) |
| `--polish N` | how many rounds of the detail loop (default 5) |
| `--stack <stack>` | pick the tech yourself |
| `--into <folder>` | keep working on an existing project |

## How it works

```text
Study  >  Plan  >  Build  >  Check  >  Detail loop  >  Ready
```

1. **Study.** Every screen and state, every flow, every part, the data model, and a feature list marked must, should or could. Screenshots of the original at phone, tablet and desktop width.
2. **Plan.** Reads what real users complain about in public reviews and turns it into a "better than the original" list. Picks the simplest stack that fits, then the design direction and tokens.
3. **Build.** App shell, then the core loop working end to end, then screen by screen with every state.
4. **Check.** Tests every flow, files real bug reports, and scores the clone: layout at three widths (colour-blind, so your own look does not count against you) and weighted feature parity.
5. **Detail loop.** Lists every part of the app, down to a single toggle, sound or empty state. Each part has to be designed for this app, have every state done, feel real, show real content, work when actually used, and look finished in a screenshot. It screenshots, scores, fixes and repeats until every part passes.
6. **Ready.** Tells you how to open it, the scores, what is better than the original, and what still differs.

The theme changes per app. The level of detail does not. The bar is [Aka Vinyl](https://github.com/AkarshSharma2012/Aka-Vinyl), a turntable app for whatever your phone is playing, built with this skill.

Phone apps ship like products: a GitHub repo whose CI builds a signed APK and publishes it on a GitHub Pages download page.

## What is inside

```text
skills/clone/
  SKILL.md        the method
  stages/         study, plan, build and check, step by step
  scripts/        clone.mjs (project, screenshots, checks), imgdiff.py, parity.py, contrast.py, reviews.py
  templates/      recon map, feature list, architecture, design tokens, test plan, bug report, e2e spec
```

Everything ships in the one folder. It does not call other skills. Optional extras are used when you already have them: [REA](https://github.com/morluto/rea) for `--deep`, the [Craft Anything](https://github.com/storytold/craft-anything) CLI, browser automation and Playwright.

## Needs

- An agent that loads skills (Claude Code, Codex, or any agent that can read a `SKILL.md`)
- Node 20+ for the project and screenshot helper
- Python 3 for the scoring tools (standard library only, nothing to install)
- Chrome or Edge for screenshots

## Responsible use

Use it on software you own or are allowed to study. Clean room is the default. It never bypasses logins, paywalls, DRM or anti-cheat, never uses someone else's account, never copies the original's code, logos, images or text, and never load-tests the original's servers. Your clone gets its own name and look before you publish it.

## Develop

```sh
npm test
npm run check
```

No dependencies. CI runs on Ubuntu, Windows and macOS.

MIT licensed. No analytics, accounts or telemetry.
