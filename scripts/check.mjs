// Static checks for the skill package: required files, frontmatter, no links to outside skills,
// no personal paths, and every file the skill mentions actually ships.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, dirname, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const skill = join(root, 'skills', 'clone');
const problems = [];
const walk = (d) => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

const required = [
  'SKILL.md', 'scripts/clone.mjs', 'scripts/imgdiff.py', 'scripts/parity.py', 'scripts/contrast.py',
  'scripts/reviews.py', 'scripts/themes.json', 'stages/study.md', 'stages/plan.md', 'stages/build.md',
  'stages/check.md', 'templates/recon-map.md', 'templates/features.csv', 'templates/architecture.md',
  'templates/tokens.json', 'templates/test-plan.md', 'templates/bug-report.md', 'templates/e2e.example.spec.ts',
];
for (const f of required) if (!existsSync(join(skill, f))) problems.push('missing ' + f);

const md = readFileSync(join(skill, 'SKILL.md'), 'utf8');
const fm = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
if (!fm) problems.push('SKILL.md has no frontmatter');
else {
  if (!/^name:\s*clone\s*$/m.test(fm[1])) problems.push('frontmatter name must be clone');
  if (!/^description:/m.test(fm[1])) problems.push('frontmatter needs a description');
}

for (const file of walk(skill)) {
  const rel = relative(skill, file).split(sep).join('/');
  if (!/\.(md|mjs|py|json|csv|ts)$/.test(rel)) continue;
  const text = readFileSync(file, 'utf8');
  if (/\.\.\/(replica|autopilot|reverse-engineer)/.test(text)) problems.push(rel + ' links to an outside skill');
  if (/[A-Z]:\\Users\\|\/Users\/[a-z]|\/home\/[a-z]/i.test(text)) problems.push(rel + ' contains a personal path');
  if (/Co-Authored-By|Generated with Claude/i.test(text.replace(/No `Co-Authored-By`, `Generated with`/g, ''))) problems.push(rel + ' has an AI attribution line');
}

for (const m of md.matchAll(/`((?:stages|scripts|templates)\/[\w.-]+)`/g)) {
  if (!existsSync(join(skill, m[1]))) problems.push('SKILL.md mentions ' + m[1] + ' but it does not ship');
}

JSON.parse(readFileSync(join(skill, 'scripts', 'themes.json'), 'utf8'));
JSON.parse(readFileSync(join(skill, 'templates', 'tokens.json'), 'utf8'));

if (problems.length) {
  console.error(problems.map((p) => '- ' + p).join('\n'));
  process.exit(1);
}
console.log('check ok: ' + walk(skill).length + ' files in skills/clone');
