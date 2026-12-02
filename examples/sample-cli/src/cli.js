#!/usr/bin/env node
const fs = require('fs');
const { missingColumn, tidyRows } = require('./validate');

const args = process.argv.slice(2);
const input = args[0];
const opt = (flag, fallback) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : fallback);

if (!input || !fs.existsSync(input)) {
  console.error('File not found');
  process.exit(1);
}
const [header, ...rows] = fs.readFileSync(input, 'utf8').trim().split('\n').map((l) => l.split(','));
const missing = missingColumn(header);
if (missing) {
  console.error(`Missing required column: ${missing}`);
  process.exit(1);
}
const { kept, removed } = tidyRows(header, rows);
const out = opt('-o', input.replace(/\.csv$/, '.clean.csv'));
const report = opt('--report', input.replace(/\.csv$/, '.report.txt'));
fs.writeFileSync(out, [header, ...kept].map((r) => r.join(',')).join('\n') + '\n');
fs.writeFileSync(report, `Rows read: ${rows.length}\nDuplicates removed: ${removed}\nRows written: ${kept.length}\n`);
console.log(`Done: ${kept.length} rows written, ${removed} duplicates removed`);
