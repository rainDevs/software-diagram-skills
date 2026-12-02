import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const SKILLS = 'skills';
const skillNames = existsSync(SKILLS) ? readdirSync(SKILLS).filter((n) => statSync(join(SKILLS, n)).isDirectory()) : [];

function* walk(dir) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

test('shared files are in sync', () => {
  const r = spawnSync('node', ['tools/sync-shared.mjs', '--check'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test('every skill has valid frontmatter', () => {
  for (const name of skillNames) {
    const file = join(SKILLS, name, 'SKILL.md');
    assert.ok(existsSync(file), `${name}: SKILL.md missing`);
    const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
    assert.ok(text.startsWith('---\n'), `${name}: must start with ---`);
    const fm = text.slice(4, text.indexOf('\n---', 4));
    assert.equal(fm.match(/^name:\s*(.+)$/m)?.[1].trim(), name, `${name}: name must equal folder name`);
    const desc = fm.match(/^description:\s*(.+)$/m)?.[1].trim() ?? '';
    assert.ok(desc.length >= 1 && desc.length <= 1024, `${name}: description is ${desc.length} chars`);
    assert.ok(text.split('\n').length <= 200, `${name}: SKILL.md is over 200 lines`);
  }
});

test('skills only link inside their own folder', () => {
  for (const name of skillNames) {
    for (const file of walk(join(SKILLS, name))) {
      if (!/\.(md|mjs)$/.test(file)) continue;
      const text = readFileSync(file, 'utf8');
      assert.ok(!text.includes('../'), `${file}: contains ../`);
    }
    const body = readFileSync(join(SKILLS, name, 'SKILL.md'), 'utf8');
    for (const m of body.matchAll(/\b((?:references|scripts)\/[\w.\-/]+\.(?:md|mjs))/g)) {
      assert.ok(existsSync(join(SKILLS, name, m[1])), `${name}: ${m[1]} is mentioned but does not exist`);
    }
  }
});

test('no personal data in the repo', () => {
  const files = spawnSync('git', ['ls-files'], { encoding: 'utf8' }).stdout.split('\n').filter(Boolean);
  const skip = (f) => f === 'tests/repo.test.mjs' || f.startsWith('docs/superpowers/') || /\.(png|jpg|jpeg)$/i.test(f);
  const home = /[A-Z]:\\Users\\|\/Users\/[a-z]|\/home\/[a-z]/i;
  const email = /[\w.+-]+@(?!example\.com)[\w-]+\.[\w.-]+/;
  for (const f of files) {
    if (skip(f) || !existsSync(f)) continue;
    const text = readFileSync(f, 'utf8');
    assert.ok(!home.test(text), `${f}: contains a local home path`);
    assert.ok(!email.test(text), `${f}: contains an email address`);
  }
});

test('build-and-verify gives runnable script commands and a rule for when nobody can be asked', () => {
  const text = readFileSync('shared/references/build-and-verify.md', 'utf8');
  assert.ok(!/node scripts\//.test(text), "scripts must be run as node <this skill's folder>/scripts/..., not from the working directory");
  assert.ok(text.includes('If you cannot ask'), 'missing the rule for runs where nobody can be asked before overwriting');
});
