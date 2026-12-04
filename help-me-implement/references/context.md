# Context

Post this checklist in chat and keep it current:

```
- [ ] Context + workspace ready
- [ ] Spec locked
- [ ] Agent 1 implemented, committed
- [ ] Gemini, Grok, GPT reviewed
- [ ] Agent 2 merged reviews, conflicts settled, committed
- [ ] Bugbot + security reviewed
- [ ] Agent 3 addressed findings, committed
- [ ] Final format, lint, test green
```

A Jira ticket is optional.

**Key given** (`SEA-15882`, or a `/browse/SEA-15882` URL): fetch it from the Atlassian MCP
server (`user-Atlassian`) — `getAccessibleAtlassianResources` for the `cloudId`, then
`getJiraIssue` with `issueIdOrKey`, `responseContentFormat: "markdown"`, and
`fields: ["summary","description","status","issuetype","priority","labels","components","comment"]`.
On an auth failure call `mcp_auth` once and retry; if it still fails, ask the user to paste
the ticket body rather than inventing requirements.

**No key**: the chat request is the source of intent. Work from it, skip Jira, skip ticket
prefixes. Asking for a ticket is unnecessary.

Then:

- **Slug** = the ticket key when there is one, else a short kebab topic. It names the spec
  file, the agents, and the branch.
- Rename the chat once via `cursor-app-control` `rename_chat`: `{TICKET} {3–5 word topic}`,
  or just the topic with no ticket.
- Home directory as root? Identify the project and `move_agent_to_root` **before** any
  edit, install, or new file.
- Branch: stay on the current feature branch. From the default branch, create
  `{slug}-{kebab-topic}` (never double-prefixing the key).
- Record the pre-work fixed point: `git rev-parse HEAD`. The Agents phase reviews against it.
- Unrelated uncommitted changes in the tree? Stop and tell the user; their work stays
  untouched, and the agents' commits must not pick it up.

**Done when** the slug, branch, and fixed point are settled, and chat holds 5 lines or
fewer on goal, acceptance criteria, and unknowns.
