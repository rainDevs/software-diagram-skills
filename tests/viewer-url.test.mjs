import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { inflateRawSync } from 'node:zlib';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { viewerUrl, splitPages } from '../shared/scripts/viewer-url.mjs';

const model = (n) =>
  `<mxGraphModel pageWidth="850" pageHeight="1100"><root><mxCell id="0"/><mxCell id="1" parent="0"/>` +
  `<mxCell id="n${n}" value="hello &amp; bye" vertex="1" parent="1"><mxGeometry x="50" y="90" width="100" height="40" as="geometry"/></mxCell></root></mxGraphModel>`;
const twoPages = `<mxfile><diagram name="One">${model(1)}</diagram><diagram name="Two Page">${model(2)}</diagram></mxfile>`;

test('round-trips the payload', () => {
  const xml = `<mxfile><diagram name="One">${model(1)}</diagram></mxfile>`;
  const url = viewerUrl(xml);
  const payload = url.split('#R')[1];
  const back = decodeURIComponent(inflateRawSync(Buffer.from(decodeURIComponent(payload), 'base64')).toString('utf8'));
  assert.equal(back, xml);
});

test('splits a two-page file', () => {
  const pages = splitPages(twoPages);
  assert.deepEqual(pages.map((p) => p.name), ['One', 'Two Page']);
  for (const p of pages) assert.equal(p.xml.match(/<diagram\b/g).length, 1);
});

test('selects a page by name and by index', () => {
  const dir = mkdtempSync(join(tmpdir(), 'vu-'));
  const f = join(dir, 'a.drawio');
  writeFileSync(f, twoPages);
  const script = 'shared/scripts/viewer-url.mjs';
  const all = spawnSync('node', [script, f], { encoding: 'utf8' });
  assert.equal(all.stdout.trim().split('\n').length, 2);
  const byName = spawnSync('node', [script, f, 'Two Page'], { encoding: 'utf8' });
  assert.equal(byName.stdout.trim().split('\n').length, 1);
  assert.ok(byName.stdout.startsWith('Two Page\t'));
  const byIndex = spawnSync('node', [script, f, '0'], { encoding: 'utf8' });
  assert.ok(byIndex.stdout.startsWith('One\t'));
  assert.equal(spawnSync('node', [script, f, 'Nope']).status, 2);
});

test('splits pages whose name contains a raw >', () => {
  const xml = `<mxfile><diagram name="Level 1 > Admin">${model(1)}</diagram></mxfile>`;
  assert.deepEqual(splitPages(xml).map((p) => p.name), ['Level 1 > Admin']);
});
