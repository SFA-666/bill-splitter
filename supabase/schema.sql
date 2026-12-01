-- Bill Splitter database
-- Paste all of this into Supabase > SQL Editor and click Run.

create table if not exists public.splits (
  id               bigint generated always as identity primary key,
  user_id          uuid not null default auth.uid() references auth.users (id) on delete cascade,
  label            text,                                    -- optional name, e.g. "Pizza night"
  bill_cents       integer not null check (bill_cents >= 0),
  tip_percent      integer not null check (tip_percent between 0 and 100),
  tip_cents        integer not null check (tip_cents >= 0),
  total_cents      integer not null check (total_cents >= 0),
  people           integer not null check (people between 1 and 50),
  per_person_cents integer not null check (per_person_cents >= 0),
  created_at       timestamptz not null default now()
);

create index if not exists splits_user_created_idx
  on public.splits (user_id, created_at desc);

-- Row Level Security: each user can only see and change their own splits.
alter table public.splits enable row level security;

drop policy if exists "Users can read their own splits" on public.splits;
create policy "Users can read their own splits"
  on public.splits for select
  using (auth.uid() = user_id);

drop policy if exists "Users can add their own splits" on public.splits;
create policy "Users can add their own splits"
  on public.splits for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own splits" on public.splits;
create policy "Users can delete their own splits"
  on public.splits for delete
  using (auth.uid() = user_id);
