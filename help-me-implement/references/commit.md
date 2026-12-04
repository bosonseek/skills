# Commit — the recipe every code-changing agent follows

Implement, aggregate, and optimise each end by committing their own work this way. This is
not a phase; the orchestrator never commits.

## 1. Gate on green

Run the checks in [verify.md](verify.md) on the affected area. Red after two fix attempts
means no commit: report the failing command and its shortest decisive line instead.

## 2. Stage only your own files

```bash
git add <each path you changed>
git status --short
git diff --cached --stat
```

Leave anything you did not change unstaged. `.env`, key files, credentials, or build output
in the staged set get unstaged (`git restore --staged <path>`) and named in the report.

## 3. Write the message

Write it through `/humanizer` in embedded mode (`~/.cursor/skills/humanizer/SKILL.md`), which
returns the final text only. Conventional Commits style:

```text
feat(scope): short summary of the behaviour change

SEA-15882 — one short line on why, when it adds something.
```

Type is `feat`, `fix`, `refactor`, `test`, or `chore`; scope is the module touched. Subject
under 72 chars, imperative, describing behaviour rather than files. Ticket key included when
there is one. Second line only when it carries the "why".

## 4. Commit

On the current branch, using a heredoc so multi-line messages survive:

```bash
git commit -m "$(cat <<'EOF'
<the message>
EOF
)"
git log -1 --oneline
```

No `--amend`, no `--no-verify`, no force-push, no push, no branch switch. A failing
pre-commit hook counts as red: fix it and make a new commit attempt within the same two-try
ceiling.

**Done when** `git log -1 --oneline` shows the new commit, and its hash and message are in
the report.
