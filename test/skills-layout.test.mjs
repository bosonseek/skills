import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

/** @type {Array<{ dir: string; name: string; paths: string[] }>} */
const skills = [
  {
    dir: 'help-me-implement',
    name: 'help-me-implement',
    paths: [
      'SKILL.md',
      'references/agents.md',
      'references/commit.md',
      'references/context.md',
      'references/spec.md',
      'references/verify.md',
    ],
  },
  {
    dir: 'grill-me',
    name: 'grill-me',
    paths: ['SKILL.md'],
  },
  {
    dir: 'implement',
    name: 'implement',
    paths: ['SKILL.md', 'agents/openai.yaml'],
  },
  {
    dir: 'tdd',
    name: 'tdd',
    paths: ['SKILL.md', 'agents/openai.yaml', 'tests.md', 'mocking.md'],
  },
  {
    dir: 'code-review',
    name: 'code-review',
    paths: ['SKILL.md', 'agents/openai.yaml'],
  },
  {
    dir: 'code-review-it',
    name: 'code-review-it',
    paths: [
      'SKILL.md',
      'references/agents.md',
      'references/context.md',
      'references/report.md',
    ],
  },
  {
    dir: 'SEEK-raise-pr',
    name: 'SEEK-raise-pr',
    paths: ['SKILL.md'],
  },
];

for (const { dir, name, paths } of skills) {
  const skillDir = join(repoRoot, dir);

  for (const path of paths) {
    test(`${dir}/${path} exists`, () => {
      assert.ok(existsSync(join(skillDir, path)), `missing ${path}`);
    });
  }

  test(`${dir}/SKILL.md front matter names the skill ${name}`, () => {
    const skill = readFileSync(join(skillDir, 'SKILL.md'), 'utf8');
    const frontMatter = skill.match(/^---\n([\s\S]*?)\n---/);
    assert.ok(frontMatter, 'SKILL.md has no front matter');
    assert.match(frontMatter[1], new RegExp(`^name: ${name.replace(/-/g, '\\-')}$`, 'm'));
  });
}
