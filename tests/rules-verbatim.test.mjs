import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const CASES = [
  { skill: 'flowchart-drawio', prompt: 'prompts/FLOWCHART_PROMPT.md' },
  { skill: 'data-flow-diagram-drawio', prompt: 'prompts/DATA_FLOW_DIAGRAM_PROMPT.md' },
  { skill: 'deployment-diagram-drawio', prompt: 'prompts/DEPLOYMENT_DIAGRAM_PROMPT.md' },
];

const norm = (s) => s.replace(/\r\n/g, '\n').replace(/this prompt/g, 'these rules');
const RULE = /^=+$/;

function sections(promptFile) {
  const lines = norm(readFileSync(promptFile, 'utf8')).split('\n');
  const title = (n) => lines.findIndex((l) => l.startsWith(`${n}. `) && RULE.test(lines[lines.indexOf(l) - 1] ?? ''));
  const s2 = title(2), s7 = title(7), s8 = title(8);
  assert.ok(s2 > 0 && s7 > s2 && s8 > s7, `${promptFile}: cannot find sections 2, 7 and 8`);
  const fence = lines.indexOf('````', s8);
  return {
    rules: lines.slice(s2 - 1, s7 - 1).join('\n'),            // from the ==== above section 2 to just before the ==== above section 7
    checklist: lines.slice(s8 + 2, fence).join('\n').trim(),  // section 8 body, after its closing ==== line
  };
}

for (const { skill, prompt } of CASES) {
  test(`${skill}: rules.md holds prompt sections 2-6 verbatim`, () => {
    const { rules } = sections(prompt);
    const file = readFileSync(`skills/${skill}/references/rules.md`, 'utf8').replace(/\r\n/g, '\n');
    assert.ok(file.includes(rules), 'sections 2-6 of the prompt are not in rules.md word for word');
  });

  test(`${skill}: SKILL.md holds the section 8 checklist verbatim`, () => {
    const { checklist } = sections(prompt);
    const file = readFileSync(`skills/${skill}/SKILL.md`, 'utf8').replace(/\r\n/g, '\n');
    assert.ok(file.includes(checklist), 'the section 8 checklist is not in SKILL.md word for word');
  });
}
