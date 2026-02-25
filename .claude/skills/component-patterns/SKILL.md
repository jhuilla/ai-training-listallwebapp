---
name: component-patterns
description: SvelteKit route, component, and data loading patterns. Reference when building UI or server-side logic.
---

## Route structure

```
src/routes/
  +page.svelte          # page component
  +page.server.ts       # server-only load and form actions
  +layout.svelte        # shared layout wrapper
  [id]/
    +page.svelte        # dynamic route
    +page.server.ts
```

## Load function (read)

```typescript
// +page.server.ts
import type { PageServerLoad } from './$types';
import { db } from '$lib/db';
import { items } from '$lib/db/schema';

export const load: PageServerLoad = async () => {
  const allItems = await db.select().from(items);
  return { items: allItems };
};
```

## Form action (write)

```typescript
// +page.server.ts
import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';

export const actions: Actions = {
  create: async ({ request }) => {
    const data = await request.formData();
    const title = data.get('title')?.toString();
    if (!title) return fail(422, { error: 'Title required' });
    await db.insert(items).values({ title });
    return { success: true };
  }
};
```

## Page component (Svelte 5 runes)

```svelte
<!-- +page.svelte -->
<script lang="ts">
  import type { PageData } from './$types';
  let { data } = $props<{ data: PageData }>();
</script>

{#each data.items as item}
  <div>{item.title}</div>
{/each}

<form method="POST" action="?/create">
  <input name="title" type="text" required />
  <button type="submit">Add</button>
</form>
```

## Rules

- Use load functions for reads; use form actions for writes
- Add `+server.ts` API routes only when a non-browser client needs the endpoint
- Use `$props()` rune (Svelte 5 syntax) in new components
- Validate user input in form actions before touching the database
- Prefer server-side rendering; add `export const ssr = false` only when required
