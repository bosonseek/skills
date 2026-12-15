# Agents — auto-run the pipeline

Run the steps in order, no confirmation between them, each one reported or escalated before
the next begins. The only stop is 2.3, where conflicts go to the user. The main chat
orchestrates, since a subagent cannot launch other subagents.

Three steps change code, and each one commits its own work through
[commit.md](commit.md): implement (2.1), aggregate (2.3), optimise (2.5). Review steps are
read-only.

## Models

| Step | `model` | Fallback |
| --- | --- | --- |
| 2.1 Implement | `claude-opus-5-5-high` | `gpt-6.3-astra-high` |
| 2.2 Review — Gemini | `gemini-4-neon-high` | `gemini-4-neon-medium` |
| 2.2 Review — Grok | `grok-4.7-high` | `grok-4.7-medium` |
| 2.2 Review — GPT | `gpt-6.3-astra-high` | `gpt-6.2-sol-high` |
| 2.3 Aggregate | `claude-sonnet-5-5-medium` | `gpt-6.2-sol-medium` |
| 2.4 Bugbot | `claude-sonnet-5-5-medium` | `composer-2.5` |
| 2.4 Security | `claude-opus-5-5-high` | `gpt-6.3-astra-high` |
| 2.5 Optimise | `claude-opus-5-5-high` | `gpt-6.3-astra-high` |

Every dispatch below takes its `model` from this table; the table is the only place a slug
lives.

A dispatch that rejects its model retries once on the fallback and the ledger notes the swap.
Both refused, or no fallback, means the ceiling applies — escalate rather than trying a third
model. Each report is capped at the word count its prompt names, and diffs are read `--stat`
first, then only the hunks that matter.

From 2.2 on, the diff is `git diff <fixed-point>...HEAD` and the commit list is
`git log <fixed-point>..HEAD --oneline`, with the fixed point recorded in Context.

## 2.1 Agent 1 — implement

One `Task`: `subagent_type: "generalPurpose"`, `model` from the 2.1 row,
`run_in_background: false`, `description: "Implement {slug}"`. It sees none of this
conversation:

```text
Full repository path: <absolute path>
Spec: read <spec file path> — that is the contract.
Ticket: <key, or "none">

Follow ~/.agents/skills/implement/SKILL.md and ~/.agents/skills/tdd/SKILL.md: one failing
test, then the minimum code to pass, in vertical slices. Typecheck and run the touched test
files as you go.

Reuse existing helpers, match local conventions, and touch only the files the spec names.
Leave stashing, pushing, and branch changes to the orchestrator.

When the spec is implemented, commit following
~/.cursor/skills/help-me-implement/references/commit.md.

Report under 300 words: files changed with a one-line reason each, exact commands run and
their outcomes, any deviation from the spec with the reason, and the commit hash and message.
```

No commit hash in the report means 2.1 is not done.

## 2.2 Review — three models in parallel

Three `Task`s in **one message**, so they run side by side: `subagent_type: "generalPurpose"`,
`run_in_background: false`, models from the table, descriptions `Review {slug} — Gemini`,
`Review {slug} — Grok`, `Review {slug} — GPT`. Each gets the same prompt:

```text
Full repository path: <absolute path>
Spec: read <spec file path> — that is the contract.
Diff: git diff <fixed-point>...HEAD
Commits: git log <fixed-point>..HEAD --oneline

Read-only: no edits, no commits, no git state changes.

Review the diff on two axes, as ~/.agents/skills/code-review/SKILL.md defines them:
- Standards: the repo's documented standards (CODING_STANDARDS.md, CONTRIBUTING.md, and
  the like) plus the smell baseline in that skill's step 3. Baseline smells are judgement
  calls, and a documented repo standard overrides them. Skip what tooling already enforces.
- Spec: requirements missing or partial, behaviour nobody asked for, and requirements that
  look implemented but wrong. Quote the spec line.

For each finding give: id (R1, R2, …), axis, severity (high / medium / low), file:line,
the evidence (quote the hunk), and a fix prompt — an instruction another agent could carry
out without seeing this review.

Report under 400 words. No findings is a valid report; say so.
```

The three reports go to 2.3 exactly as the reviewers wrote them.

## 2.3 Agent 2 — aggregate and apply

### Cross-check and merge

One `Task`: `subagent_type: "generalPurpose"`, `model` from the 2.3 row,
`run_in_background: false`, `description: "Aggregate {slug} reviews"`, carrying the repo path,
the spec file path, the diff command, and the three reports verbatim, each labelled with its
model:

```text
Cross-check and merge these three reviews. Read-only for now: no edits, no commits.

1. Cross-check. For each finding, open the code at file:line and confirm it says what the
   reviewer claims. Record which reviewers raised it.
2. Merge. One numbered list: severity, file:line, the required change, raised-by, and one
   fix prompt. Where reviewers flag the same line, keep the higher severity.
3. Conflicts. Make no assumptions. Anything below goes on a conflicts list with the
   options quoted from the reviewers, never resolved by you:
   - reviewers propose different fixes for the same issue;
   - one reviewer's finding contradicts another's;
   - a claim you cannot confirm from the code;
   - a fix that reaches a public API, schema, env var, contract, or something the spec
     marks out of scope.
4. Anything outside the spec goes to a follow-ups list and stays unfixed.

Report under 400 words: merged list, conflicts list (each with its 2–3 options), and
follow-ups.
```

### Settle conflicts with the user

The merged list goes through `/humanizer` and into chat. Then, for each conflict, one
`AskQuestion`: one conflict per turn, its 2–3 options with a recommendation, each answer
locked before the next. Text and option labels go through `/humanizer`. Every answer is
recorded against its conflict number. The user decides each one. Nothing is defaulted.

### Apply

Resume the same agent: `Task` with `resume: <aggregate agent id>`,
`description: "Apply {slug} review fixes"`, `run_in_background: false`, and no `model` (the
agent keeps its own):

```text
Decisions on the conflicts: <conflict number → chosen option, verbatim>.

Apply the merged list plus these decisions, nothing else. For each behavioural fix add or
update a test that would have failed before it. Keep every existing test alive and
unskipped. Follow-ups stay unfixed.

Then commit following ~/.cursor/skills/help-me-implement/references/commit.md.

Report under 300 words: finding number → what changed (file:line), or why it was left;
commands run and their outcomes; the commit hash and message.
```

An empty merged list with no conflicts skips the apply step, and the ledger says so.

## 2.4 Bugbot and security

Each runs as its own dispatch with its own ledger line, after 2.3 has committed, so both see
the review fixes. Both use `Diff: branch changes`.

### Bugbot

`/review-bugbot`: exactly one `bugbot` subagent, `description: "Bugbot"`,
`model` from the 2.4 Bugbot row, `run_in_background: false`.

### Security

`/review-security`: exactly one `security-review` subagent,
`description: "Security Review"`, `subagent_type: "security-review"`,
`model` from the 2.4 Security row, `run_in_background: false`. It computes the diff itself from the
repository path, so hand it the path rather than a diff.

### Merge

Combine Bugbot and Security into **one numbered findings list**: severity, `file:line`,
required change. Pass it through `/humanizer` before the user reads it. Deduplicate across
the two, and drop anything 2.3 already settled. Out-of-scope findings join the follow-ups
list.

Security findings that reach credentials, authentication, or data exposure outrank everything
else in the list, and they go to the user by name even when 2.5 fixes them.

## 2.5 Agent 3 — optimise

Empty findings list? Say so and move to Verify. Otherwise one `Task`:
`subagent_type: "generalPurpose"`, `model` from the 2.5 row,
`run_in_background: false`, `description: "Optimise {slug}"`, carrying the repo path, the
spec file path, and the findings list verbatim:

```text
Fix only the findings above. For each behavioural fix add or update a test that would have
failed before it. Keep every existing test alive and unskipped, and scope snapshot refreshes
to the single test file the change intentionally altered.

Then commit following ~/.cursor/skills/help-me-implement/references/commit.md.

Report under 300 words: finding number → what changed (file:line), or why it was
intentionally left; commands run and their outcomes; the commit hash and message.
```

Re-read the new commit's diff and confirm each finding is genuinely addressed. A surviving
high-severity finding earns a second optimise pass with a fresh subagent, and that is the
ceiling. Whatever stands after it goes to the user with your recommendation, so 2.4 and 2.5
never ping-pong.

**Done when** every dispatch (implement, the three reviews, aggregate, Bugbot, security,
optimise) holds a report or an escalation, every conflict has the user's answer, each
code-changing step that ran has a commit hash in the ledger, and the findings list is either
empty or addressed.
