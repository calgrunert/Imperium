# Database

Migrations live in `migrations/` and run in file-name order. Each file is
applied once, in the Supabase SQL editor or with the Supabase CLI
(`supabase db push`). Every table has row level security turned on.
