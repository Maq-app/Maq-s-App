-- รันใน Supabase → SQL Editor (ครั้งเดียว)
create table if not exists public.writer_desk (
  user_id    uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.writer_desk enable row level security;

create policy "own select" on public.writer_desk for select to authenticated
  using (user_id = (select auth.uid()));
create policy "own insert" on public.writer_desk for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "own update" on public.writer_desk for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own delete" on public.writer_desk for delete to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.wd_touch() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;

drop trigger if exists wd_touch on public.writer_desk;
create trigger wd_touch before update on public.writer_desk
  for each row execute function public.wd_touch();
