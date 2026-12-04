---
name: help-me-implement
description: End-to-end implementation workflow — optional Jira context, a spec locked with /grill-me, then auto-run agents that implement and commit, review in parallel on three models, merge the reviews (asking the user about conflicts), run Bugbot and security, optimise, and finish with format/lint/test. Use when the user invokes /help-me-implement, with or without a Jira ticket id such as SEA-15882 or a browse link.
disable-model-invocation: true
---

# Help me implement

One request from intent to committed, verified code. The user's global rules (interview style, TDD, reuse before inventing, change only what was asked, package
manager order, prove it with commands) hold throughout.

## Two registers

`/caveman` (full) owns the ledger and the progress checklist. Those lines are status, not prose.

Everything a human reads or decides on goes through `/humanizer` in embedded mode, which returns the final text only: phase reports, the merged findings list, the text and option labels of any `AskQuestion`, the spec file, and every commit message (Conventional Commits style; see [references/commit.md](references/commit.md)). Internal agent-to-agent reports stay raw, since no human reads them.

## Phases

Run the phases in table order. Read each phase file when that phase starts, not before, and end a phase only when its own **Done when** is met.

| Phase | Read |
| --- | --- |
| Context | [references/context.md](references/context.md) |
| Spec | [references/spec.md](references/spec.md) |
| Agents | [references/agents.md](references/agents.md) |
| Verify | [references/verify.md](references/verify.md) |

Committing is not a phase. The implement, aggregate, and optimise agents commit their own
work through [references/commit.md](references/commit.md).

## Pass ceilings

Every dispatch ends one of two ways: a **report in hand**, or an **escalation** to the user. Nothing stays running, and nothing repeats without a ceiling.

- **Blocking dispatch.** Each `Task` carries `run_in_background: false`, so control comes back only once the agent has finished. Parallel reviewers go out as several `Task`s in one message, each still blocking. The dispatch is the wait; polling with `AwaitShell` adds nothing.
- **Complete means reported.** A run is done when its report arrives carrying the fields
  its prompt asked for. A dispatch that errors, returns nothing, or drops a required
  field earns exactly one retry with the same prompt.
- **Two attempts, then escalate.** Every loop shares this ceiling: retrying a dispatch,
  re-running optimise on a surviving finding, re-running a failing check. On the second
  failure, stop and hand the user what still stands — the shortest decisive output, and
  your recommended next move.
- **Ledger in chat.** One line per dispatch, `2.1 attempt 1 → reported`.

## When a skill turns out to be missing

Reach for each skill as its phase names it; no upfront inventory. When one proves absent —
the Skill call fails, or the path the phase points at holds nothing — name it, say which
phase it carries, and ask once with `AskQuestion`: install it via `/find-skills` and
`npx skills add <owner/repo@skill> -g -y` (recommended), continue with the global rules
standing in for it, or stop. Recheck once after an install; still absent means the flow
runs without it, said out loud.

## Guardrails

- The spec locks before code, and a failing test comes before each fix.
- Scope stays what was asked; tempting nearby fixes live in the follow-ups list.
- Commits come only from the implement, aggregate, and optimise agents, on green and on the
  current branch, with no amend, force-push, or push.
- One `AskQuestion` with 2–3 options and a recommendation when the request contradicts
  the code, or a change reaches a public API, schema, or contract.
