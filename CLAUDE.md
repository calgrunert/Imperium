# Imperium: notes for Claude

- Owner: Caleb (limited programming experience). Explain changes in plain words; keep PRs small and tested.
- Monorepo: pnpm workspaces. `apps/web` (Next.js 16, App Router, Tailwind 4), `packages/rules` (pure functions + Vitest), `packages/config` (spreadsheet → JSON), `packages/art` (SVG building art).
- Game numbers come from the spreadsheets via `pnpm config:build`; never hand-edit `packages/config/generated/*.json`.
- Spreadsheets and PDFs in `design/` are git-ignored while the repo is public.
- Art must be original. Never copy Tribal Wars 2 graphics.
- Server time is Europe/Berlin; Vercel functions and Supabase run in Frankfurt.
- Before a PR: `pnpm typecheck && pnpm test && pnpm build`.
