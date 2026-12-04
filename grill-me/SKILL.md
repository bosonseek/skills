---
name: grill-me
description: >-
  A relentless interview to sharpen a plan or design. Use when the user
  invokes /grill-me or asks to be grilled on a plan or design.
disable-model-invocation: true
---

# Grill me

Run a grilling session as an interview.

## Style

Use interview style, one question at a time, let me choose from suggested options in the dialog box with better formatting or enter a short answer.

## How to run

1. Ground questions in the actual code, schema, or docs. Do not invent APIs.
2. Ask exactly one question per turn. Never dump a questionnaire.
3. Present options with the **AskQuestion** tool (the dialog box). Do not list numbered options only in chat.
4. Accept a dialog selection or a short override typed in chat. Either is a valid answer.
5. Lock the answer in one line, then ask the next question in the same turn (next AskQuestion).
6. Do not implement unless asked.
7. After a coherent set of decisions, recap locked answers in chat before the next round.

## Dialog formatting

Use AskQuestion with:

- **title:** `Grilling Qn — <short topic>`
- **prompt:** the question in one sentence, then at most two short sentences of grounded context. No option text in the prompt.
- **options:** 2–4 choices. Each `label` is a complete, scannable sentence (under ~100 chars). Put `(recommended)` at the end of the preferred option’s label when you have one. `id` is `"1"`, `"2"`, `"3"`.

Do not cram the full type dump or a table into the prompt. If extra schema is needed, one short sentence is enough.

The user can pick an option or use **Other** / type a short answer in chat.

## After each answer (chat)

```markdown
**Qn locked:** <decision>
```

Then immediately send the next AskQuestion. Do not re-ask a locked question.
