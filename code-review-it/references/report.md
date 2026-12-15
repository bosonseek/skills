# Report — table output (human reviewer)

Run only after [agents.md](agents.md) **Done when** is met. This is the **first and only** user-facing output for `/code-review-it`.

Turn each held review into tables for a **human reviewer**. Do not merge model opinions, pick winners, or hide disagreement — present each source separately. Pass the full message through `/humanizer` in embedded mode, then post it once.

```markdown
## Code review — {slug}

**Diff:** `{fixed-point}...HEAD` · **Commits:** {count} · **Spec:** {path or "chat goal"}

*Feedback only — you decide what to act on. The same line may appear in more than one table.*

### Gemini

| ID | Severity | Axis | Location | Summary | Evidence | Feedback |
| --- | --- | --- | --- | --- | --- | --- |
| R1 | high | Spec | `path:42` | … | "…" | … |

### Grok

| ID | Severity | Axis | Location | Summary | Evidence | Feedback |
| --- | --- | --- | --- | --- | --- | --- |
| R1 | medium | Standards | `path:10` | … | "…" | … |

### GPT

| ID | Severity | Axis | Location | Summary | Evidence | Feedback |
| --- | --- | --- | --- | --- | --- | --- |
| — | — | — | — | *No findings* | — | — |

### Bugbot

| Severity | Location | Finding |
| --- | --- | --- |
| high | `path:7` | … |

### Security

| Severity | Location | Finding |
| --- | --- | --- |
| high | `path:3` | … |

### Summary

| Source | High | Medium | Low | None |
| --- | --- | --- | --- | --- |
| Gemini | … | … | … | … |
| Grok | … | … | … | … |
| GPT | … | … | … | … |
| Bugbot | … | — | — | … |
| Security | … | — | — | … |
```

Rules:

- Sort rows within each model table by severity (high → medium → low), then `location`.
- **Location** uses `` `file:line` ``. **Evidence** is a short quoted hunk fragment.
- If a model reports no findings, keep the section and one row: *No findings* in Summary column only (other columns `—`).
- Omit **Bugbot** or **Security** headings when that tool returned no issues; record `0` in Summary.
- No prose before `## Code review`. No deduplication across tables.

**Done when** the formatted message is in chat and the context checklist marks the table report posted.