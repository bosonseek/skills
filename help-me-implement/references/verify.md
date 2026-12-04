# Verify — format, lint, test

Every commit in this flow is gated on these three checks (see [commit.md](commit.md)). The
Verify phase runs them once more at the end, over everything since the fixed point.

Package manager comes from the lockfile: `pnpm-lock.yaml` → pnpm, `yarn.lock` → yarn,
`package-lock.json` → npm.

Nx repos (`nx.json` present) — affected only. Before a commit:

```bash
pnpm exec nx format:write --uncommitted
pnpm exec nx affected -t lint,test
```

In the Verify phase, with base set to the fixed point:

```bash
pnpm exec nx format:check --base=<fixed-point>
pnpm exec nx affected -t lint,test --base=<fixed-point>
```

Otherwise the repo's own scripts, scoped to the change:

```bash
pnpm run format          # or prettier/biome on the changed files
pnpm run lint
pnpm test -- --changedSince=<fixed-point>
```

Fix failures inside the files already touched: apply the formatter, resolve lint issues with
real fixes, and fix code or tests while keeping them all running. Refresh a stale snapshot
only on the specific test file this change altered (`--testFile=X -u`); a mismatch that looks
like a real bug means fixing the code instead.

Two fix attempts per failing check, then the ceiling applies: hand over the command, its
shortest decisive line, and a recommendation, with nothing committed.

In the Verify phase the orchestrator only runs the checks. Red there goes to one optimise
dispatch (Agents 2.5) with the failing output as its findings, and that agent commits the
fix. Still red after it means escalating to the user.

**Done when** format, lint, and test have each been run and reported with their exact
commands. Green is a claim backed by command output.
