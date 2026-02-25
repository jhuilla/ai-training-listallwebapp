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

See skill files in `.claude/skills/`.

## Architecture Principles

- Monolithic: one SvelteKit app, one SQLite file, one process
- No microservices, no Docker Compose for local dev, no message queues
- Use server-side load functions and form actions before reaching for API routes
- SQLite is the database; do not add PostgreSQL unless concurrent multi-writer requirements are demonstrated
