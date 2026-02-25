# ListAll WebApp — Implementation Plan

## Ground Rules

- **One task at a time.** Complete, test, and verify before moving to next.
- **Phase lifecycle:** Update phase title to `[IN PROGRESS]` when started, `[COMPLETED]` when done.
- **TDD:** Write failing test → implement → pass test → verify → commit.
- **KISS / YAGNI:** No premature abstractions. No over-engineering. Minimum viable code.
- **Each phase** must produce a visually runnable increment before moving on.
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
│   │   ├── +page.server.ts     # Load lists + form actions (create, fromTemplate)
│   │   ├── lists/
│   │   │   └── [id]/
│   │   │       ├── +page.svelte        # List detail (items)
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
isArchived: integer (boolean, default 0)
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

Note: IDs are text UUIDs (not autoincrement integers) because the iOS/macOS sync format uses stable UUID identity across devices. Timestamps are stored as integers and converted to ISO8601 strings only at export time.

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

Note: Images are excluded from web app (no image support in v1). Import ignores image fields gracefully.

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

## Phase 1 — Project Bootstrap [PENDING]

**Goal:** Running SvelteKit app with Tailwind CSS v4, correct toolchain, and passing initial test.

**Phase Status Rule:** Update this phase title to `[IN PROGRESS]` immediately when work begins. Update to `[COMPLETED]` when all tasks and verification pass.

### Task 1.1 — Initialize SvelteKit + Bun project
TDD:
- Write test: `tests/setup.test.ts` — assert app responds 200 on GET `/`
- Implement: `bun create svelte@latest . --template=skeleton --types=typescript --no-prettier --no-eslint`
- Pass: `bun test` runs successfully, dev server returns 200

Steps:
1. Init SvelteKit skeleton with TypeScript
2. Install dependencies: `bun install`
3. Verify dev server starts: `bun dev`

### Task 1.2 — Install and configure Tailwind CSS v4
No automated test (CSS file content is not runtime behavior — verify visually).
Steps:
- `bun add tailwindcss @tailwindcss/vite`
- Add Tailwind v4 Vite plugin to `vite.config.ts`
- Create `src/app.css` with Tailwind import + design token CSS custom properties
- Import `app.css` in `+layout.svelte`
- Verify: App renders with Tailwind styles applied

### Task 1.3 — Install Drizzle ORM + bun:sqlite
TDD:
- Write test: `tests/db.test.ts` — assert DB connection opens and schema tables exist
- Implement: `bun add drizzle-orm` + `bun add -D drizzle-kit`
- Create `src/lib/server/db.ts` — Drizzle + bun:sqlite connection
- Create `src/lib/server/schema.ts` — lists and items tables
- Create `drizzle.config.ts`
- Run migration: `bun drizzle-kit push`
- Pass: Test confirms tables `lists` and `items` exist in SQLite

### Task 1.4 — App shell and navigation layout
TDD:
- Write test: assert `+layout.svelte` renders nav with brand name "ListAll"
- Implement: `src/routes/+layout.svelte` with top navigation bar
- Apply design tokens: violet primary color, Inter font (CDN), clean navbar
- Pass: Visual check — branded navbar visible on all routes

### Phase 1 Verification
- [ ] `bun dev` starts without errors
- [ ] Browser shows app at `http://localhost:5173` with styled navbar
- [ ] `bun test` passes all setup and DB tests
- [ ] SQLite file created at `data/listall.db`
- [ ] Design tokens visible (violet brand color applied)

### Task 1.5 — Visual Verification Loop (MANDATORY — phase not complete until this passes)

**Zero tolerance: no issue may be deferred. Fix everything before proceeding.**

Steps:
1. Create session folder: `verification-sessions/YYYYMMDD-HHMMSS-phase-1-iter1/`
2. Record services started in `session.md`
3. Start dev server: `bun dev`
4. Use `playwright-desktop` MCP — screenshot home page, navbar, all visible elements
5. Use `playwright-tablet` MCP — same pages at iPad viewport
6. Use `playwright-mobile` MCP — same pages at iPhone viewport
7. Read browser console logs — check for errors
8. Analyze ALL screenshots for:
   - Navbar renders correctly with brand name and correct colors
   - Design tokens applied (violet brand color, Inter font)
   - Layout correct at all three viewports (no overflow, no clipping)
   - No unstyled HTML elements
   - No console errors
9. If ANY issue found: fix it, go to step 1 with iter2 (max 2 fix iterations)
10. When zero issues across all viewports: write summary to `session.md`, stop server
11. Phase 1 is complete only when this loop passes clean

### Task 1.6 — Commit Phase 1

Run `/commit` to create a conventional commit for all Phase 1 changes.

Pre-commit checklist:
- [ ] All Phase 1 tasks completed
- [ ] Visual verification loop passed (zero issues, all viewports)
- [ ] `bun test` passes
- [ ] `verification-sessions/` not staged (gitignored)

---

## Phase 2 — List Management [PENDING]

**Goal:** Full CRUD for lists. Home page shows all lists. Lists can be created, renamed, archived, deleted.

**Phase Status Rule:** Update this phase title to `[IN PROGRESS]` when work begins. Update to `[COMPLETED]` when all tasks and verification pass.

### Task 2.1 — Lists home page (read)
TDD:
- Write test: `tests/lists.test.ts` — assert load function returns `lists` array
- Implement: `src/routes/+page.server.ts` — load all non-archived lists (Drizzle query inline)
- Implement: `src/routes/+page.svelte` — display list cards grid
  - Each card: list name, item count, created date
  - Empty state: "No lists yet — create your first list"
  - "New List" button (opens inline form)
- Pass: Page renders list cards with correct data

### Task 2.2 — Create list (form action)
TDD:
- Write test: POST to `?/create` action creates list in DB and redirects
- Implement: form action `create` in `src/routes/+page.server.ts` (Drizzle insert inline)
  - Validate: name not empty, max 100 chars
  - Insert list with UUID + timestamps, redirect to list detail
- Implement: inline "New List" form in `+page.svelte`
- Pass: Creating list via form adds it to DB and shows on page

### Task 2.3 — Rename, archive, and delete list
TDD:
- Write test: POST to `?/rename` updates name; POST to `?/delete` removes list
- Implement: form actions `rename`, `archive`, and `delete` in `src/routes/+page.server.ts`
  - All Drizzle queries written inline, not extracted to a separate module
- Implement: edit UI — inline rename on list card (click to edit)
- Implement: delete with confirmation dialog (native `confirm()`)
- Pass: Rename updates name; delete removes list and all items

### Task 2.4 — Ready-made list templates
TDD:
- Write test: assert template data structure is valid (name + items array)
- Implement: `src/lib/templates.ts` — 5 template definitions (see templates above)
- Implement: "Start from template" section on home page — 5 template cards with icons
- Form action `?/fromTemplate` — creates list + all template items
- Pass: Clicking template creates populated list, navigates to detail

### Phase 2 Verification
- [ ] Home page shows all lists as styled cards
- [ ] Empty state shows friendly message
- [ ] New list created via form appears immediately
- [ ] List renamed inline without page reload
- [ ] List deleted with confirmation, disappears from view
- [ ] Template cards visible, clicking one creates populated list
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
   - Grid layout correct at each viewport (1 col mobile, 2 tablet, 3 desktop)
   - Inline forms look correct and are usable at all sizes
   - Template cards section visible and styled
   - No layout overflow or clipping
   - All interactive elements have visible focus states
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

## Phase 3 — Item Management [PENDING]

**Goal:** Full CRUD for items within a list. Item detail with title, description, quantity, crossed-out state.

**Phase Status Rule:** Update this phase title to `[IN PROGRESS]` when work begins. Update to `[COMPLETED]` when all tasks and verification pass.

### Task 3.1 — List detail page (read)
TDD:
- Write test: `tests/items.test.ts` — assert load function returns `list` and `items` for valid listId
- Write test: assert 404 returned for invalid listId
- Implement: `src/routes/lists/[id]/+page.server.ts` — load list + items (Drizzle queries inline)
- Implement: `src/routes/lists/[id]/+page.svelte` — list detail view
  - List name as page title (editable inline)
  - Items list with checkbox, title, quantity badge, description
  - Crossed-out items visually struck through with muted color
  - "Add Item" button at top/bottom
  - Back navigation to home
- Pass: Page renders correct list and items

### Task 3.2 — Add item (form action)
TDD:
- Write test: POST to `?/addItem` creates item in list
- Implement: form action `addItem` in `[id]/+page.server.ts` (Drizzle insert inline)
  - Validate: title not empty, max 200 chars, quantity ≥ 1
- Implement: inline "Add Item" form (title input, optional description, quantity)
- Pass: Adding item via form appends it to list immediately

### Task 3.3 — Toggle crossed-out (form action)
TDD:
- Write test: POST to `?/toggle` flips isCrossedOut, updates modifiedAt
- Implement: form action `toggle` — Drizzle update inline in `[id]/+page.server.ts`
- Implement: checkbox click in item row submits toggle form
- Implement: visual — crossed-out text, green checkmark, muted style
- Pass: Checking item marks it crossed-out visually and in DB

### Task 3.4 — Edit and delete item
TDD:
- Write test: POST to `?/editItem` updates item fields
- Write test: POST to `?/deleteItem` removes item
- Implement: form actions `editItem` and `deleteItem` (Drizzle queries inline)
- Implement: inline edit — click item title to open edit form (title, description, quantity)
- Implement: delete button per item with confirmation
- Pass: Edit updates item; delete removes item from list

### Task 3.5 — Bulk delete crossed-out items
TDD:
- Write test: POST to `?/clearCrossedOut` deletes all crossed-out items for the list
- Implement: form action `clearCrossedOut` (Drizzle delete inline)
- Implement: "Clear checked" button — only visible when ≥1 crossed-out item exists
- Pass: "Clear checked" removes all crossed-out items, unchecked remain

### Phase 3 Verification
- [ ] List detail page shows all items with correct styling
- [ ] Crossed-out items are visually distinct (strikethrough, muted, green check)
- [ ] New items added inline, appear immediately
- [ ] Clicking checkbox toggles crossed-out state instantly (optimistic or form)
- [ ] Item edit opens inline form, saves correctly
- [ ] Item delete removes item with confirmation
- [ ] "Clear checked" button visible when needed, removes correct items
- [ ] `bun test` — all items route tests pass

### Task 3.6 — Visual Verification Loop (MANDATORY — phase not complete until this passes)

**Zero tolerance: no issue may be deferred. Fix everything before proceeding.**

Steps:
1. Create session folder: `verification-sessions/YYYYMMDD-HHMMSS-phase-3-iter1/`
2. Record services started in `session.md`
3. Start dev server: `bun dev` — seed a list with mixed items (some crossed-out, some not)
4. Use `playwright-desktop` MCP — interact with and screenshot:
   - List detail page with multiple items
   - Item in default state (unchecked)
   - Item in crossed-out state (checked, strikethrough)
   - Add item form (open state)
   - Edit item form (open state)
   - "Clear checked" button visible state
   - Empty list state (no items)
   - Back navigation to home
5. Use `playwright-tablet` MCP — same interaction flow at iPad viewport
6. Use `playwright-mobile` MCP — same interaction flow at iPhone viewport
7. Read browser console logs — check for errors
8. Analyze ALL screenshots for:
   - Item rows laid out correctly (checkbox, title, quantity, description)
   - Crossed-out items: strikethrough text, muted color, green tint
   - Inline add/edit forms look correct and usable at all sizes
   - "Clear checked" button appears only when needed
   - Quantity badge renders correctly
   - Back navigation visible and accessible
   - All interactive elements (checkboxes, buttons) tappable on mobile
   - No layout overflow or clipping at any viewport
   - No console errors
9. If ANY issue found: fix it, go to step 1 with iter2 (max 2 fix iterations)
10. When zero issues across all viewports: write summary to `session.md`, stop server
11. Phase 3 is complete only when this loop passes clean

### Task 3.7 — Commit Phase 3

Run `/commit` to create a conventional commit for all Phase 3 changes.

Pre-commit checklist:
- [ ] All Phase 3 tasks completed
- [ ] Visual verification loop passed (zero issues, all viewports)
- [ ] `bun test` passes
- [ ] `verification-sessions/` not staged (gitignored)

---

## Phase 4 — Filter, Sort, and Search [PENDING]

**Goal:** Users can filter (all/active/completed), sort (title/order/date), and search items in a list.

**Phase Status Rule:** Update this phase title to `[IN PROGRESS]` when work begins. Update to `[COMPLETED]` when all tasks and verification pass.

### Task 4.1 — Search items
TDD:
- Write test: search query filters items by title substring (case-insensitive)
- Implement: URL search param `?q=...` in list detail page
- Implement: SQLite `LIKE` query inline in `[id]/+page.server.ts` load function
- Implement: search input in list detail toolbar — debounced, updates URL param
- Pass: Typing in search box filters visible items, URL updates

### Task 4.2 — Filter items (all / active / completed)
TDD:
- Write test: filter=active returns only isCrossedOut=0 items
- Write test: filter=completed returns only isCrossedOut=1 items
- Implement: URL search param `?filter=all|active|completed`
- Implement: filter tabs/pills in list detail toolbar
- Counts shown per filter tab
- Pass: Clicking filter tabs shows correct subset of items

### Task 4.3 — Sort items
TDD:
- Write test: sort=title returns items alphabetically
- Write test: sort=date returns items by createdAt DESC
- Write test: sort=order returns items by orderNumber ASC
- Implement: URL search param `?sort=order|title|date`
- Implement: sort selector in list detail toolbar
- Pass: Changing sort reorders items correctly

### Task 4.4 — Filter archived lists on home page
TDD:
- Write test: archived lists not shown by default; shown when filter=archived
- Implement: URL param `?show=active|archived` on home page
- Implement: "Show archived" toggle on home page
- Archive action on list card (soft delete to isArchived=1)
- Unarchive action on archived list
- Pass: Archive/unarchive list toggles visibility correctly

### Phase 4 Verification
- [ ] Search input filters items as you type
- [ ] Filter tabs show correct counts and filter correctly
- [ ] Sort selector changes item order
- [ ] URL reflects current filter/sort/search state (shareable/bookmarkable)
- [ ] Lists can be archived and unarchived
- [ ] Archived lists hidden by default, visible when toggled
- [ ] `bun test` — all filter/sort/search tests pass

### Task 4.5 — Visual Verification Loop (MANDATORY — phase not complete until this passes)

**Zero tolerance: no issue may be deferred. Fix everything before proceeding.**

Steps:
1. Create session folder: `verification-sessions/YYYYMMDD-HHMMSS-phase-4-iter1/`
2. Record services started in `session.md`
3. Start dev server: `bun dev` — seed a list with 10+ items (mix of checked/unchecked)
4. Use `playwright-desktop` MCP — interact with and screenshot:
   - List detail toolbar (search input, filter tabs, sort selector)
   - Search results (type a query, screenshot filtered list)
   - Filter=active (only unchecked items shown)
   - Filter=completed (only checked items shown)
   - Sort by title (alphabetical order)
   - Sort by date (newest first)
   - URL bar showing `?q=...&filter=...&sort=...` params
   - Home page with "Show archived" toggle (off and on states)
   - Archived list card appearance
5. Use `playwright-tablet` MCP — same interaction flow at iPad viewport
6. Use `playwright-mobile` MCP — same interaction flow at iPhone viewport
7. Read browser console logs — check for errors
8. Analyze ALL screenshots for:
   - Toolbar layout correct at all viewports (not cramped on mobile)
   - Filter tabs show counts correctly
   - Search input is usable and accessible on mobile
   - Sort selector renders and functions correctly
   - Archived list indicator visible and styled distinctly
   - URL params updating correctly
   - No layout overflow or clipping at any viewport
   - No console errors
9. If ANY issue found: fix it, go to step 1 with iter2 (max 2 fix iterations)
10. When zero issues across all viewports: write summary to `session.md`, stop server
11. Phase 4 is complete only when this loop passes clean

### Task 4.6 — Commit Phase 4

Run `/commit` to create a conventional commit for all Phase 4 changes.

Pre-commit checklist:
- [ ] All Phase 4 tasks completed
- [ ] Visual verification loop passed (zero issues, all viewports)
- [ ] `bun test` passes
- [ ] `verification-sessions/` not staged (gitignored)

---

## Phase 5 — Import / Export [PENDING]

**Goal:** Export all data as JSON (v1.0 format), import JSON to replace or merge data. Compatible with ListAll iOS/macOS app.

**Phase Status Rule:** Update this phase title to `[IN PROGRESS]` when work begins. Update to `[COMPLETED]` when all tasks and verification pass.

### Task 5.1 — Export (GET endpoint + UI)
TDD:
- Write test: `tests/import-export.test.ts` — GET `/settings/export` returns JSON file with correct headers
- Write test: exported JSON validates against v1.0 schema (version, exportedAt, lists array, items nested)
- Implement: `src/routes/settings/export/+server.ts` — GET handler
  - Drizzle queries inline: fetch all lists + items
  - Serialize to v1.0 JSON (convert integer timestamps to ISO8601 strings)
  - Set `Content-Disposition: attachment; filename=listall-export-{date}.json`
- Implement: `src/routes/settings/+page.svelte` — "Export Data" anchor/button linking to `/settings/export`
- Pass: Clicking export downloads valid JSON file

### Task 5.2 — Import (form action + UI)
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
  - Gracefully ignore unknown fields (images, etc.)
  - Return `{ success, listsImported, itemsImported, error? }` to `+page.svelte`
- Implement: file picker (accepts .json) + strategy selector in `+page.svelte`
  - Import result: success message with counts, or user-friendly error
- Pass: Import reads file, updates DB, shows result

### Phase 5 Verification
- [ ] Settings page accessible from navbar
- [ ] Export button downloads JSON file named with today's date
- [ ] Exported JSON opens and validates correctly
- [ ] Import file picker accepts .json files
- [ ] Strategy selector (replace/append) works correctly
- [ ] After import, lists page shows imported data
- [ ] Importing file exported by iOS/macOS ListAll app works (images gracefully ignored)
- [ ] Invalid JSON shows user-friendly error
- [ ] `bun test` — all import/export route tests pass

### Task 5.3 — Visual Verification Loop (MANDATORY — phase not complete until this passes)

**Zero tolerance: no issue may be deferred. Fix everything before proceeding.**

Steps:
1. Create session folder: `verification-sessions/YYYYMMDD-HHMMSS-phase-5-iter1/`
2. Record services started in `session.md`
3. Start dev server: `bun dev`
4. Use `playwright-desktop` MCP — interact with and screenshot:
   - Settings page (default state)
   - Export button and its visual state
   - After clicking export — file download trigger (browser download bar)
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
11. Phase 5 is complete only when this loop passes clean

### Task 5.4 — Commit Phase 5

Run `/commit` to create a conventional commit for all Phase 5 changes.

Pre-commit checklist:
- [ ] All Phase 5 tasks completed
- [ ] Visual verification loop passed (zero issues, all viewports)
- [ ] `bun test` passes
- [ ] `verification-sessions/` not staged (gitignored)

---

## Phase 6 — UI Polish and README [PENDING]

**Goal:** Beautiful, complete UI matching design system. README with setup instructions.

**Phase Status Rule:** Update this phase title to `[IN PROGRESS]` when work begins. Update to `[COMPLETED]` when all tasks and verification pass.

### Task 6.1 — Design system components
No automated test (CSS file content is not runtime behavior — verify visually).
Steps:
- Complete design system in `src/app.css`
  - All color tokens as CSS custom properties
  - Inter font from Google Fonts CDN
  - Global reset and base styles
  - Utility classes for cards, badges, buttons (primary/secondary/danger)
  - Smooth transitions, focus rings
- Verify: Visual check — all pages use consistent design tokens

### Task 6.2 — Home page UI polish
TDD:
- Write test: page renders list count and greeting message
- Implement: Home page enhancements
  - Hero section: app name + tagline ("Your lists, beautifully simple")
  - List cards: gradient subtle background, item count badge, date, hover shadow
  - Template cards: emoji icon, template name, item count, coral "Use Template" button
  - Responsive grid: 1 col mobile → 2 col tablet → 3 col desktop
- Pass: Home page visually polished, responsive

### Task 6.3 — List detail UI polish
TDD:
- Write test: accessibility — items have proper ARIA labels for checkboxes
- Implement: List detail page enhancements
  - Sticky toolbar: search, filter pills, sort dropdown
  - Item rows: clean layout, checkbox left, title center, quantity badge right
  - Crossed-out items: strikethrough, green tint background, muted text
  - Empty state: friendly illustration (CSS-based) + "Add your first item"
  - Add item form: floating card at top with clear submit/cancel
- Pass: Visual check — list detail feels clean, functional, beautiful

### Task 6.4 — Micro-interactions and transitions
TDD:
- Write test: no test (visual only — manual verification)
- Implement: SvelteKit transitions
  - New items slide in from top on add
  - Deleted items fade out
  - Crossed-out state transition (checkbox animates)
  - Page transitions: fade between routes
- Pass: Manual visual check — transitions feel smooth, no layout jumps

### Task 6.5 — Write README.md
No TDD (documentation task).
Implement: `/README.md` with:
  - Project title and description
  - Screenshot placeholder note
  - Prerequisites: Bun v1.x
  - Getting started: clone, `bun install`, `bun dev`
  - Running tests: `bun test`
  - Building for production: `bun run build`, `bun run preview`
  - Database: auto-created at `data/listall.db`, reset with `rm data/listall.db`
  - Import/Export: how to sync with ListAll iOS/macOS app
  - Tech stack list
  - License

### Phase 6 Verification
- [ ] Home page: beautiful cards, responsive grid, templates section
- [ ] List detail: polished item rows, toolbar, empty states
- [ ] All interactive elements have visible focus states
- [ ] Transitions smooth on item add/remove/toggle
- [ ] Settings/sync page styled consistently
- [ ] README.md complete with accurate instructions
- [ ] App runs from `bun install && bun dev` following README
- [ ] `bun test` — all tests pass, no regressions

### Task 6.6 — Visual Verification Loop (MANDATORY — phase not complete until this passes)

**Zero tolerance: no issue may be deferred. This is the final polish phase — nothing ships with visual issues.**

Steps:
1. Create session folder: `verification-sessions/YYYYMMDD-HHMMSS-phase-6-iter1/`
2. Record services started in `session.md`
3. Start dev server: `bun dev` — seed with realistic data (multiple lists, multiple items)
4. Use `playwright-desktop` MCP — comprehensive screenshot of EVERY page and state:
   - Home page: hero section, list cards grid, template cards section
   - Home page: empty state (no lists)
   - List detail: items with mix of checked/unchecked
   - List detail: empty state
   - List detail: toolbar (search + filter + sort open)
   - Add item form open state
   - Edit item form open state
   - Settings/import-export page
   - All page transitions (navigate between routes)
5. Use `playwright-tablet` MCP — repeat full screenshot set at iPad viewport
6. Use `playwright-mobile` MCP — repeat full screenshot set at iPhone viewport
7. Read browser console logs — check for errors
8. Analyze ALL screenshots with highest critical attention:
   - Hero section renders beautifully with correct gradient/colors
   - List cards: gradient backgrounds, item count badge, date, hover shadow
   - Template cards: emoji icons, coral "Use Template" button
   - Grid: 1 col mobile → 2 col tablet → 3 col desktop (exact breakpoints)
   - Item rows: clean layout, left checkbox, center title, right quantity badge
   - Crossed-out items: green tint background, strikethrough, muted text
   - All focus states visible and accessible
   - Transitions smooth (add/remove/toggle)
   - Typography: Inter font loaded, correct sizes and weights
   - Color tokens: all custom properties applied correctly
   - No unstyled or incorrectly styled elements anywhere
   - No console errors or warnings
9. If ANY issue found: fix it, go to step 1 with iter2 (max 2 fix iterations)
10. When zero issues across all viewports: write summary to `session.md`, stop server
11. Phase 6 is complete only when this loop passes clean on every page at every viewport

### Task 6.7 — Commit Phase 6 (Final Release Commit)

Run `/commit` to create a conventional commit for all Phase 6 changes.

Pre-commit checklist:
- [ ] All Phase 6 tasks completed
- [ ] Visual verification loop passed (zero issues, all viewports, all pages)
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
Phase 3 (Items)
  ↓
Phase 4 (Filter/Sort)     Phase 5 (Import/Export)
  ↓                              ↓
Phase 6 (UI Polish + README)  ←─┘
```

Phases 4 and 5 can be done in either order after Phase 3. Phase 6 requires all previous phases.

---

## Test Strategy Summary

| Scope | Tool | Location |
|---|---|---|
| Integration: Lists route (load + actions) | Vitest | `tests/lists.test.ts` |
| Integration: Items route (load + actions) | Vitest | `tests/items.test.ts` |
| Integration: Import/Export routes | Vitest | `tests/import-export.test.ts` |
| Integration: Setup / DB schema | Vitest | `tests/setup.test.ts`, `tests/db.test.ts` |
| Visual: Manual | Browser | Verification checklists per phase |

Note: No isolated unit tests for server-layer modules — those modules do not exist. Tests exercise load functions and form actions directly.

Test command: `bun test`

---

## Key Constraints

- No images: web app ignores image data on import, does not export images
- No auth: single-user local app, no login required
- No real-time: standard page reloads / form actions, no WebSockets
- No drag-and-drop reorder: manual sort not implemented in v1 (YAGNI)
- SQLite only: no external database, no ORM migrations folder (use `drizzle-kit push`)
- Bun only: do not use Node.js or npm

---
*Plan written 2026-02-25. Awaiting implementation instructions.*
