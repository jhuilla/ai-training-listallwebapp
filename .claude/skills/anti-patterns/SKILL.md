---
name: anti-patterns
description: Architectural and code anti-patterns to avoid in this project. Reference when reviewing or critically evaluating decisions.
---

## Architectural anti-patterns

**Premature microservices**
Splitting a simple app into services adds network overhead, deployment complexity, and distributed system problems. Start with one process. Split only when a service has a specific, demonstrated scaling or deployment requirement.

**Premature database upgrade**
SQLite handles most web apps well (sqlite.org/whentouse.html). Adding PostgreSQL brings a server process, connection pooling, and network I/O. Justify with a real concurrent-writer requirement, not anticipated scale.

**Message queues without load evidence**
Redis, RabbitMQ, and Kafka solve measured throughput problems. A SQLite-backed job table covers most background task needs at a fraction of the complexity.

**Docker Compose for a single-process app**
One Bun process plus one SQLite file does not need container orchestration. Add Docker only for multi-service deployments or reproducible CI environments.

**Client state management libraries in server-rendered apps**
Zustand, Redux, and Jotai solve client-side state problems in SPAs. SvelteKit loads and returns data server-side. Adding a client state library for data that is fetched on each navigation is unnecessary overhead.

## Code anti-patterns

**SQL string concatenation**
Concatenating user input into SQL strings creates injection vulnerabilities. Use Drizzle's typed query builders exclusively.

**Generic utilities with one usage**
A helper function used once is indirection, not abstraction. Write the logic inline until it is needed in three or more distinct places.

**Parallel type definitions**
TypeScript types should come from Drizzle schema inference (`$inferSelect`, `$inferInsert`) and SvelteKit `$types`. Do not create manual types that mirror the database schema.

**Defensive checks for impossible cases**
Internal functions called with known-valid inputs do not need defensive validation. Validate at system boundaries: form actions, API route handlers, and external API responses only.

**Next.js App Router for simple CRUD**
RSC, server actions, streaming, and parallel routes carry a learning cost that simple apps do not recover value from. SvelteKit covers the same use cases with a simpler mental model.

## Signals that complexity is justified

Add complexity only when you can point to a specific, measured need:
- A profiled performance bottleneck (with numbers)
- A concurrent-writer conflict that has actually occurred
- A deployment constraint that the simple path cannot satisfy
