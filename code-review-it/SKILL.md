---
name: code-review-it
description: Read-only multi-model code review for human triage — pin a fixed point and spec, run three parallel model reviews plus Bugbot and security, then deliver one table-formatted feedback report per source. No merge, edits, or commits. Use when the user invokes /code-review-it on a diff, branch, or work in progress.
disable-model-invocation: true
---

# Code review it

Review committed work on the current branch: parallel model feedback, Bugbot and security, then one table report for a **human reviewer**. **Read-only end to end** — no merging reviewer opinions, no file edits, and no commits.

## Two registers

`/caveman` (full) owns the ledger and the progress checklist. Those lines are status, not prose.

The user sees **one** outcome: [references/report.md](references/report.md) after every dispatch has finished. Do not post raw reviewer prose or per-tool output in chat before that. Internal agent reports stay raw. The final tables go through `/humanizer` in embedded mode.

## Phases

Run the phases in table order. Read each phase file when that phase starts, not before, and end a phase only when its own **Done when** is met.

| Phase | Read |
| --- | --- |
| Context | [references/context.md](references/context.md) |
| Agents | [references/agents.md](references/agents.md) |
| Report | [references/report.md](references/report.md) |

## Pass ceilings

Every dispatch ends one of two ways: a **report in hand**, or an **escalation** to the user. Nothing stays running, and nothing repeats without a ceiling.

- **Blocking dispatch.** Each `Task` carries `run_in_background: false`. Parallel reviewers go out as several `Task`s in one message, each still blocking.
- **Complete means reported.** A dispatch that errors, returns nothing, or drops a required field earns exactly one retry with the same prompt.
- **Two attempts, then escalate.** On the second failure, stop and hand the user the shortest decisive output and your recommended next move.
- **Ledger in chat.** One line per dispatch during Agents; the table report comes only in the Report phase.

## When a skill turns out to be missing

Name the missing skill, say which phase needs it, and ask once with `AskQuestion`: install via `/find-skills` and `npx skills add <owner/repo@skill> -g -y` (recommended), continue with global rules standing in, or stop.

Companion skills: `code-review` (two-axis rubric), `review-bugbot`, `review-security`, `humanizer`, `caveman`. See the repo [README.md](../README.md) for typical install paths.

## Guardrails

- No edits, commits, staging, or format/lint/test runs in this skill.
- Feedback is advisory; the human reviewer decides what to fix. Scope for **Spec** axis is the spec file or the user's stated goal.