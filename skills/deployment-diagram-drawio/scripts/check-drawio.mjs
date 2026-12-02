// Checks a .drawio file against the print-layout rules shared by the diagram skills.
// Usage: node check-drawio.mjs <file.drawio> <flowchart|dfd|deployment>
// shortcut: regex parsing, assumes draw.io's own XML layout (no UserObject wrappers); upgrade to a real XML parser if users report misreads
import { readFileSync } from 'node:fs';
import { inflateRawSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';

const TYPES = ['flowchart', 'dfd', 'deployment'];
const MIN_FONT = { flowchart: 9, dfd: 10, deployment: 10 };
const AREA = { x1: 50, y1: 50, x2: 800, y2: 1050 };

const unescapeXml = (s) =>
  s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

function attrs(tag) {
  const out = {};
  for (const m of tag.matchAll(/([\w:-]+)=(?:"([^"]*)"|'([^']*)')/g)) out[m[1]] = unescapeXml(m[2] ?? m[3]);
  return out;
}

// A tag's attribute text up to its closing >, skipping any > inside a quoted value.
const ATTRS = `((?:"[^"]*"|'[^']*'|[^'">])*?)`;
const tagRe = (name, tail, flags = '') => new RegExp(`<${name}\\b${ATTRS}${tail}`, flags);

function decodeDiagramBody(body) {
  const text = body.trim();
  if (text.startsWith('<')) return text;
  const raw = inflateRawSync(Buffer.from(text, 'base64')).toString('utf8');
  return decodeURIComponent(raw);
}

function parseCells(model) {
  const cells = [];
  const re = tagRe('mxCell', '(\\/>|>([\\s\\S]*?)<\\/mxCell>)', 'g');
  for (const m of model.matchAll(re)) {
    const a = attrs(m[1]);
    const inner = m[3] || '';
    const g = inner.match(tagRe('mxGeometry', '>'));
    const geo = g ? attrs(g[1]) : {};
    const points = [...inner.matchAll(tagRe('mxPoint', '>', 'g'))]
      .map((p) => attrs(p[1]))
      .filter((p) => p.x !== undefined && p.y !== undefined && !p.as);
    cells.push({
      id: a.id, parent: a.parent, value: a.value || '', style: a.style || '',
      vertex: a.vertex === '1', edge: a.edge === '1', source: a.source, target: a.target,
      x: Number(geo.x ?? 0), y: Number(geo.y ?? 0), w: Number(geo.width ?? 0), h: Number(geo.height ?? 0),
      hasGeo: Boolean(g), points,
    });
  }
  return cells;
}

function checkPage(name, model, type, errors) {
  const err = (id, msg) => errors.push(`${name}: ${id}: ${msg}`);
  const size = model.match(tagRe('mxGraphModel', '>'));
  const sa = size ? attrs(size[1]) : {};
  if (sa.pageWidth !== '850') err('page', `pageWidth is ${sa.pageWidth}, must be 850`);
  if (sa.pageHeight !== '1100') err('page', `pageHeight is ${sa.pageHeight}, must be 1100`);

  const cells = parseCells(model);
  const byId = new Map();
  for (const c of cells) {
    if (byId.has(c.id)) err(c.id, 'duplicate id');
    else byId.set(c.id, c);
  }

  const abs = (c) => {
    let x = c.x, y = c.y, p = byId.get(c.parent), guard = 0;
    while (p && p.id !== '0' && p.id !== '1' && guard++ < 50) { x += p.x; y += p.y; p = byId.get(p.parent); }
    return { x, y };
  };

  const header = cells.find((c) => c.vertex && c.style.startsWith('text;') && c.value === name);
  if (!header || header.x !== 50 || header.y !== 50 || header.w !== 750 || header.h !== 26) {
    err('header', `page header "${name}" must be a text cell at x 50, y 50, 750 x 26`);
  }

  for (const c of cells) {
    const isIcon = c.style.includes('shape=note') && c.w === 11 && c.h === 14;
    if (c.vertex && c.hasGeo) {
      const { x, y } = abs(c);
      if (x < AREA.x1 || y < AREA.y1 || x + c.w > AREA.x2 || y + c.h > AREA.y2) {
        err(c.id, `outside the drawing area (x ${x}-${x + c.w}, y ${y}-${y + c.h}; allowed x 50-800, y 50-1050)`);
      }
      if (c !== header && y < 90 && !isIcon) err(c.id, `above y 90 (top is y ${y})`);
      if (type !== 'flowchart' && !c.style.startsWith('text;') && !isIcon) {
        for (const [k, val] of [['x', c.x], ['y', c.y], ['width', c.w], ['height', c.h]]) {
          if (val % 10 !== 0) err(c.id, `${k} ${val} is not a multiple of 10`);
        }
      }
    }
    if (c.edge) {
      // bend points are relative to the edge's parent, like any child geometry
      const parent = byId.get(c.parent);
      const off = parent && parent.id !== '0' && parent.id !== '1' ? abs(parent) : { x: 0, y: 0 };
      for (const p of c.points) {
        const x = Number(p.x) + off.x, y = Number(p.y) + off.y;
        if (x < AREA.x1 || x > AREA.x2 || y < AREA.y1 || y > AREA.y2) err(c.id, `bend point (${x}, ${y}) outside the drawing area`);
      }
      if (!c.source || !byId.has(c.source)) err(c.id, `edge has no valid source (${c.source ?? 'missing'})`);
      if (!c.target || !byId.has(c.target)) err(c.id, `edge has no valid target (${c.target ?? 'missing'})`);
    }
    const f = c.style.match(/(?:^|;)fontSize=(\d+(?:\.\d+)?)/);
    if (f && Number(f[1]) < MIN_FONT[type]) err(c.id, `font size ${f[1]} is below the minimum ${MIN_FONT[type]} for ${type}`);
  }
}

export function checkDrawio(xml, type) {
  if (!TYPES.includes(type)) throw new Error(`type must be one of ${TYPES.join(', ')}`);
  const errors = [];
  let pages = 0;
  for (const m of xml.matchAll(tagRe('diagram', '>([\\s\\S]*?)<\\/diagram>', 'g'))) {
    pages++;
    const name = attrs(m[1]).name ?? `page ${pages}`;
    let model;
    try { model = decodeDiagramBody(m[2]); } catch (e) { errors.push(`${name}: page: cannot decode content (${e.message})`); continue; }
    checkPage(name, model, type, errors);
  }
  if (pages === 0) errors.push('file: no <diagram> pages found');
  return { pages, errors };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file, type] = process.argv.slice(2);
  if (!file || !TYPES.includes(type)) {
    console.error('usage: node check-drawio.mjs <file.drawio> <flowchart|dfd|deployment>');
    process.exit(2);
  }
  let xml;
  try { xml = readFileSync(file, 'utf8'); } catch (e) { console.error(`cannot read ${file}: ${e.message}`); process.exit(2); }
  const { pages, errors } = checkDrawio(xml, type);
  for (const e of errors) console.log(e);
  console.log(errors.length ? `FAILED: ${errors.length} problem(s)` : `OK: ${pages} page(s) checked`);
  process.exit(errors.length ? 1 : 0);
}
