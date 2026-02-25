---
name: commit
description: Generate a conventional commit message for the current staged changes.
disable-model-invocation: true
---

Generate a git commit message following the Conventional Commits 1.0.0 specification.

## Format

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

## Types

| Type | When to use |
|---|---|
| feat | New feature visible to users |
| fix | Bug fix |
| refactor | Code change with no behavior change |
| chore | Tooling, config, dependencies |
| docs | Documentation only |
| test | Tests added or changed |
| style | Formatting, whitespace only |

## Rules

- Subject line under 72 characters
- Use imperative mood: "add feature" not "added feature"
- Scope is optional; use the affected module or route name when helpful
- Body explains the why, not the what (the diff shows the what)
- Reference issue numbers in the footer: `Closes #123`

## Examples

```
feat(items): add item creation form with validation

fix(db): handle null title in insert query

chore: upgrade drizzle-kit to 0.30.0
```

$ARGUMENTS
