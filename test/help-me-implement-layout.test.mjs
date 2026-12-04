import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const skillDir = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  'help-me-implement',
);

const requiredPaths = [
  'SKILL.md',
  'references/agents.md',
  'references/commit.md',
  'references/context.md',
  'references/spec.md',
  'references/verify.md',
];

for (const path of requiredPaths) {
  test(`help-me-implement/${path} exists`, () => {
    assert.ok(existsSync(join(skillDir, path)), `missing ${path}`);
  });
}

test('SKILL.md front matter names the skill help-me-implement', () => {
  const skill = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
  const frontMatter = skill.match(/^---\n([\s\S]*?)\n---/);
  assert.ok(frontMatter, 'SKILL.md has no front matter');
  assert.match(frontMatter[1], /^name: help-me-implement$/m);
});
