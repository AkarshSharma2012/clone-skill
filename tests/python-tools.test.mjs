// Runs the bundled Python tools when a Python 3 is available. Skips cleanly when not.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const scripts = join(root, 'skills', 'clone', 'scripts');
const templates = join(root, 'skills', 'clone', 'templates');

function findPython() {
  for (const [cmd, pre] of [['python3', []], ['python', []], ['py', ['-3']]]) {
    const r = spawnSync(cmd, [...pre, '-c', 'import sys; print(sys.version_info[0])'], { encoding: 'utf8', timeout: 15000 });
    if (r.status === 0 && r.stdout.trim() === '3') return [cmd, pre];
  }
  return null;
}
const py = findPython();
const run = (script, args) => spawnSync(py[0], [...py[1], join(scripts, script), ...args], { encoding: 'utf8', timeout: 60000 });

test('parity.py scores the template feature matrix', { skip: !py && 'no python 3' }, () => {
  const r = run('parity.py', [join(templates, 'features.csv'), '--json']);
  assert.ok(r.status === 0 || r.status === 1, r.stderr);
  const out = JSON.parse(r.stdout);
  assert.equal(typeof out.overall, 'number');
  assert.equal(typeof out.feature_score, 'number');
  assert.ok(Array.isArray(out.missing));
});

test('contrast.py checks a single colour pair', { skip: !py && 'no python 3' }, () => {
  const r = run('contrast.py', ['#111111', '#ffffff']);
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /\d+(\.\d+)?/);
});

test('imgdiff.py and reviews.py load and show help', { skip: !py && 'no python 3' }, () => {
  for (const s of ['imgdiff.py', 'reviews.py']) {
    const r = run(s, ['--help']);
    assert.equal(r.status, 0, s + ': ' + r.stderr);
  }
});
