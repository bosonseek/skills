# skills

Agent skills and related tooling.

## Skills

| Skill | What it does |
| --- | --- |
| [`help-me-implement`](help-me-implement/SKILL.md) | Runs an end-to-end implementation workflow: a spec locked by interview, agents that implement and commit, parallel reviews, Bugbot and security checks, then format, lint, and test. |
| [`grill-me`](grill-me/SKILL.md) | Interviews you one question at a time to sharpen a plan or design (`/grill-me`). |
| [`implement`](implement/SKILL.md) | Implements work from a spec or tickets, using TDD where seams allow, then code-review and commit. |
| [`tdd`](tdd/SKILL.md) | Red-green TDD reference: good tests, placement, anti-patterns, and the loop. |
| [`code-review`](code-review/SKILL.md) | Parallel Standards and Spec review of a diff since a fixed point. |
| [`code-review-it`](code-review-it/SKILL.md) | Read-only review for humans: three models, Bugbot, security — separate table per source (`/code-review-it`). |
| [`SEEK-raise-pr`](SEEK-raise-pr/SKILL.md) | Creates or updates a GitHub PR from committed branch changes (SEEK conventions). |

### `help-me-implement` — check required skills

The workflow calls other skills by path. Install `help-me-implement` first, then confirm the companions below exist before you invoke `/help-me-implement`. If anything is missing, use `/find-skills` and `npx skills add <owner/repo@skill> -g -y`, or copy the skill into the path the workflow expects (see [help-me-implement/SKILL.md](help-me-implement/SKILL.md) — *When a skill turns out to be missing*).

| Skill | Typical path |
| --- | --- |
| `humanizer` | `~/.cursor/skills/humanizer/SKILL.md` |
| `grill-me` | `~/.cursor/skills/grill-me/SKILL.md` |
| `caveman` | `~/.agents/skills/caveman/SKILL.md` |
| `implement` | `~/.agents/skills/implement/SKILL.md` |
| `tdd` | `~/.agents/skills/tdd/SKILL.md` |
| `code-review` | `~/.agents/skills/code-review/SKILL.md` |
| `code-review-it` | `~/.cursor/skills/code-review-it/SKILL.md` |
| `find-skills` | `~/.agents/skills/find-skills/SKILL.md` |
| `review-bugbot` | `~/.cursor/skills-cursor/review-bugbot/SKILL.md` |
| `review-security` | `~/.cursor/skills-cursor/review-security/SKILL.md` |

Quick check (prints paths that are missing):

```bash
for p in \
  ~/.cursor/skills/help-me-implement/SKILL.md \
  ~/.cursor/skills/code-review-it/SKILL.md \
  ~/.cursor/skills/humanizer/SKILL.md \
  ~/.cursor/skills/grill-me/SKILL.md \
  ~/.agents/skills/caveman/SKILL.md \
  ~/.agents/skills/implement/SKILL.md \
  ~/.agents/skills/tdd/SKILL.md \
  ~/.agents/skills/code-review/SKILL.md \
  ~/.agents/skills/find-skills/SKILL.md \
  ~/.cursor/skills-cursor/review-bugbot/SKILL.md \
  ~/.cursor/skills-cursor/review-security/SKILL.md
do
  test -f "$p" || echo "missing: $p"
done
```

No output means every listed file is present. Bugbot and security review also need the `bugbot` and `security-review` subagent types in Cursor; without them, stop at the review steps in the workflow doc.

## Install

Copy skill directories into the path each workflow expects:

```bash
# Cursor skills folder
cp -R help-me-implement code-review-it grill-me SEEK-raise-pr ~/.cursor/skills/

# User agents skills folder (used by help-me-implement subagents)
cp -R implement tdd code-review ~/.agents/skills/
```

Or install from the public repo:

```bash
npx skills add bosonseek/skills
```

## Test

```bash
npm test
```
