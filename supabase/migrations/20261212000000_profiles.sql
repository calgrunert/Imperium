-- Player profiles, one per signed-in account.
-- Game tables (worlds, towns, queues, events) come in later migrations.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text unique check (char_length(display_name) between 3 and 24),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Anyone signed in can see player names; only you can change your own.
create policy "profiles are readable by signed-in players"
  on public.profiles for select to authenticated using (true);

create policy "players update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Create a profile automatically when someone signs up.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
