#!/usr/bin/env node
// /clone helper: project scaffold, three-width capture, and check (layout diff + parity).
// Standard library only. Uses an installed Chrome/Edge in headless mode for screenshots
// and the bundled Python tools in this folder (imgdiff.py, parity.py) for scoring.
//
//   node clone.mjs init    <project-dir> --target <url|path|-> --request "<text>" [--deep] [--stack <s>]
//   node clone.mjs capture <project-dir> <url> [--as original|clone] [--page <name>]
//   node clone.mjs check   <project-dir> <clone-url> [--page <name>] [--fail-under 75]
//   node clone.mjs ref     <project-dir> <image-url|path> [--page <name>]   (reference screenshots for apps)
//   node clone.mjs status  <project-dir>
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const HERE = dirname(fileURLToPath(import.meta.url));
const DIFF_DIR = HERE; // imgdiff.py and parity.py ship inside /clone
const WIDTHS = [
  { name: "mobile", w: 390, h: 844 },
  { name: "tablet", w: 768, h: 1024 },
  { name: "desktop", w: 1440, h: 900 },
];
const STEPS = ["study", "plan", "build", "check", "ready"];

function die(msg, code = 2) {
  console.error("clone: " + msg);
  process.exit(code);
}

function parse(argv) {
  const pos = [];
  const opt = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith("--")) {
      const k = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--")) opt[k] = true;
      else opt[k] = argv[++i];
    } else pos.push(a);
  }
  return { pos, opt };
}

function findBrowser() {
  const env = process.env.CLONE_BROWSER;
  if (env && existsSync(env)) return env;
  const pf = process.env.ProgramFiles || "C:\\Program Files";
  const pf86 = process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)";
  const local = process.env.LOCALAPPDATA || "";
  const candidates = [
    join(pf, "Google", "Chrome", "Application", "chrome.exe"),
    join(local, "Google", "Chrome", "Application", "chrome.exe"),
    join(pf86, "Microsoft", "Edge", "Application", "msedge.exe"),
    join(pf, "Microsoft", "Edge", "Application", "msedge.exe"),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ];
  return candidates.find((p) => p && existsSync(p)) || null;
}

function findPython() {
  for (const [cmd, args] of [["python", []], ["py", ["-3"]], ["python3", []]]) {
    const r = spawnSync(cmd, [...args, "-c", "import sys;print(sys.version_info[0])"], {
      encoding: "utf8",
      timeout: 15000,
    });
    if (r.status === 0 && r.stdout.trim() === "3") return [cmd, args];
  }
  return null;
}

function safeName(s) {
  return String(s).replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "page";
}

function validateUrl(u) {
  let url;
  try {
    url = new URL(u);
  } catch {
    die("not a valid URL: " + u);
  }
  if (!["http:", "https:", "file:"].includes(url.protocol)) die("only http, https and file URLs: " + u);
  return url.href;
}

function readState(dir) {
  const f = join(dir, "craft.json");
  if (!existsSync(f)) die("no craft.json in " + dir + " (run init first)");
  return JSON.parse(readFileSync(f, "utf8"));
}

function writeState(dir, state) {
  writeFileSync(join(dir, "craft.json"), JSON.stringify(state, null, 2) + "\n");
}

function log(state, event) {
  state.history.push({ at: new Date().toISOString(), ...event });
}

function shoot(browser, url, out, w, h) {
  const profile = join(tmpdir(), "clone-chrome-" + process.pid);
  const r = spawnSync(
    browser,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--no-first-run",
      "--no-default-browser-check",
      "--user-data-dir=" + profile,
      "--virtual-time-budget=8000",
      `--window-size=${w},${h}`,
      "--screenshot=" + out,
      url,
    ],
    { encoding: "utf8", timeout: 60000 },
  );
  return existsSync(out) ? null : (r.stderr || r.error?.message || "no screenshot written").slice(-400);
}

function capture(dir, url, as, page) {
  const browser = findBrowser();
  if (!browser) die("no Chrome or Edge found; set CLONE_BROWSER to a Chromium executable");
  const sub = as === "clone" ? "clone-screens" : "screens";
  const outDir = join(dir, "replica", sub);
  mkdirSync(outDir, { recursive: true });
  const shots = [];
  for (const v of WIDTHS) {
    const out = join(outDir, `${safeName(page)}-${v.name}.png`);
    const err = shoot(browser, url, out, v.w, v.h);
    shots.push({ width: v.name, file: out, ok: !err, error: err || undefined });
    console.log(`${err ? "FAIL" : "ok  "} ${as} ${page} ${v.name} ${v.w}x${v.h} -> ${out}${err ? "  " + err : ""}`);
  }
  return shots;
}

function cmdInit(dir, opt) {
  if (!opt.target || !opt.request) die("init needs --target and --request");
  if (existsSync(join(dir, "craft.json"))) die("project already exists: " + dir);
  for (const d of ["replica/screens", "replica/clone-screens", "replica/diffs", "app", "checks", "investigation", "inbox"])
    mkdirSync(join(dir, d), { recursive: true });
  const state = {
    tool: "clone-skill",
    version: 1,
    request: opt.request,
    target: opt.target,
    mode: opt.deep ? "deep" : "clean-room",
    stack: opt.stack || null,
    step: "study",
    steps: STEPS,
    rounds: [],
    history: [],
  };
  log(state, { event: "created" });
  writeState(dir, state);
  writeFileSync(join(dir, "inbox", "README.md"), "# Open questions\n\nOne file per question: `Q<n>.md` with the question, options, the default the agent will take, and `answer:` when resolved.\n");
  console.log("created " + resolve(dir) + " (" + state.mode + ")");
}

function cmdCheck(dir, cloneUrl, opt) {
  const state = readState(dir);
  const page = opt.page || "home";
  const shots = capture(dir, validateUrl(cloneUrl), "clone", page);
  const py = findPython();
  const round = { n: state.rounds.length + 1, at: new Date().toISOString(), page, widths: {}, parity: null };
  if (!py) {
    console.log("no Python 3 found: screenshots captured, scoring skipped (compare by eye or install Python)");
  } else {
    const [cmd, pre] = py;
    for (const s of shots) {
      if (!s.ok) continue;
      const orig = join(dir, "replica", "screens", `${safeName(page)}-${s.width}.png`);
      if (!existsSync(orig)) {
        console.log(`skip ${s.width}: no original screenshot ${orig}`);
        continue;
      }
      const diffPng = join(dir, "replica", "diffs", `${safeName(page)}-${s.width}-r${round.n}.png`);
      const r = spawnSync(cmd, [...pre, join(DIFF_DIR, "imgdiff.py"), orig, s.file, "--out", diffPng, "--json"], { encoding: "utf8" });
      if (r.status !== 0) {
        console.log(`imgdiff failed for ${s.width}: ${(r.stderr || "").trim()}`);
        continue;
      }
      const rep = JSON.parse(r.stdout);
      writeFileSync(join(dir, "replica", "diffs", `${safeName(page)}-${s.width}.json`), r.stdout);
      round.widths[s.width] = { score: rep.score, verdict: rep.verdict, regions: (rep.regions || []).slice(0, 5) };
      console.log(`layout ${page} ${s.width}: ${rep.score.toFixed(1)} ${rep.verdict}`);
    }
    const matrix = join(dir, "replica", "features.csv");
    if (existsSync(matrix)) {
      const visuals = Object.keys(round.widths).map((w) => join(dir, "replica", "diffs", `${safeName(page)}-${w}.json`));
      const r = spawnSync(cmd, [...pre, join(DIFF_DIR, "parity.py"), matrix, "--json", "--visual", ...visuals], { encoding: "utf8" });
      if (r.stdout) {
        try {
          const p = JSON.parse(r.stdout);
          round.parity = { overall: p.overall, feature_score: p.feature_score, must_have_done: p.must_have_done, counted: p.counted };
          writeFileSync(join(dir, "checks", `parity-${round.n}.json`), r.stdout);
          console.log(`feature parity: ${p.feature_score} (must-haves done: ${JSON.stringify(p.must_have_done)}), overall: ${p.overall}`);
        } catch {
          console.log(r.stdout.trim());
        }
      }
    }
  }
  const scores = Object.values(round.widths).map((w) => w.score);
  round.layout = scores.length ? Math.min(...scores) : null;
  state.rounds.push(round);
  state.step = "check";
  log(state, { event: "check", round: round.n, layout: round.layout });
  writeState(dir, state);
  writeFileSync(join(dir, "checks", `round-${round.n}.json`), JSON.stringify(round, null, 2) + "\n");
  const bar = Number(opt["fail-under"] ?? 75);
  if (round.layout !== null) console.log(`round ${round.n}: weakest width ${round.layout.toFixed(1)} (target ${bar})`);
  process.exit(round.layout !== null && round.layout < bar ? 1 : 0);
}

function cmdStatus(dir) {
  const s = readState(dir);
  const inbox = readdirSync(join(dir, "inbox")).filter((f) => /^Q\d+\.md$/.test(f));
  const open = inbox.filter((f) => !/^answer:/m.test(readFileSync(join(dir, "inbox", f), "utf8")));
  console.log(`request: ${s.request}\ntarget:  ${s.target}\nmode:    ${s.mode}\nstep:    ${s.step} (${STEPS.join(" > ")})`);
  for (const r of s.rounds) console.log(`round ${r.n}: layout ${r.layout ?? "n/a"} ${JSON.stringify(Object.fromEntries(Object.entries(r.widths).map(([k, v]) => [k, v.score])))}`);
  console.log(`open questions: ${open.length ? open.join(", ") : "none"}`);
}

async function cmdRef(dir, src, page) {
  const fail = (msg) => {
    throw new Error(msg);
  };
  const state = readState(dir);
  const outDir = join(dir, "replica", "screens");
  mkdirSync(outDir, { recursive: true });
  const n = readdirSync(outDir).filter((f) => f.startsWith(`ref-${safeName(page)}-`)).length + 1;
  let bytes;
  if (/^https?:\/\//i.test(src)) {
    const res = await fetch(validateUrl(src), { redirect: "follow" });
    if (!res.ok) fail(`download failed (${res.status}): ${src}`);
    const type = res.headers.get("content-type") || "";
    if (!type.startsWith("image/")) {
      await res.body?.cancel();
      fail(`not an image (${type || "no content-type"}): ${src}`);
    }
    bytes = Buffer.from(await res.arrayBuffer());
  } else {
    if (!existsSync(src)) fail("no such file: " + src);
    bytes = readFileSync(src);
  }
  if (bytes.length > 25 * 1024 * 1024) fail("image over 25 MB: " + src);
  const sig = bytes.subarray(0, 12);
  const ext = sig[0] === 0x89 && sig[1] === 0x50 ? "png"
    : sig[0] === 0xff && sig[1] === 0xd8 ? "jpg"
    : sig.toString("ascii", 8, 12) === "WEBP" ? "webp"
    : sig.toString("ascii", 0, 3) === "GIF" ? "gif" : null;
  if (!ext) fail("unrecognised image format: " + src);
  const out = join(outDir, `ref-${safeName(page)}-${n}.${ext}`);
  writeFileSync(out, bytes);
  log(state, { event: "ref", page, source: src, file: out });
  writeState(dir, state);
  console.log("saved reference " + out);
}

const [cmd, ...rest] = process.argv.slice(2);
const { pos, opt } = parse(rest);
if (!cmd || !pos[0]) die("usage: clone.mjs init|capture|ref|check|step|status <project-dir> ...");
const dir = resolve(pos[0]);
if (cmd === "init") cmdInit(dir, opt);
else if (cmd === "capture") {
  if (!pos[1]) die("capture needs a URL");
  const state = readState(dir);
  const as = opt.as === "clone" ? "clone" : "original";
  const shots = capture(dir, validateUrl(pos[1]), as, opt.page || "home");
  log(state, { event: "capture", as, page: opt.page || "home", ok: shots.filter((s) => s.ok).length });
  writeState(dir, state);
} else if (cmd === "check") {
  if (!pos[1]) die("check needs the clone's URL");
  cmdCheck(dir, pos[1], opt);
} else if (cmd === "ref") {
  if (!pos[1]) die("ref needs an image URL or path");
  try {
    await cmdRef(dir, pos[1], opt.page || "ref");
  } catch (e) {
    console.error("clone: " + e.message);
    process.exitCode = 2;
  }
} else if (cmd === "status") cmdStatus(dir);
else if (cmd === "step") {
  const state = readState(dir);
  if (!STEPS.includes(pos[1])) die("step must be one of " + STEPS.join(", "));
  state.step = pos[1];
  log(state, { event: "step", step: pos[1] });
  writeState(dir, state);
  console.log("step: " + pos[1]);
} else die("unknown command " + cmd);
