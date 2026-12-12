# Imperium

A Roman-themed real-time browser strategy game.

## What's here

| Folder | What it is |
| --- | --- |
| `apps/web` | The game website (Next.js), deployed on Vercel |
| `packages/rules` | Game rules as plain functions with tests (visual stages, resources, later battles) |
| `packages/config` | Building numbers, generated from the design spreadsheets |
| `packages/art` | Draws the placeholder building pictures |
| `supabase/migrations` | Database tables |
| `design` | Where the design spreadsheets go (kept out of git for now) |

## Commands

```bash
pnpm install        # once
pnpm dev            # run the site at http://localhost:3000
pnpm test           # run the rule tests
pnpm config:build   # re-read the spreadsheets in /design
pnpm art:build      # redraw the building pictures
```

## Rules decided so far

The full plan and Caleb's rule decisions live in the project plan document.
