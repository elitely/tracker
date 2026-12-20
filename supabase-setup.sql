-- Life Tracker 4.2.0: run once in the Supabase SQL Editor as project owner.
-- Safe to rerun. No data is deleted. All snapshots are private to auth.uid().
begin;

create table if not exists public.life_tracker_heads (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision uuid not null,
  updated_at timestamptz not null default now(),
  state jsonb not null
);
create table if not exists public.life_tracker_revisions (
  user_id uuid not null references auth.users(id) on delete cascade,
  revision uuid not null,
  parent_revision uuid,
  created_at timestamptz not null default now(),
  state jsonb not null,
  primary key (user_id, revision)
);
create index if not exists life_tracker_revisions_recent
  on public.life_tracker_revisions (user_id, created_at desc);

alter table public.life_tracker_heads enable row level security;
alter table public.life_tracker_revisions enable row level security;
revoke all on table public.life_tracker_heads, public.life_tracker_revisions from public, anon, authenticated;
grant select on table public.life_tracker_heads, public.life_tracker_revisions to authenticated;
drop policy if exists life_tracker_read_own_head on public.life_tracker_heads;
create policy life_tracker_read_own_head on public.life_tracker_heads
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists life_tracker_read_own_revisions on public.life_tracker_revisions;
create policy life_tracker_read_own_revisions on public.life_tracker_revisions
  for select to authenticated using ((select auth.uid()) = user_id);

-- Only this authenticated, owner-scoped RPC can change the cloud copy.
-- Compare-and-swap: a stale device cannot overwrite a newer revision.
-- The head and history record are written in the same transaction.
create or replace function public.life_tracker_commit(
  p_expected uuid, p_revision uuid, p_state jsonb
) returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_changed integer;
begin
  if v_user is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if p_revision is null or p_revision = p_expected or
     p_state is null or jsonb_typeof(p_state) is distinct from 'object' or
     jsonb_typeof(p_state->'metrics') is distinct from 'array' or
     jsonb_typeof(p_state->'entries') is distinct from 'object' or
     jsonb_typeof(p_state->'tasks') is distinct from 'object' or
     p_state->>'version' is distinct from '3' then
    raise exception 'Invalid Life Tracker snapshot' using errcode = '22023';
  end if;
  if p_expected is null then
    insert into public.life_tracker_heads (user_id, revision, state)
      values (v_user, p_revision, p_state)
      on conflict (user_id) do nothing;
  else
    update public.life_tracker_heads
      set revision = p_revision, state = p_state, updated_at = now()
      where user_id = v_user and revision = p_expected;
  end if;
  get diagnostics v_changed = row_count;
  if v_changed <> 1 then return false; end if;
  insert into public.life_tracker_revisions (user_id, revision, parent_revision, state)
    values (v_user, p_revision, p_expected, p_state);
  return true;
end;
$$;
revoke all on function public.life_tracker_commit(uuid, uuid, jsonb) from public, anon, authenticated;
grant execute on function public.life_tracker_commit(uuid, uuid, jsonb) to authenticated;
commit;
