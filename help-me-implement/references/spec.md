# Spec — lock it before code

Follow `/grill-me`: one `AskQuestion` per turn, grounded options with a recommendation.
Settle what the ticket and repo leave open:

- Observable behaviour and acceptance criteria.
- Files, modules, existing helpers to reuse — search before proposing anything new.
- Test seams, and what the first failing test asserts.
- Out of scope, plus anything that would change a public API, schema, or env var.

**Done when** every acceptance criterion has an owning file and a test seam, and the
out-of-scope list is written down. Two consecutive rounds that add no new decision mean the
spec is locked as it stands.

Then write the spec through `/humanizer` to `"$TMPDIR/help-me-implement/{slug}-spec.md"`: goal,
behaviour, files to touch, test plan, out of scope, ticket key and URL if any. That file is
the contract every later agent reads — later phases pass the path, never the content, which
is what keeps the agents cheap.

Production code waits for the Agents phase.
