// Installs the /clone skill into an agent's skill folder.
//   node scripts/install.mjs --host claude|codex|agents [--replace] [--backup-dir <dir>]
//   node scripts/install.mjs --target <path/to/skills/clone> [--replace]
// Standard library only. Nothing is downloaded, no hooks or services are added.
import { cp, mkdir, lstat, access, readFile, rename } from 'node:fs/promises';
import { constants } from 'node:fs';
import { resolve, dirname, join, basename } from 'node:path';
import { randomUUID } from 'node:crypto';
import { homedir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = join(root, 'skills', 'clone');
const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  if (i < 0) return undefined;
  const v = args[i + 1];
  if (!v || v.startsWith('--')) throw Error(`${name} needs a value`);
  return v;
};
const host = flag('--host');
const targets = {
  agents: join(homedir(), '.agents', 'skills', 'clone'),
  codex: join(homedir(), '.codex', 'skills', 'clone'),
  claude: join(homedir(), '.claude', 'skills', 'clone'),
};
const targetArg = flag('--target');
const target = targetArg ? resolve(targetArg) : targets[host];

async function run() {
  if (!target) throw Error('Use --host agents|codex|claude or --target <skill-directory>. Add --replace to back up and replace an existing install.');
  if (basename(target) !== 'clone' || target === source) throw Error('Choose a destination folder named clone, outside this repository.');
  let existing = false;
  let backup;
  try { await access(target, constants.F_OK); existing = true; } catch {}
  if (existing) {
    if ((await lstat(target)).isSymbolicLink()) throw Error('Refusing to replace a symlink. Install into its real directory explicitly.');
    if (!args.includes('--replace')) throw Error('A clone skill is already installed there. Review the update, then rerun with --replace.');
    const previous = await readFile(join(target, 'SKILL.md'), 'utf8').catch(() => '');
    if (!/^name:\s*clone\s*$/m.test(previous)) throw Error('The existing folder is not the clone skill. Refusing to move it.');
    const backupRoot = flag('--backup-dir') ? resolve(flag('--backup-dir')) : join(homedir(), '.clone-skill', 'backups');
    backup = join(backupRoot, (host || 'custom') + '-' + randomUUID());
    await mkdir(dirname(backup), { recursive: true });
  }
  await mkdir(dirname(target), { recursive: true });
  const staging = join(dirname(target), '.clone-staging-' + randomUUID());
  await cp(source, staging, { recursive: true, errorOnExist: true, force: false });
  if (existing) await rename(target, backup);
  try { await rename(staging, target); } catch (error) { if (existing) await rename(backup, target); throw error; }
  if (backup) console.log('Previous version backed up outside skill discovery: ' + backup);
  console.log([
    'Installed: ' + target,
    'Restart the agent if it caches its skill list.',
    'Use it: /clone <app, site, game or file> "<what you want>"',
    'Plain words work too: clone the weather app on my phone, make it better and really customisable',
    'Optional: --deep, --plan-only, --rounds N, --polish N, --stack <stack>, --into <folder>',
    'Python 3 is needed for the scoring tools. Chrome or Edge is needed for screenshots.',
    'No plugins, accounts or paid services were installed.',
  ].join('\n'));
}
run().catch((e) => { console.error(e.message); process.exitCode = 1; });
