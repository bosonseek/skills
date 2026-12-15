# Agents — review dispatch (read-only)

Run the steps in order. The main chat orchestrates. **No user-facing findings until the Report phase.**

Every step is read-only: no edits, commits, or git state changes. This skill gathers opinions for a **human reviewer** — it does not merge, rank, or resolve disagreements across reviewers.

## Models

| Step | `model` | Fallback |
| --- | --- | --- |
| 1 Review — Gemini | `gemini-4-neon-high` | `gemini-4-neon-medium` |
| 1 Review — Grok | `grok-4.7-high` | `grok-4.7-medium` |
| 1 Review — GPT | `gpt-6.3-astra-high` | `gpt-6.2-sol-high` |
| 2 Bugbot | `claude-sonnet-5-5-medium` | `composer-2.5` |
| 2 Security | `claude-opus-5-5-high` | `gpt-6.3-astra-high` |

Every dispatch takes its `model` from this table. A rejected model retries once on the fallback; both refused means escalate. Diffs are read `--stat` first, then only the hunks that matter.

The diff is `git diff <fixed-point>...HEAD` and the commit list is `git log <fixed-point>..HEAD --oneline`, with the fixed point from Context.

**Two-axis rubric:** `code-review/SKILL.md` in this repo, or `~/.agents/skills/code-review/SKILL.md` when installed globally. Step 3 there (standards sources and smell baseline) applies to every reviewer prompt below.

## 1 Review — three models in parallel

Three `Task`s in **one message**: `subagent_type: "generalPurpose"`, `run_in_background: false`, models from the table, descriptions `Review {slug} — Gemini`, `Review {slug} — Grok`, `Review {slug} — GPT`. Each gets the same prompt:

```text
Full repository path: <absolute path>
Spec: read <spec file path>, or the user's review goal in chat when there is no spec file — that is the contract.
Diff: git diff <fixed-point>...HEAD
Commits: git log <fixed-point>..HEAD --oneline

Read-only: no edits, no commits, no git state changes.

Audience: a human reviewer deciding what to change. Be direct and specific; do not merge or
defer to other reviewers.

Review the diff on two axes, as the code-review skill defines them:
- Standards: the repo's documented standards (CODING_STANDARDS.md, CONTRIBUTING.md, and
  the like) plus the smell baseline in that skill's step 3. Baseline smells are judgement
  calls, and a documented repo standard overrides them. Skip what tooling already enforces.
- Spec: requirements missing or partial, behaviour nobody asked for, and requirements that
  look implemented but wrong. Quote the spec line or the user's stated goal.

For each finding give: id (R1, R2, …), axis (Standards | Spec), severity (high | medium | low),
file:line, a one-line summary, a short evidence quote from the hunk, and feedback — what you
would tell the human reviewer to consider or change.

Report under 400 words. No findings is a valid report; say so.
```

Hold each report separately (label: Gemini, Grok, GPT). Parse findings into table rows in the Report phase; do not show raw reports to the user.

## 2 Bugbot and security

Each runs as its own dispatch with its own ledger line. Both use `Diff: branch changes`.

### Bugbot

`/review-bugbot`: exactly one `bugbot` subagent, `description: "Bugbot"`, `model` from the Bugbot row, `run_in_background: false`. Capture findings internally; do not print to the user until Report.

### Security

`/review-security`: exactly one `security-review` subagent, `description: "Security Review"`, `subagent_type: "security-review"`, `model` from the Security row, `run_in_background: false`. Hand it the repository path only.

Hold Bugbot and Security rows for Report. Do not deduplicate across reviewers or tools — the human reviewer triages overlap.

**Done when** every dispatch (three model reviews, Bugbot, security) holds a report or an escalation, and the orchestrator can render [report.md](report.md).