// Prints a viewer.diagrams.net link for each page of a .drawio file, so the layout can be looked at.
// Usage: node viewer-url.mjs <file.drawio> [page name or 0-based index]
import { readFileSync } from 'node:fs';
import { deflateRawSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';

// Same encoding as draw.io's own link format: URL-encode, raw-deflate, base64, URL-encode again.
export function viewerUrl(pageXml) {
  const packed = deflateRawSync(Buffer.from(encodeURIComponent(pageXml))).toString('base64');
  return `https://viewer.diagrams.net/?highlight=0000ff&nav=1&lightbox=1#R${encodeURIComponent(packed)}`;
}

export function splitPages(fileXml) {
  const unescape = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  // the attribute text skips any > inside a quoted value (a page name may contain one)
  const diagram = /<diagram\b((?:"[^"]*"|'[^']*'|[^'">])*?)>[\s\S]*?<\/diagram>/g;
  return [...fileXml.matchAll(diagram)].map((m, i) => {
    const name = m[1].match(/\bname="([^"]*)"/);
    return { name: name ? unescape(name[1]) : `page ${i + 1}`, xml: `<mxfile>${m[0]}</mxfile>` };
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file, which] = process.argv.slice(2);
  if (!file) {
    console.error('usage: node viewer-url.mjs <file.drawio> [page name or 0-based index]');
    process.exit(2);
  }
  let pages;
  try { pages = splitPages(readFileSync(file, 'utf8')); } catch (e) { console.error(`cannot read ${file}: ${e.message}`); process.exit(2); }
  if (which !== undefined) {
    const picked = pages.filter((p, i) => p.name === which || String(i) === which);
    if (!picked.length) { console.error(`no page named or numbered "${which}"`); process.exit(2); }
    pages = picked;
  }
  for (const p of pages) console.log(`${p.name}\t${viewerUrl(p.xml)}`);
}
