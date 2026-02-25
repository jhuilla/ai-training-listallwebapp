# Visual Verification Loop

## Purpose

Autonomous browser-based visual verification using Playwright MCP servers. Ensures every phase produces a working, visually correct UI before completion.

## MCP Tools Available

Three Playwright MCP instances are configured in `.mcp.json`:

| Server | Viewport | Use for |
|---|---|---|
| `playwright-desktop` | 1440×900 | Desktop layout verification |
| `playwright-tablet` | iPad Pro | Tablet responsive verification |
| `playwright-mobile` | iPhone 15 | Mobile responsive verification |

All three support: screenshots, navigation, clicking, form filling, console log reading.

## Verification Loop Procedure

### Step 1 — Create session folder

```
verification-sessions/YYYYMMDD-HHMMSS-phase-N-iterM/
```

Create `session.md` inside it. Record:
- Session start timestamp
- Phase and iteration number
- Services being started

### Step 2 — Start dev server

```bash
bun dev
```

Wait for `http://localhost:5173` to be ready.

### Step 3 — Navigate and screenshot (all three viewports)

For **each viewport** (desktop → tablet → mobile):
1. Navigate to every route relevant to the current phase
2. Take screenshots of each UI state:
   - Default/empty state
   - Populated state (with data)
   - Interactive states (hover, focus, open dropdowns/forms)
   - Error states if applicable
3. Save screenshots to the session folder

### Step 4 — Read browser console logs

Use playwright console log capability to check for JavaScript errors, warnings, and SvelteKit hydration issues.

### Step 5 — Analyze all screenshots and logs

Look critically for:

**Layout problems**
- Elements clipped or overflowing viewport
- Misaligned items (cards not in grid, text not centered)
- Elements overlapping unexpectedly
- Broken flexbox/grid layouts at any viewport

**Responsive issues**
- Elements too small to tap on mobile
- Text truncated or wrapping badly
- Horizontal scrollbar on mobile
- Navigation not adapting to small screen

**Design problems**
- Wrong colors (not matching design tokens)
- Missing styles (unstyled HTML elements)
- Inconsistent spacing or typography
- Buttons or links that look non-interactive

**Functional problems**
- Missing data on the page
- Links or buttons that appear broken
- Forms not rendering correctly
- Navigation items missing

**Console errors**
- Any JavaScript error
- 404 for assets
- SvelteKit hydration mismatch warnings

### Step 6 — Decision

**If zero issues found across all three viewports and console is clean:**
- Write results summary to `session.md`
- Stop dev server
- Task is COMPLETE

**If ANY issue found (zero tolerance — no deferrals):**
- Document each issue in `session.md`
- Create a fix for each issue immediately
- Increment iteration: create next session folder `...iterM+1`
- Return to Step 2

### Step 7 — Cleanup

Stop dev server and record cleanup timestamp in `session.md`.

## Session Folder Format

```
verification-sessions/
  20260225-143000-phase-1-iter1/
    session.md          ← log of services, findings, actions
    desktop-home.png
    tablet-home.png
    mobile-home.png
    ...
```

## Pass Criteria

Phase visual verification is COMPLETE only when:
- Latest iteration shows ZERO issues on desktop, tablet, and mobile screenshots
- Browser console shows no errors
- All functionality described in the phase works correctly

## Enforcement Rule

**This loop is MANDATORY after every implementation change.** A phase is not complete until the visual verification loop passes with zero issues. No issue may be deferred to a later phase.
