---
name: stack-conventions
description: Technology stack choices and conventions for this project. Reference when building or reviewing code.
---

## Stack

| Layer | Choice | Rationale |
|---|---|---|
| Runtime | Bun | Fast install, built-in SQLite, native TypeScript |
| Framework | SvelteKit | Simple full-stack, no RSC complexity |
| Database driver | bun:sqlite | Zero dependency, built into Bun runtime |
| ORM | Drizzle ORM | Type-safe, SQL-like syntax, lightweight |
| Language | TypeScript | Auto-configured by SvelteKit |
| Styling | Tailwind CSS v4 | Utility-first, minimal config |

## Project structure

```
src/
  lib/
    db/
      index.ts        # database connection singleton
      schema.ts       # Drizzle schema definitions
  routes/
    +layout.svelte    # root layout
    +page.svelte      # home page
    +page.server.ts   # server-side load and form actions
local.db              # SQLite database file (gitignored)
drizzle.config.ts     # Drizzle Kit config
```

## Database connection

```typescript
// src/lib/db/index.ts
import { Database } from 'bun:sqlite';
import { drizzle } from 'drizzle-orm/bun-sqlite';
import * as schema from './schema';

const sqlite = new Database('local.db');
export const db = drizzle(sqlite, { schema });
```

## Conventions

- One database file: `local.db` in project root
- Schema in `src/lib/db/schema.ts`, one exported const per table
- Load functions fetch data; form actions mutate data
- No API routes (`+server.ts`) unless a non-browser client requires the endpoint
- Tailwind classes in markup; no CSS modules or styled components
- `bun run dev` starts dev server; `bun run build` for production
