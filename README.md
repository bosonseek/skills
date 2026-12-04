# skills

Agent skills and related tooling.

## Skills

| Skill | What it does |
| --- | --- |
| [`help-me-implement`](help-me-implement/SKILL.md) | Runs an end-to-end implementation workflow: a spec locked by interview, agents that implement and commit, parallel reviews, Bugbot and security checks, then format, lint, and test. |

## Install

Copy a skill directory into your Cursor skills folder:

```bash
cp -R help-me-implement ~/.cursor/skills/
```

Once this repo is published as a skills package, you can also install with:

```bash
npx skills add bosonseek/skills
```

## Test

```bash
npm test
```
