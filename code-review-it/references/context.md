# Context

Post this checklist in chat and keep it current (ledger only until the Report phase):

```
- [ ] Context ready (fixed point, spec, slug)
- [ ] Gemini, Grok, GPT reviewed
- [ ] Bugbot + security reviewed
- [ ] Table report posted
```

**Slug** — ticket key when there is one, else a short kebab topic from the branch or the user's request. It names the agents in the ledger.

**Fixed point** — what to diff against. Use whatever the user gave: a commit SHA, branch, tag, `main`, or a recorded pre-review `git rev-parse HEAD`. If they did not specify one, use the merge-base with the repo's default branch:

```bash
git merge-base HEAD origin/main   # or origin/master
```

Capture once:

- `git diff <fixed-point>...HEAD` (three-dot)
- `git log <fixed-point>..HEAD --oneline`

Confirm `git rev-parse <fixed-point>` resolves. An empty diff stops here with a one-line explanation.

**Spec** — the contract for the **Spec** review axis. Resolve in this order:

1. Path the user passed with `/code-review-it`.
2. Spec file from a prior `/help-me-implement` run under `docs/`, `specs/`, or `.scratch/` matching the slug or branch.
3. Issue references in commit messages — fetch when your issue-tracker workflow applies.
4. If nothing is found, ask once where the spec is. If there is none, reviewers still run the **Standards** axis; **Spec** findings are limited to scope creep vs the user's one-line goal in chat.

Then:

- Home directory as root? Identify the project and `move_agent_to_root` **before** launching review subagents.
- Branch: stay on the current feature branch; do not switch unless the user asked to review another checkout.
- Unrelated uncommitted changes? Note them in the report header if they might affect the diff; do not modify the tree.

**Done when** slug, fixed point, spec source (or explicit "no spec"), and repo path are settled. Do not post findings until the Report phase.