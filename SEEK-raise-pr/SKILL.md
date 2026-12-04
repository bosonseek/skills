---
name: SEEK-raise-pr
description: Creates a GitHub pull request from the current branch using only committed changes, documents JIRA links when inferrable from the branch, and uses emojis in the description headings for scannability while keeping the title plain. Use when the user asks to raise a PR, open a pull request, update PR description, or run raise-pr workflows. Never commits or pushes unless explicitly asked.
type: skill
metadata:
  author: "@jclarnette"
  tags:
    - git
    - pull-request
    - pr
    - github
    - gh
---
# SEEK: Raise pull request

## Prose

Run the proposed title and body through `/humanizer` in embedded mode, which returns the final text only, before showing them for confirmation. Do the same for every revision, and for the text and option labels of every choice this skill puts to the user: the create/update confirmation under [Hard rules](#hard-rules), the push question under [Git state](#git-state), and the (A) or (B) offer when `gh` is missing or unauthenticated. A title and description printed next to a compare link are still the PR description, so they go through humanizer first.

This skill's conventions outrank humanizer where they disagree:

- Section heading emojis in the body stay, though humanizer §20 reads heading decoration as a tell. The title carries no emoji.
- Checklist lines keep their emoji and their `[ ]` / `[x]` shape.
- A repo's `.github/PULL_REQUEST_TEMPLATE.md` outranks both. Its headings, casing, bold labels, and checklist wording stay exactly as the repo wrote them; humanizer edits only the prose you add under them.

Everything else follows humanizer. No em dashes, no bold labels decorating bullets, no inflated significance in the Why section, and no bullet that restates its own heading.

## Hard rules

- **Before** `gh pr create` or `gh pr edit`: show the proposed title and full description; use AskQuestion tool to confirm user action:
  - Create/update the PR with the proposed title and description
  - Revise the title or description
  - Cancel
- **Assignee:** always assign the authenticated GitHub user (`@me`) on create and when updating an existing PR (see [Assignee](#assignee)).
- If the repo requires **signed commits**, the user should commit in their own terminal so signing keys unlock.

## Never

- Never commit, stage, or push unless the user explicitly asks — the user owns git history, signing keys, and when changes land on the remote.
- Never include unstaged or uncommitted changes in the PR title or body — reviewers merge commits, not your working tree; use `<base>...HEAD` only.
- Never run `gh` in Cursor without `required_permissions: ["all"]` — the sandbox cannot read the keyring-backed session from `gh auth login`.
- Never call `gh pr create` or `gh pr edit` when the branch is not on the remote — stop and give the exact `git push -u origin <branch>` command first.
- Never create a new PR when `gh pr list --head <branch>` already returns one — update with `gh pr edit` instead.
- Never use Buildkite `:shortcode:` emojis in titles or bodies — GitHub renders Unicode emojis; shortcodes appear as literal text.
- Never put an emoji in the PR title, Unicode or otherwise — the title is plain text, and the body section headings carry the emojis.
- Never mark checklist items `[x]` unless the committed diff supports the claim — path heuristics are hints, not proof of testing or doc review.

## Git state

1. Note **staged/uncommitted** changes: do not stop the workflow; say the PR body reflects **commits only** and give exact commands to commit if they want those changes included (do not commit for them).
2. Use AskQuestion tool to confirm user action on the following: If commits exist that are **not pushed**, ask the user to:
   - Give the exact `git push` command (with upstream if needed)
   - Raise/Update the PR without pushing the committed changes
   - Push committed changes & Raise/Update the PR

## GitHub CLI in Cursor

Sandboxed runs cannot read the user’s `gh` credentials unless the terminal invocation requests full access.

- For **every** `gh` command (`gh auth status`, `gh pr list`, `gh pr create --assignee @me`, `gh pr edit --add-assignee @me`, etc.), run the terminal tool with **`required_permissions: ["all"]`** (or equivalent full permissions for the environment).
- Outside Cursor, run `gh` normally.

If `gh` is missing or not authenticated: stop and offer (A) `gh auth login` then retry, or (B) output title + description + a markdown compare/create link for the web UI.

## Workflow

1. Resolve **default base branch** (usually `main`); use `git merge-base <base> HEAD` and `git log` / `git diff <base>...HEAD` for the summary.
2. **Existing PR:** `gh pr list --head <current-branch>` (with full permissions). If one exists, update via `gh pr edit` (include assignee flags; see [Assignee](#assignee)) instead of creating.
3. **Template:** If `.github/PULL_REQUEST_TEMPLATE.md` exists and has sections similar to this skill's default structure, merge content into the template using the template's headings; otherwise use the default structure below.
4. **JIRA:** When the branch name suggests a ticket, link `https://myseek.atlassian.net` (complete path/slug as inferable).
5. **PR checklist (infer from `base...HEAD` paths):** Use `git diff --name-only <base>...HEAD` (or equivalent) on committed changes only. When filling the default checklist below:
   - **Documentation or metadata updated** → use `[x]` if any changed path is a Markdown file (`*.md`, any directory). Otherwise `[ ]`.
   - **Code changes tested** → use `[x]` if any changed path name ends with `test.ts` or `test.tsx` (e.g. `foo.test.ts`, `foo.test.tsx`, `integration-test.ts`, `foo.snapshot.test.ts`). Otherwise `[ ]`.
6. **Emojis:** Add Unicode emojis to the body only, never the title (see [Emojis](#emojis)). Keep them purposeful — one emoji per section heading or bullet group, not every line.
7. After create/update: print the PR URL as **plain text** and again as a **markdown link** (e.g. `[Open PR](https://github.com/org/repo/pull/23)`).

## Talent Search Automat migration GIF

When the pull request is part of the Talent Search Gantry-to-Automat migration in `talentsearch-systems`, use this GIF under the template's GIF heading. Do not pick a different one.

```text
https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExYTA3bTM5OTZmZG8xc21mYTRyYjRmaDFta2xkdmZtNmJyaHg0d3BrMyZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/ybnrXkdf8jAxIkMuwr/giphy.gif
```

## Assignee

Use `@me` so `gh` resolves the user authenticated via `gh auth login` (no need to look up login manually).

| Action                            | Flag                 |
| --------------------------------- | -------------------- |
| `gh pr create`                    | `--assignee @me`     |
| `gh pr edit` (new or existing PR) | `--add-assignee @me` |

Include assignee flags on the same `gh pr create` / `gh pr edit` invocation as title and body (after AskQuestion confirmation). Re-running `--add-assignee @me` on an already-assigned PR is harmless.

## Emojis

Use emojis so reviewers can scan the PR quickly. Prefer Unicode emojis (GitHub renders them everywhere); do not use Buildkite `:shortcode:` syntax.

| Context                          | Emoji |
| -------------------------------- | ----- |
| Summary / what changed           | 📝    |
| Why / motivation                 | 💡    |
| Impact, risk, or breaking change | ⚠️    |
| Dependencies or related work     | 🔗    |
| Test plan                        | 🧪    |
| JIRA ticket                      | 🎫    |
| Documentation                    | 📚    |
| CI / pipeline / infra            | ⚙️    |
| Screenshots or visuals           | 📸    |
| Checklist / done                 | ✅    |

**Title:** no emoji. Plain text, as in `Document Buildkite pipeline emojis`.

## Default description shape (no repo template)

**Title:** short, action-oriented summary, no emoji.

**Body:**

## 📝 What changed

- …

## 💡 Why

- …

## ⚠️ Impact

- … (when applicable)

## 🧪 Test plan

- … (when applicable)

## 🎫 JIRA

- … (when inferrable from branch name)

## 📸 Screenshots

- … (when applicable)

**Checklist** (apply the inference rules in Workflow step 5; do not leave these as static `[ ]` when the diff justifies checking them):

- [ ] 🧪 Code changes tested
- [ ] 📚 Documentation or metadata updated
