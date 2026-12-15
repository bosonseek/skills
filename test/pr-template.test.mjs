import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const templatePath = join(repoRoot, '.github', 'PULL_REQUEST_TEMPLATE.md');

const headings = [
  '## 📝 What changed',
  '## 💡 Why',
  '## ⚠️ Impact',
  '## 🧪 Test plan',
  '## ✅ Checklist',
];

const checklistItems = [
  '- [ ] New or renamed skill files are listed in test/skills-layout.test.mjs',
  '- [ ] README skills table updated when a skill is added or its purpose changes',
  '- [ ] Local copy in ~/.cursor/skills or ~/.agents/skills synced with the repo',
];

const readLines = () => readFileSync(templatePath, 'utf8').split('\n');

test('.github/PULL_REQUEST_TEMPLATE.md exists', () => {
  assert.ok(existsSync(templatePath), 'missing .github/PULL_REQUEST_TEMPLATE.md');
});

for (const heading of headings) {
  test(`template has the heading "${heading}"`, () => {
    assert.ok(readLines().includes(heading), `missing line: ${heading}`);
  });
}

test('template headings appear in order', () => {
  const lines = readLines();
  assert.deepEqual(
    lines.filter((line) => headings.includes(line)),
    headings,
  );
});

for (const item of checklistItems) {
  test(`template checklist has "${item}"`, () => {
    assert.ok(readLines().includes(item), `missing line: ${item}`);
  });
}

test('template has no JIRA or Screenshots heading', () => {
  const unwanted = readLines().filter((line) => /^#+ .*(JIRA|Screenshots)/i.test(line));
  assert.deepEqual(unwanted, []);
});
