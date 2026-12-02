import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { deflateRawSync } from 'node:zlib';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { checkDrawio } from '../shared/scripts/check-drawio.mjs';

const HEADER =
  '<mxCell id="h" value="Test Page" style="text;html=1;align=center;fontStyle=1;fontSize=14;" vertex="1" parent="1">' +
  '<mxGeometry x="50" y="50" width="750" height="26" as="geometry"/></mxCell>';

const v = (id, style, x, y, w, h, value = 'x', parent = '1') =>
  `<mxCell id="${id}" value="${value}" style="${style}" vertex="1" parent="${parent}">` +
  `<mxGeometry x="${x}" y="${y}" width="${w}" height="${h}" as="geometry"/></mxCell>`;

function page(cells, { w = 850, h = 1100, header = HEADER, name = 'Test Page' } = {}) {
  return (
    `<mxfile><diagram name="${name}"><mxGraphModel pageWidth="${w}" pageHeight="${h}">` +
    `<root><mxCell id="0"/><mxCell id="1" parent="0"/>${header}${cells}</root></mxGraphModel></diagram></mxfile>`
  );
}

const hasMsg = (r, word) => r.errors.some((e) => e.includes(word));

test('passes a minimal valid page', () => {
  const r = checkDrawio(page(v('a', 'rounded=0;', 380, 130, 130, 90)), 'dfd');
  assert.deepEqual(r.errors, []);
  assert.equal(r.pages, 1);
});

test('rejects wrong page size', () => {
  const r = checkDrawio(page('', { w: 827, h: 1169 }), 'dfd');
  assert.ok(hasMsg(r, 'pageWidth'), r.errors.join('\n'));
});

test('rejects a shape outside the drawing area', () => {
  const r = checkDrawio(page(v('a', 'rounded=0;', 40, 130, 130, 90)), 'dfd');
  assert.ok(hasMsg(r, 'outside'));
});

test('rejects an edge bend point outside the drawing area', () => {
  const cells =
    v('a', 'rounded=0;', 100, 130, 100, 90) +
    v('b', 'rounded=0;', 300, 130, 100, 90) +
    '<mxCell id="e1" style="endArrow=classic;" edge="1" parent="1" source="a" target="b">' +
    '<mxGeometry relative="1" as="geometry"><Array as="points"><mxPoint x="250" y="1060"/></Array></mxGeometry></mxCell>';
  const r = checkDrawio(page(cells), 'dfd');
  assert.ok(hasMsg(r, 'outside'));
});

test('rejects a missing or misplaced header', () => {
  const bad = HEADER.replace('y="50"', 'y="60"');
  const r = checkDrawio(page('', { header: bad }), 'dfd');
  assert.ok(hasMsg(r, 'header'));
  const none = checkDrawio(page('', { header: '' }), 'dfd');
  assert.ok(hasMsg(none, 'header'));
});

test('rejects a shape above y 90', () => {
  const r = checkDrawio(page(v('a', 'rounded=0;', 380, 80, 130, 90)), 'dfd');
  assert.ok(hasMsg(r, 'above y 90'));
});

test('rejects duplicate ids', () => {
  const cells = v('a', 'rounded=0;', 380, 130, 130, 90) + v('a', 'rounded=0;', 380, 250, 130, 90);
  const r = checkDrawio(page(cells), 'dfd');
  assert.ok(hasMsg(r, 'duplicate'));
});

test('rejects an edge with a missing target', () => {
  const cells =
    v('a', 'rounded=0;', 380, 130, 130, 90) +
    '<mxCell id="e1" style="endArrow=classic;" edge="1" parent="1" source="a"><mxGeometry relative="1" as="geometry"/></mxCell>';
  const r = checkDrawio(page(cells), 'dfd');
  assert.ok(hasMsg(r, 'target'));
});

test('applies the grid to dfd shapes but not labels', () => {
  const shape = checkDrawio(page(v('a', 'rounded=0;', 385, 130, 130, 90)), 'dfd');
  assert.equal(shape.errors.length, 1);
  assert.ok(hasMsg(shape, 'multiple of 10'));
  const label = checkDrawio(page(v('t', 'text;html=1;fontSize=11;', 254, 150, 100, 14)), 'dfd');
  assert.deepEqual(label.errors, []);
});

test('uses absolute coordinates for nested cells', () => {
  const parent = v('p', 'shape=cube;', 50, 90, 750, 420);
  const ok = checkDrawio(page(parent + v('c', 'rounded=0;', 20, 80, 380, 320, 'x', 'p')), 'deployment');
  assert.deepEqual(ok.errors, []);
  const bad = checkDrawio(page(parent + v('c', 'rounded=0;', 760, 80, 40, 320, 'x', 'p')), 'deployment');
  assert.ok(hasMsg(bad, 'outside'));
});

test('exempts the 11 x 14 artifact icon from the grid', () => {
  const art = v('p', 'shape=cube;', 50, 90, 750, 420) + v('a', 'rounded=0;', 20, 80, 340, 60, 'x', 'p');
  const icon = v('i', 'shape=note;size=5;', 325, 5, 11, 14, '', 'a');
  const r = checkDrawio(page(art + icon), 'deployment');
  assert.deepEqual(r.errors, []);
});

test('has no grid for flowcharts', () => {
  const r = checkDrawio(page(v('a', 'shape=parallelogram;', 245, 130, 170, 50)), 'flowchart');
  assert.deepEqual(r.errors, []);
});

test('enforces minimum font per type', () => {
  const f = (size) => v('a', `rounded=0;fontSize=${size};`, 380, 130, 130, 90);
  assert.deepEqual(checkDrawio(page(f(9)), 'flowchart').errors, []);
  assert.ok(hasMsg(checkDrawio(page(f(8)), 'flowchart'), 'font'));
  assert.ok(hasMsg(checkDrawio(page(f(9)), 'dfd'), 'font'));
});

test('checks compressed diagram content', () => {
  const inner =
    '<mxGraphModel pageWidth="850" pageHeight="1100"><root><mxCell id="0"/><mxCell id="1" parent="0"/>' +
    HEADER + v('a', 'rounded=0;', 40, 130, 130, 90) + '</root></mxGraphModel>';
  const packed = deflateRawSync(Buffer.from(encodeURIComponent(inner))).toString('base64');
  const r = checkDrawio(`<mxfile><diagram name="Test Page">${packed}</diagram></mxfile>`, 'dfd');
  assert.ok(hasMsg(r, 'outside'), r.errors.join('\n'));
});

test('CLI exits 1 on problems and 0 when clean', () => {
  const dir = mkdtempSync(join(tmpdir(), 'chk-'));
  const good = join(dir, 'good.drawio');
  const bad = join(dir, 'bad.drawio');
  writeFileSync(good, page(v('a', 'rounded=0;', 380, 130, 130, 90)));
  writeFileSync(bad, page(v('a', 'rounded=0;', 40, 130, 130, 90)));
  const script = 'shared/scripts/check-drawio.mjs';
  assert.equal(spawnSync('node', [script, good, 'dfd']).status, 0);
  assert.equal(spawnSync('node', [script, bad, 'dfd']).status, 1);
  assert.equal(spawnSync('node', [script]).status, 2);
});

test('does not skip cells whose value contains a raw >', () => {
  const cell = '<mxCell id="a" value="Stock > 0?" style="rounded=0;" vertex="1" parent="1"><mxGeometry x="10" y="130" width="130" height="90" as="geometry"/></mxCell>';
  const r = checkDrawio(page(cell), 'dfd');
  assert.ok(hasMsg(r, 'outside'), r.errors.join('\n'));
});

test('reads single-quoted attributes', () => {
  const cell = "<mxCell id='a' value='x' style='rounded=0;' vertex='1' parent='1'><mxGeometry x='10' y='130' width='130' height='90' as='geometry'/></mxCell>";
  const r = checkDrawio(page(cell), 'dfd');
  assert.ok(hasMsg(r, 'outside'), r.errors.join('\n'));
});

test('converts bend points of an edge inside a container to page coordinates', () => {
  const box = v('c', 'shape=cube;', 400, 130, 300, 300) + v('a', 'rounded=0;', 20, 20, 100, 60, 'x', 'c') + v('b', 'rounded=0;', 180, 20, 100, 60, 'x', 'c');
  const edge = (px, py) =>
    `<mxCell id="e1" style="endArrow=none;" edge="1" parent="c" source="a" target="b"><mxGeometry relative="1" as="geometry"><Array as="points"><mxPoint x="${px}" y="${py}"/></Array></mxGeometry></mxCell>`;
  assert.deepEqual(checkDrawio(page(box + edge(100, 20)), 'deployment').errors, []);      // page (500, 150): valid
  assert.ok(hasMsg(checkDrawio(page(box + edge(450, 200)), 'deployment'), 'outside'));    // page (850, 330): outside
});
