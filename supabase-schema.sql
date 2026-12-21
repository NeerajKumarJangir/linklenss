-- Run once in the Supabase SQL editor. Row-level security isolates each user's history.
create table if not exists public.link_history (
  user_id uuid not null references auth.users (id) on delete cascade,
  url text not null,
  domain text not null,
  score integer not null check (score between 0 and 100),
  level text not null check (level in ('safe', 'warn', 'danger')),
  verdict text not null,
  checked_at timestamptz not null default now(),
  primary key (user_id, url)
);

alter table public.link_history enable row level security;

grant select, insert, update, delete on public.link_history to authenticated;

create policy "Users can read their own link history"
  on public.link_history for select
  using (auth.uid() = user_id);

create policy "Users can add their own link history"
  on public.link_history for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own link history"
  on public.link_history for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own link history"
  on public.link_history for delete
  using (auth.uid() = user_id);
