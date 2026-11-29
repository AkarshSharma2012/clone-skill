import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, existsSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const installer = join(root, 'scripts', 'install.mjs');
const cli = join(root, 'skills', 'clone', 'scripts', 'clone.mjs');
const node = (args, opts = {}) => spawnSync(process.execPath, args, { encoding: 'utf8', ...opts });

test('installer copies the skill into a folder named clone', () => {
  const dir = mkdtempSync(join(tmpdir(), 'clone-install-'));
  const target = join(dir, 'skills', 'clone');
  const r = node([installer, '--target', target]);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(existsSync(join(target, 'SKILL.md')));
  assert.ok(existsSync(join(target, 'stages', 'check.md')));
  assert.ok(existsSync(join(target, 'scripts', 'imgdiff.py')));
  rmSync(dir, { recursive: true, force: true });
});

test('installer refuses to overwrite without --replace, then backs up with it', () => {
  const dir = mkdtempSync(join(tmpdir(), 'clone-replace-'));
  const target = join(dir, 'skills', 'clone');
  assert.equal(node([installer, '--target', target]).status, 0);
  const again = node([installer, '--target', target]);
  assert.equal(again.status, 1);
  assert.match(again.stderr, /--replace/);
  const backups = join(dir, 'backups');
  const replaced = node([installer, '--target', target, '--replace', '--backup-dir', backups]);
  assert.equal(replaced.status, 0, replaced.stderr);
  assert.match(replaced.stdout, /backed up/);
  assert.ok(existsSync(join(target, 'SKILL.md')));
  rmSync(dir, { recursive: true, force: true });
});

test('installer refuses to move a folder that is not the clone skill', () => {
  const dir = mkdtempSync(join(tmpdir(), 'clone-foreign-'));
  const target = join(dir, 'clone');
  mkdirSync(target, { recursive: true });
  writeFileSync(join(target, 'SKILL.md'), '---\nname: something-else\n---\n');
  const r = node([installer, '--target', target, '--replace', '--backup-dir', join(dir, 'b')]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /not the clone skill/);
  rmSync(dir, { recursive: true, force: true });
});

test('installer rejects a destination not named clone', () => {
  const dir = mkdtempSync(join(tmpdir(), 'clone-name-'));
  const r = node([installer, '--target', join(dir, 'other')]);
  assert.equal(r.status, 1);
  rmSync(dir, { recursive: true, force: true });
});

test('clone.mjs init scaffolds a project and status reads it back', () => {
  const dir = mkdtempSync(join(tmpdir(), 'clone-proj-'));
  const proj = join(dir, 'demo');
  const init = node([cli, 'init', proj, '--target', '-', '--request', 'A snake game']);
  assert.equal(init.status, 0, init.stderr);
  for (const sub of ['replica', 'investigation', 'app', 'checks', 'inbox']) assert.ok(existsSync(join(proj, sub)), sub);
  const state = JSON.parse(readFileSync(join(proj, 'craft.json'), 'utf8'));
  assert.equal(state.request, 'A snake game');
  assert.equal(state.mode, 'clean-room');
  const status = node([cli, 'status', proj]);
  assert.equal(status.status, 0, status.stderr);
  assert.match(status.stdout, /A snake game/);
  rmSync(dir, { recursive: true, force: true });
});

test('clone.mjs step moves the project forward', () => {
  const dir = mkdtempSync(join(tmpdir(), 'clone-step-'));
  const proj = join(dir, 'demo');
  node([cli, 'init', proj, '--target', '-', '--request', 'x']);
  const r = node([cli, 'step', proj, 'plan']);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(JSON.parse(readFileSync(join(proj, 'craft.json'), 'utf8')).step, 'plan');
  rmSync(dir, { recursive: true, force: true });
});

test('package check passes', () => {
  const r = node([join(root, 'scripts', 'check.mjs')]);
  assert.equal(r.status, 0, r.stderr);
});
