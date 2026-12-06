-- SafeNet 4.0: run this entire script in Supabase SQL Editor.
create table if not exists public.user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_data enable row level security;

-- Each signed-in user can read and change only their own row.
drop policy if exists "Users read own SafeNet data" on public.user_data;
create policy "Users read own SafeNet data"
  on public.user_data for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users insert own SafeNet data" on public.user_data;
create policy "Users insert own SafeNet data"
  on public.user_data for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users update own SafeNet data" on public.user_data;
create policy "Users update own SafeNet data"
  on public.user_data for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

grant select, insert, update on public.user_data to authenticated;
