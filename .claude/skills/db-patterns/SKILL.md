---
name: db-patterns
description: SQLite and Drizzle ORM patterns for schema design, queries, and migrations. Reference when working with the database layer.
---

## Schema definition

```typescript
// src/lib/db/schema.ts
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const items = sqliteTable('items', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
});
```

## Query patterns

Select all:
```typescript
const all = await db.select().from(items);
```

Select with filter:
```typescript
import { eq } from 'drizzle-orm';
const result = await db.select().from(items).where(eq(items.id, id));
```

Insert and return the new row:
```typescript
const [inserted] = await db.insert(items).values({ title }).returning();
```

Update:
```typescript
await db.update(items).set({ title }).where(eq(items.id, id));
```

Delete:
```typescript
await db.delete(items).where(eq(items.id, id));
```

## Migrations

Generate migration files from schema:
```bash
bun drizzle-kit generate
```

Apply pending migrations:
```bash
bun drizzle-kit migrate
```

## Rules

- Use Drizzle typed builders; never concatenate SQL strings
- Return `returning()` after insert or update when the caller needs the result
- Place all schema in `schema.ts` until the app has 10+ tables
- Use `integer` with `mode: 'timestamp'` for date/time fields in SQLite
- Run migrations before starting the dev server when schema changes
- Infer types from schema: `type Item = typeof items.$inferSelect`
