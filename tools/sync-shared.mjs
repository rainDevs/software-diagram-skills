// Copies every file under shared/ into each diagram skill folder, so each skill stays self-contained.
// Usage: node tools/sync-shared.mjs [--check]   (--check copies nothing; exits 1 if any copy is missing or different)
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const DIAGRAM_SKILLS = ['flowchart-drawio', 'data-flow-diagram-drawio', 'deployment-diagram-drawio'];

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

const check = process.argv.includes('--check');
const problems = [];
for (const file of walk(join(root, 'shared'))) {
  const rel = relative(join(root, 'shared'), file);
  for (const skill of DIAGRAM_SKILLS) {
    const skillDir = join(root, 'skills', skill);
    if (!existsSync(skillDir)) continue;
    const dest = join(skillDir, rel);
    if (check) {
      if (!existsSync(dest)) problems.push(`missing: skills/${skill}/${rel}`);
      else if (!readFileSync(dest).equals(readFileSync(file))) problems.push(`differs: skills/${skill}/${rel}`);
    } else {
      mkdirSync(dirname(dest), { recursive: true });
      cpSync(file, dest);
    }
  }
}
if (check && problems.length) {
  console.log(problems.join('\n'));
  console.log('Run: node tools/sync-shared.mjs');
  process.exit(1);
}
console.log(check ? 'shared files are in sync' : 'shared files copied');
