# Install Clone

Look through the repository before running anything. Use a normal user shell, not administrator mode. The installer needs Node 20 or newer and downloads nothing.

```sh
git clone https://github.com/AkarshSharma2012/clone-skill.git
cd clone-skill
node scripts/install.mjs --host claude
```

Other hosts:

| Host | Command |
| --- | --- |
| Claude Code | `node scripts/install.mjs --host claude` (installs to `~/.claude/skills/clone`) |
| Codex | `node scripts/install.mjs --host codex` (installs to `~/.codex/skills/clone`) |
| Shared agents folder (jcode and others) | `node scripts/install.mjs --host agents` (installs to `~/.agents/skills/clone`) |
| Anything else | `node scripts/install.mjs --target <that host's skills folder>/clone` |

Install it once per host, not into several folders the same host reads. An existing install is never overwritten by accident. To update, pull the repository, look at what changed, then rerun with `--replace`. The old version is moved to `~/.clone-skill/backups` first, outside skill discovery.

Without Node, copy `skills/clone` into the host's skills folder by hand and keep every subfolder with it. If the host cannot install skills at all, ask the agent to read `skills/clone/SKILL.md` for the task.

For Claude Chat, zip the `skills/clone` folder so the archive root is `clone/SKILL.md` and upload it through the skills page. Uploading the skill does not give it local file access or connect any tools.

## Needs

- Python 3 for the scoring tools: `python` or `py -3` on Windows, `python3` on macOS and Linux. Standard library only.
- Chrome or Edge for screenshots. `clone.mjs` finds an installed one and runs it headless.
- Optional: [REA](https://github.com/morluto/rea) for `--deep`, the Craft Anything CLI, Playwright.

## First run

```text
/clone <app, site, game or file> "<what you want>"
```

Or just ask in plain words: **clone the weather app on my phone and make it better**. A project folder is created under `~/Documents/Craft Anything/<name>` with the brief, study notes, plan, the app, the check results and any open questions.

## Remove

Delete the installed `clone` folder. Nothing else was changed: no hooks, services, scheduled jobs, accounts or global settings.
