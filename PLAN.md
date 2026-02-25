# ListAll WebApp — Implementation Plan

## Ground Rules

- **One task at a time.** Complete, test, and verify before moving to next.
- **Phase lifecycle:** Update phase title to `[IN PROGRESS]` when started, `[COMPLETED]` when done.
- **TDD:** Write failing test → implement → pass test → verify → commit.
- **KISS / YAGNI:** No premature abstractions. No over-engineering. Minimum viable code.
- **Each phase** must produce a visually complete, runnable increment before moving on. Polish is the definition of done per phase — not a separate phase.
- **Mandatory critic review** after every phase that produces code.
- **Installation rule:** If any tool/plugin requires restart and cannot be done automatically, STOP and ask user.

---

## Architecture Overview

```
listallwebapp/
├── src/
│   ├── lib/
│   │   ├── server/
│   │   │   ├── db.ts           # Drizzle + bun:sqlite connection
│   │   │   └── schema.ts       # Drizzle schema (lists, items)
│   │   └── templates.ts        # Static template data (5 ready-made lists)
│   ├── routes/
│   │   ├── +layout.svelte      # App shell + navigation
│   │   ├── +page.svelte        # Home: lists overview
│   │   ├── +page.server.ts     # Load lists + form actions (create, fromTemplate, delete, rename)
│   │   ├── lists/
│   │   │   └── [id]/
│   │   │       ├── +page.svelte        # List detail (items + filter/sort/search)
│   │   │       └── +page.server.ts     # Load list+items + all item form actions
│   │   └── settings/
│   │       ├── +page.svelte            # Import/export UI
│   │       ├── +page.server.ts         # Import form action (inline logic)
│   │       └── export/
│   │           └── +server.ts          # GET: file download (only +server.ts justified)
│   └── app.css                 # Tailwind CSS v4 + design tokens
├── tests/                      # Vitest tests
├── data/                       # SQLite database file location
└── static/                     # Static assets
```

**Rule:** No shared `src/lib/server/` modules beyond `db.ts` and `schema.ts`. Write Drizzle queries directly in the `+page.server.ts` that needs them. Extract a shared module only when a second route needs identical logic — that moment will not come for this app's scope.

**Storage:** Single SQLite file at `data/listall.db`. No external services.
**Sync:** JSON import/export compatible with ListAll iOS/macOS app format v1.0.

---

## Design System

```
Color Palette (CSS custom properties):
  --color-primary:     #6C47FF   /* Deep violet — brand identity */
  --color-primary-alt: #8B6BFF   /* Lighter violet — hover states */
  --color-accent:      #FF6B47   /* Warm coral — CTAs, highlights */
  --color-accent-alt:  #FF8A6B   /* Light coral — hover */
  --color-bg:          #F8F7FF   /* Near-white with violet tint */
  --color-bg-card:     #FFFFFF   /* Pure white cards */
  --color-surface:     #F0EEF9   /* Subtle violet surface */
  --color-border:      #E2DEFF   /* Soft violet border */
  --color-text:        #1A1635   /* Deep navy-violet text */
  --color-text-muted:  #6B6490   /* Muted secondary text */
  --color-success:     #22C55E   /* Green — crossed out items */
  --color-danger:      #EF4444   /* Red — delete actions */

Typography:
  Font: Inter (Google Fonts) — clean, modern, highly readable
  Sizes: text-xs(12) text-sm(14) base(16) text-lg(18) text-xl(20) text-2xl(24) text-4xl(36)
  Weights: normal(400) medium(500) semibold(600) bold(700)

Spacing: Tailwind defaults (4px base unit)
Border radius: rounded-xl (12px) for cards, rounded-full for pills/badges
Shadows: shadow-sm for cards, shadow-md for modals
Transitions: 150ms ease for interactions, 200ms for card hovers
```

---

## Data Schema (Drizzle ORM)

```typescript
// lists table
id: text (UUID, primary key)          // UUID required — iOS/macOS sync format uses UUID identity
name: text (not null)
orderNumber: integer (default 0)
createdAt: integer (Unix ms, mode: 'timestamp')
modifiedAt: integer (Unix ms, mode: 'timestamp')

// items table
id: text (UUID, primary key)          // UUID required — same sync constraint
listId: text (foreign key → lists.id, cascade delete)
title: text (not null)
description: text (nullable)
quantity: integer (default 1)
orderNumber: integer (default 0)
isCrossedOut: integer (boolean, default 0)
createdAt: integer (Unix ms, mode: 'timestamp')
modifiedAt: integer (Unix ms, mode: 'timestamp')
```

Note: `isArchived` is intentionally excluded. Hiding a list is done by deleting it. Soft-delete adds schema complexity and a URL-param filter without demonstrated user need. Delete with confirmation is sufficient for v1.

UUIDs are text (not autoincrement integers) because the iOS/macOS sync format uses stable UUID identity across devices. Timestamps are stored as integers and converted to ISO8601 strings only at export time.

---

## Import/Export JSON Format (v1.0 — compatible with ListAll iOS/macOS)

```json
{
  "version": "1.0",
  "exportedAt": "2025-02-25T10:00:00Z",
  "lists": [
    {
      "id": "uuid",
      "name": "Shopping List",
      "orderNumber": 0,
      "isArchived": false,
      "createdAt": "2025-02-25T10:00:00Z",
      "modifiedAt": "2025-02-25T10:00:00Z",
      "items": [
        {
          "id": "uuid",
          "title": "Milk",
          "description": null,
          "quantity": 1,
          "isCrossedOut": false,
          "orderNumber": 0,
          "createdAt": "2025-02-25T10:00:00Z",
          "modifiedAt": "2025-02-25T10:00:00Z"
        }
      ]
    }
  ]
}
```

Note: `isArchived` is included in the export format for iOS/macOS compatibility but the web app does not use it. Images are excluded (no image support in v1). Import ignores image and isArchived fields gracefully.

---

## Ready-Made List Templates

```
Template 1: Grocery Shopping
  Items: Milk, Eggs, Bread, Butter, Apples, Bananas, Chicken, Pasta, Tomatoes, Coffee

Template 2: To-Do List
  Items: Check emails, Call doctor, Pay bills, Buy groceries, Exercise, Read for 30 min, Plan week

Template 3: Packing List (Travel)
  Items: Passport, Phone charger, Laptop, Clothes (3 days), Toiletries, Headphones, Book, Wallet, Keys, Umbrella

Template 4: Movie Watchlist
  Items: Inception, The Matrix, Interstellar, Parasite, Dune, Oppenheimer, The Godfather

Template 5: Weekly Chores
  Items: Vacuum floors, Clean bathroom, Do laundry, Take out trash, Wipe kitchen counters, Water plants
```

---

## Phase 1 — Project Bootstrap [COMPLETED]

**Goal:** Running SvelteKit app with Tailwind CSS v4, correct toolchain, and a styled app shell ready for feature development.

**Phase Status Rule:** Update this phase title to `[IN PROGRESS]` immediately when work begins. Update to `[COMPLETED]` when all tasks and verification pass.

### Task 1.1 — Initialize SvelteKit + Bun project
Steps:
1. Init SvelteKit skeleton with TypeScript: `bun create svelte@latest . --template=skeleton --types=typescript --no-prettier --no-eslint`
2. Install dependencies: `bun install`
3. Verify dev server starts: `bun dev`

### Task 1.2 — Install and configure Tailwind CSS v4
Steps:
- `bun add tailwindcss @tailwindcss/vite`
- Add Tailwind v4 Vite plugin to `vite.config.ts`
- Create `src/app.css` with:
  - Tailwind import
  - All design token CSS custom properties (colors, typography, spacing)
  - Inter font from Google Fonts CDN
  - Global base styles, utility classes for cards, badges, buttons (primary/secondary/danger)
  - Focus rings, smooth transitions
- Import `app.css` in `+layout.svelte`

### Task 1.3 — Install Drizzle ORM + bun:sqlite
Steps:
- `bun add drizzle-orm` + `bun add -D drizzle-kit`
- Create `src/lib/server/db.ts` — Drizzle + bun:sqlite connection
- Create `src/lib/server/schema.ts` — lists and items tables (schema as defined above, no isArchived)
- Create `drizzle.config.ts`
- Run: `bun drizzle-kit push`

### Task 1.4 — App shell and navigation layout
Implement: `src/routes/+layout.svelte` with top navigation bar
- Brand name "ListAll" with violet primary color
- Nav links: Home, Settings
- Inter font applied
- Responsive: collapses gracefully on mobile

### Phase 1 Verification
- [ ] `bun dev` starts without errors
- [ ] Browser shows app at `http://localhost:5173` with styled navbar
- [ ] SQLite file created at `data/listall.db`
- [ ] Design tokens visible (violet brand color, Inter font)

**Visual check:** Open `http://localhost:5173` in desktop browser. Confirm navbar renders with correct brand color and font. No three-viewport Playwright loop needed — Phase 1 has no interactive elements or responsive layouts to test.

### Task 1.5 — Commit Phase 1

Run `/commit` to create a conventional commit for all Phase 1 changes.

Pre-commit checklist:
- [ ] All Phase 1 tasks completed
- [ ] Dev server starts and navbar renders correctly
- [ ] `verification-sessions/` not staged (gitignored)

---

## Phase 2 — List Management [PENDING]

**Goal:** Full CRUD for lists. Home page shows all lists with correct design. Lists can be created, renamed, deleted. Ready-made templates. Visually complete at phase end.

**Phase Status Rule:** Update this phase title to `[IN PROGRESS]` when work begins. Update to `[COMPLETED]` when all tasks and verification pass.

### Task 2.1 — Lists home page (read)
TDD:
- Write test: `tests/lists.test.ts` — assert load function returns `lists` array
- Implement: `src/routes/+page.server.ts` — load all lists (Drizzle query inline)
- Implement: `src/routes/+page.svelte` — display list cards grid
  - Each card: list name, item count, created date, rename button, delete button
  - Empty state: "No lists yet — create your first list"
  - Hero section: app name + tagline ("Your lists, beautifully simple")
  - Responsive grid: 1 col mobile → 2 col tablet → 3 col desktop
  - Card design: subtle background, item count badge, date, hover shadow
- Pass: Page renders list cards with correct data and full styling

### Task 2.2 — Create list (form action)
TDD:
- Write test: POST to `?/create` action creates list in DB and redirects
- Implement: form action `create` in `src/routes/+page.server.ts` (Drizzle insert inline)
  - Validate: name not empty, max 100 chars
  - Insert list with UUID + timestamps, redirect to list detail
- Implement: "New List" inline form in `+page.svelte`
- Pass: Creating list via form adds it to DB and shows on page

### Task 2.3 — Rename and delete list
TDD:
- Write test: POST to `?/rename` updates list name
- Write test: POST to `?/delete` removes list and all items (cascade)
- Implement: form actions `rename` and `delete` in `src/routes/+page.server.ts`
  - Drizzle queries inline
- Implement: inline rename on list card (click to edit)
- Implement: delete with confirmation dialog (native `confirm()`)
- Pass: Rename updates name; delete removes list and all items

### Task 2.4 — Ready-made list templates
TDD:
- Write test: assert template data structure is valid (name + items array)
- Implement: `src/lib/templates.ts` — 5 template definitions (see templates above)
- Implement: "Start from template" section on home page — 5 template cards with emoji icon, name, item count, coral "Use Template" button
- Form action `?/fromTemplate` — creates list + all template items
- Pass: Clicking template creates populated list, navigates to detail

### Phase 2 Verification
- [ ] Home page shows all lists as styled cards (correct colors, spacing, shadows)
- [ ] Empty state shows friendly message
- [ ] Hero section renders with app name and tagline
- [ ] New list created via form appears immediately
- [ ] List renamed inline without page reload
- [ ] List deleted with confirmation, disappears from view
- [ ] Template cards visible with emoji icons and coral button
- [ ] Clicking template creates populated list
- [ ] Grid: 1 col mobile → 2 col tablet → 3 col desktop
- [ ] `bun test` — all lists route tests pass

### Task 2.5 — Visual Verification Loop (MANDATORY — phase not complete until this passes)

**Zero tolerance: no issue may be deferred. Fix everything before proceeding.**

Steps:
1. Create session folder: `verification-sessions/YYYYMMDD-HHMMSS-phase-2-iter1/`
2. Record services started in `session.md`
3. Start dev server: `bun dev`
4. Use `playwright-desktop` MCP — interact with and screenshot:
   - Home page empty state
   - Home page with lists (create 2-3 test lists)
   - Inline create form (open state)
   - Inline rename form (open state)
   - Template cards section
   - After creating list from template (list detail preview)
5. Use `playwright-tablet` MCP — same interaction flow at iPad viewport
6. Use `playwright-mobile` MCP — same interaction flow at iPhone viewport
7. Read browser console logs — check for errors
8. Analyze ALL screenshots for:
   - List cards styled correctly (correct colors, spacing, shadows)
   - Empty state renders with friendly message
   - Hero section with app name and tagline
   - Grid layout correct at each viewport (1 col mobile, 2 tablet, 3 desktop)
   - Inline forms look correct and are usable at all sizes
   - Template cards section visible, emoji icons and coral button present
   - All interactive elements have visible focus states
   - No layout overflow or clipping
   - No console errors
9. If ANY issue found: fix it, go to step 1 with iter2 (max 2 fix iterations)
10. When zero issues across all viewports: write summary to `session.md`, stop server
11. Phase 2 is complete only when this loop passes clean

### Task 2.6 — Commit Phase 2

Run `/commit` to create a conventional commit for all Phase 2 changes.

Pre-commit checklist:
- [ ] All Phase 2 tasks completed
- [ ] Visual verification loop passed (zero issues, all viewports)
- [ ] `bun test` passes
- [ ] `verification-sessions/` not staged (gitignored)

---

## Phase 3 — Item Management + Filter/Sort/Search [PENDING]

**Goal:** Full CRUD for items. Toggle crossed-out. Bulk delete. Client-side filter, sort, and search using Svelte reactive variables. Micro-interactions and transitions. Visually complete at phase end.

**Phase Status Rule:** Update this phase title to `[IN PROGRESS]` when work begins. Update to `[COMPLETED]` when all tasks and verification pass.

### Task 3.1 — List detail page (read)
TDD:
- Write test: `tests/items.test.ts` — assert load function returns `list` and `items` for valid listId
- Write test: assert 404 returned for invalid listId
- Implement: `src/routes/lists/[id]/+page.server.ts` — load list + items (Drizzle queries inline)
- Implement: `src/routes/lists/[id]/+page.svelte` — list detail view
  - List name as page title (editable inline)
  - Items list: checkbox left, title center, quantity badge right, optional description below
  - Crossed-out items: strikethrough text, green tint background, muted color, green checkmark
  - Empty state: friendly message + "Add your first item"
  - Back navigation to home
- Pass: Page renders correct list and items with full styling

### Task 3.2 — Add item (form action)
TDD:
- Write test: POST to `?/addItem` creates item in list
- Implement: form action `addItem` in `[id]/+page.server.ts` (Drizzle insert inline)
  - Validate: title not empty, max 200 chars, quantity ≥ 1
- Implement: inline "Add Item" form (title input, optional description, quantity)
  - Floating card at top with clear submit/cancel
  - New items slide in from top (Svelte transition)
- Pass: Adding item via form appends it to list immediately

### Task 3.3 — Toggle crossed-out (form action)
TDD:
- Write test: POST to `?/toggle` flips isCrossedOut, updates modifiedAt
- Implement: form action `toggle` — Drizzle update inline in `[id]/+page.server.ts`
- Implement: checkbox click in item row submits toggle form
- Implement: visual — strikethrough, green tint background, muted text, green checkmark
  - Checkbox animates on toggle (CSS transition)
- Pass: Checking item marks it crossed-out visually and in DB

### Task 3.4 — Edit and delete item
TDD:
- Write test: POST to `?/editItem` updates item fields
- Write test: POST to `?/deleteItem` removes item
- Implement: form actions `editItem` and `deleteItem` (Drizzle queries inline)
- Implement: inline edit — click item title to open edit form (title, description, quantity)
- Implement: delete button per item with confirmation
  - Deleted items fade out (Svelte transition)
- Pass: Edit updates item; delete removes item from list

### Task 3.5 — Bulk delete crossed-out items
TDD:
- Write test: POST to `?/clearCrossedOut` deletes all crossed-out items for the list
- Implement: form action `clearCrossedOut` (Drizzle delete inline)
- Implement: "Clear checked" button — only visible when ≥1 crossed-out item exists
- Pass: "Clear checked" removes all crossed-out items, unchecked remain

### Task 3.6 — Client-side filter, sort, and search
No server-side query changes. Filter and sort operate on the already-loaded items array in the Svelte component using reactive variables.

Implementation:
- Add toolbar to list detail page: search input, filter pills (All / Active / Completed), sort selector (Default / A–Z / Newest)
- Svelte reactive variables: `let search = ''`, `let filter: 'all' | 'active' | 'completed' = 'all'`, `let sort: 'default' | 'title' | 'date' = 'default'`
- Derived: `$: filtered = items.filter(...).sort(...)` — pure client-side, no server round-trip
- Filter tab shows count per state (e.g. "Active (3)")
- Search is case-insensitive substring match on item title
- Toolbar sticky at top of item list
- Responsive: toolbar does not overflow on mobile

No URL params. No test needed (pure view logic with no side effects).

### Phase 3 Verification
- [ ] List detail page shows all items with correct styling (checkbox, title, quantity badge, description)
- [ ] Crossed-out items: strikethrough, green tint background, muted text, green checkmark
- [ ] New items added inline, appear immediately with slide-in transition
- [ ] Checkbox toggles crossed-out state with animation
- [ ] Deleted items fade out
- [ ] Item edit opens inline form, saves correctly
- [ ] Item delete removes item with confirmation
- [ ] "Clear checked" button visible only when needed, removes correct items
- [ ] Toolbar: search input, filter pills with counts, sort selector
- [ ] Search filters items as you type (client-side, instant)
- [ ] Filter pills show correct subsets (all / active / completed)
- [ ] Sort selector reorders items (default / A–Z / newest)
- [ ] Toolbar does not overflow on mobile
- [ ] `bun test` — all items route tests pass

### Task 3.7 — Visual Verification Loop (MANDATORY — phase not complete until this passes)

**Zero tolerance: no issue may be deferred. Fix everything before proceeding.**

Steps:
1. Create session folder: `verification-sessions/YYYYMMDD-HHMMSS-phase-3-iter1/`
2. Record services started in `session.md`
3. Start dev server: `bun dev` — seed a list with 10+ items (mix of checked/unchecked)
4. Use `playwright-desktop` MCP — interact with and screenshot:
   - List detail with multiple items
   - Crossed-out vs unchecked item styling
   - Add item form (open state)
   - Edit item form (open state)
   - "Clear checked" button visible state
   - Empty list state (no items)
   - Toolbar: search input with results, filter pills (each state), sort selector
   - Back navigation to home
5. Use `playwright-tablet` MCP — same interaction flow at iPad viewport
6. Use `playwright-mobile` MCP — same interaction flow at iPhone viewport
7. Read browser console logs — check for errors
8. Analyze ALL screenshots for:
   - Item rows: left checkbox, center title, right quantity badge, description below
   - Crossed-out items: strikethrough, green tint, muted text
   - Add/edit forms look correct and usable at all sizes
   - "Clear checked" button appears only when needed
   - Transitions visible (slide-in add, fade-out delete, checkbox animate)
   - Toolbar layout correct at all viewports (not cramped on mobile)
   - Filter pills show counts correctly
   - All interactive elements tappable on mobile
   - No layout overflow or clipping at any viewport
   - No console errors
9. If ANY issue found: fix it, go to step 1 with iter2 (max 2 fix iterations)
10. When zero issues across all viewports: write summary to `session.md`, stop server
11. Phase 3 is complete only when this loop passes clean

### Task 3.8 — Commit Phase 3

Run `/commit` to create a conventional commit for all Phase 3 changes.

Pre-commit checklist:
- [ ] All Phase 3 tasks completed
- [ ] Visual verification loop passed (zero issues, all viewports)
- [ ] `bun test` passes
- [ ] `verification-sessions/` not staged (gitignored)

---

## Phase 4 — Import / Export + README [PENDING]

**Goal:** Export all data as JSON (v1.0 format), import JSON with replace/append strategies. Compatible with ListAll iOS/macOS app. README written.

**Phase Status Rule:** Update this phase title to `[IN PROGRESS]` when work begins. Update to `[COMPLETED]` when all tasks and verification pass.

### Task 4.1 — Export (GET endpoint + UI)
TDD:
- Write test: `tests/import-export.test.ts` — GET `/settings/export` returns JSON with correct headers
- Write test: exported JSON validates against v1.0 schema (version, exportedAt, lists array, items nested)
- Implement: `src/routes/settings/export/+server.ts` — GET handler
  - Drizzle queries inline: fetch all lists + items
  - Serialize to v1.0 JSON (convert integer timestamps to ISO8601 strings, include `isArchived: false` for compatibility)
  - Set `Content-Disposition: attachment; filename=listall-export-{date}.json`
- Implement: `src/routes/settings/+page.svelte` — "Export Data" anchor/button linking to `/settings/export`
- Pass: Clicking export downloads valid JSON file

### Task 4.2 — Import (form action + UI)
TDD:
- Write test: POST to `?/import` with valid v1.0 JSON replaces or appends data correctly
- Write test: import validates version field, rejects invalid versions
- Write test: import with strategy=replace clears and replaces all data
- Write test: import with strategy=append adds new lists without touching existing
- Write test: malformed JSON returns form error message
- Implement: form action `import` in `src/routes/settings/+page.server.ts`
  - Parse uploaded JSON file (inline logic — no separate module)
  - Validate: version === "1.0", lists array exists
  - Strategies: `replace` (clear all, insert new) | `append` (new UUIDs, add alongside)
  - Gracefully ignore unknown fields (images, isArchived, etc.)
  - Return `{ success, listsImported, itemsImported, error? }` to `+page.svelte`
- Implement: file picker (accepts .json) + strategy selector in `+page.svelte`
  - Import result: success message with counts, or user-friendly error
- Pass: Import reads file, updates DB, shows result

### Task 4.3 — Write README.md
No TDD (documentation task).
Implement: `/README.md` with:
  - Project title and description
  - Prerequisites: Bun v1.x
  - Getting started: clone, `bun install`, `bun dev`
  - Running tests: `bun test`
  - Building for production: `bun run build`, `bun run preview`
  - Database: auto-created at `data/listall.db`, reset with `rm data/listall.db`
  - Import/Export: how to sync with ListAll iOS/macOS app
  - Tech stack list
  - License

### Phase 4 Verification
- [ ] Settings page accessible from navbar
- [ ] Export button downloads JSON file named with today's date
- [ ] Exported JSON validates correctly (v1.0 schema, timestamps as ISO8601)
- [ ] Import file picker accepts .json files
- [ ] Strategy selector (replace/append) works correctly
- [ ] After import, lists page shows imported data
- [ ] Importing file exported by iOS/macOS ListAll app works (unknown fields gracefully ignored)
- [ ] Invalid JSON shows user-friendly error
- [ ] README.md accurate and complete — app runs from `bun install && bun dev` following README
- [ ] `bun test` — all import/export route tests pass, no regressions

### Task 4.4 — Visual Verification Loop (MANDATORY — phase not complete until this passes)

**Zero tolerance: no issue may be deferred. This is the final phase — nothing ships with visual issues.**

Steps:
1. Create session folder: `verification-sessions/YYYYMMDD-HHMMSS-phase-4-iter1/`
2. Record services started in `session.md`
3. Start dev server: `bun dev`
4. Use `playwright-desktop` MCP — interact with and screenshot:
   - Settings page (default state)
   - Export button and its visual state
   - After clicking export — file download trigger
   - Import section: file picker, strategy selector (replace/append)
   - Import success state (counts shown)
   - Import error state (invalid file shown)
   - Navigate from navbar to Settings and back
5. Use `playwright-tablet` MCP — same interaction flow at iPad viewport
6. Use `playwright-mobile` MCP — same interaction flow at iPhone viewport
7. Read browser console logs — check for errors
8. Analyze ALL screenshots for:
   - Settings page layout correct at all viewports
   - Export and import sections clearly labeled and usable
   - Strategy selector accessible and readable on mobile
   - Success/error messages styled correctly
   - Navbar link to Settings correct and accessible
   - File picker element visible and correctly styled
   - No layout overflow or clipping at any viewport
   - No console errors
9. If ANY issue found: fix it, go to step 1 with iter2 (max 2 fix iterations)
10. When zero issues across all viewports: write summary to `session.md`, stop server
11. Phase 4 is complete only when this loop passes clean

### Task 4.5 — Commit Phase 4 (Final Release Commit)

Run `/commit` to create a conventional commit for all Phase 4 changes.

Pre-commit checklist:
- [ ] All Phase 4 tasks completed
- [ ] Visual verification loop passed (zero issues, all viewports)
- [ ] `bun test` passes with no regressions
- [ ] README.md accurate and complete
- [ ] `verification-sessions/` not staged (gitignored)
- [ ] App is fully functional end-to-end

---

## Dependency Order

```
Phase 1 (Bootstrap)
  ↓
Phase 2 (Lists)
  ↓
Phase 3 (Items + Filter/Sort/Search + Transitions)
  ↓
Phase 4 (Import/Export + README)
```

Each phase depends on the previous. No parallel phases.

---

## Test Strategy Summary

| Scope | Tool | Location |
|---|---|---|
| Integration: Lists route (load + actions) | Vitest | `tests/lists.test.ts` |
| Integration: Items route (load + actions) | Vitest | `tests/items.test.ts` |
| Integration: Import/Export routes | Vitest | `tests/import-export.test.ts` |

Note: No infrastructure tests (setup, DB schema, layout text). First test is Phase 2, Task 2.2 — the first form action. Tests exercise load functions and form actions directly. Filter/sort/search has no test — it is pure view logic with no server-side side effects.

Test command: `bun test`

---

## Key Constraints

- No images: web app ignores image data on import, does not export images
- No auth: single-user local app, no login required
- No real-time: standard page reloads / form actions, no WebSockets
- No drag-and-drop reorder: manual sort not implemented in v1 (YAGNI)
- No archive/unarchive: delete with confirmation is sufficient for v1 (YAGNI)
- No URL-param filter state: client-side reactive variables only (YAGNI)
- SQLite only: no external database, no ORM migrations folder (use `drizzle-kit push`)
- Bun only: do not use Node.js or npm

---
*Plan updated 2026-02-25. Collapsed from 6 phases to 4 based on critic review.*
