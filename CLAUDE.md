# listallwebapp

## Stack

SvelteKit · TypeScript · Drizzle ORM · SQLite (bun:sqlite) · Tailwind CSS v4 · Bun

## Mandatory Workflow Rule

After every significant task — feature implementation, architecture decision, schema change, refactor — invoke the `critic` subagent:

> Use the critic subagent to review this work.

The critic runs after `webapp-builder` and `code-reviewer`, never before them.

## Subagents

| Agent | Purpose | Skills loaded |
|---|---|---|
| `webapp-builder` | Build features, routes, schema, API | stack-conventions, db-patterns, component-patterns |
| `code-reviewer` | Review code quality and correctness | stack-conventions, anti-patterns |
| `critic` | Challenge all decisions and find simpler paths | anti-patterns |

See agent files in `.claude/agents/`.

## Skills

| Skill | Loaded by | Direct invoke |
|---|---|---|
| `stack-conventions` | webapp-builder, code-reviewer | `/stack-conventions` |
| `db-patterns` | webapp-builder | `/db-patterns` |
| `component-patterns` | webapp-builder | `/component-patterns` |
| `anti-patterns` | code-reviewer, critic | `/anti-patterns` |
| `commit` | — (user-invocable only) | `/commit` |
| `visual-verification` | — (use when running verification loop) | `/visual-verification` |

See skill files in `.claude/skills/`.

## Architecture Principles

- Monolithic: one SvelteKit app, one SQLite file, one process
- No microservices, no Docker Compose for local dev, no message queues
- Use server-side load functions and form actions before reaching for API routes
- SQLite is the database; do not add PostgreSQL unless concurrent multi-writer requirements are demonstrated

---

## Visual Verification Loop (MANDATORY)

**Enforcement rule:** After every implementation change — feature, bug fix, style change, schema change — you MUST run the visual verification loop before marking any phase or task complete. No phase is done until this loop passes with zero issues.

See `.claude/skills/visual-verification/SKILL.md` for the full procedure.

### MCP Tools for Browser Testing

Three Playwright MCP servers are pre-configured in `.mcp.json`:

| Server | Viewport | Purpose |
|---|---|---|
| `playwright-desktop` | 1440×900 | Desktop layout |
| `playwright-tablet` | iPad Pro | Tablet responsive |
| `playwright-mobile` | iPhone 15 | Mobile responsive |

**Before first use, install Playwright browsers:**
```bash
npx playwright install chromium
```

### Session Folders

All verification sessions are saved to `verification-sessions/` (gitignored). Each session folder is named `YYYYMMDD-HHMMSS-phase-N-iterM/` and contains screenshots and a `session.md` log.

### Zero Tolerance Policy

- No issue may be deferred to a later phase
- Every layout problem, missing element, console error, or UX issue must be fixed before the phase is complete
- Repeat the loop until screenshots are clean across all three viewports

### Loop Summary

1. Create `verification-sessions/YYYYMMDD-HHMMSS-phase-N-iterM/` folder
2. Start dev server (`bun dev`)
3. Use all three playwright MCP servers to navigate and screenshot all relevant UI states
4. Read browser console logs for errors
5. Analyze all screenshots critically (layout, design, responsiveness, functionality)
6. If any issue found: fix it, create next iteration folder, return to step 2
7. When zero issues: stop server, session complete
8. Phase complete only when latest iteration has zero issues

### Skills

| Skill | Loaded by | Direct invoke |
|---|---|---|
| `visual-verification` | — | `/visual-verification` |
