-- Run once in your project's SQL Editor. No service-role key is used in the app.
create table if not exists public.nho_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null check (revision > 0),
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
create table if not exists public.nho_snapshot_history (
  user_id uuid not null references auth.users(id) on delete cascade,
  revision bigint not null,
  payload jsonb not null,
  saved_at timestamptz not null default now(),
  primary key(user_id, revision)
);
alter table public.nho_snapshots enable row level security;
alter table public.nho_snapshot_history enable row level security;
drop policy if exists nho_read_own on public.nho_snapshots;
create policy nho_read_own on public.nho_snapshots for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists nho_history_own on public.nho_snapshot_history;
create policy nho_history_own on public.nho_snapshot_history for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.nho_snapshots, public.nho_snapshot_history from anon, authenticated;
grant select on public.nho_snapshots, public.nho_snapshot_history to authenticated;

-- All writes pass through a compare-and-swap, serialized per user.
-- auth.uid() comes from the verified JWT, never from a caller-supplied owner ID.
create or replace function public.nho_save(expected_revision bigint, new_payload jsonb)
returns bigint language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  old_row public.nho_snapshots%rowtype;
  next_revision bigint;
begin
  if actor is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if new_payload is null or new_payload->>'version' is distinct from '1'
    or jsonb_typeof(new_payload->'decks') is distinct from 'array'
    or jsonb_typeof(new_payload->'cards') is distinct from 'array'
    or jsonb_typeof(new_payload->'logs') is distinct from 'array'
    or jsonb_typeof(new_payload->'settings') is distinct from 'object'
    or octet_length(new_payload::text)>20000000 then
    raise exception 'Invalid or oversized backup' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(actor::text, 0));
  select * into old_row from public.nho_snapshots where user_id=actor;
  if coalesce(old_row.revision,0) is distinct from expected_revision then
    raise exception 'NHO_CONFLICT' using errcode='40001';
  end if;
  next_revision := coalesce(old_row.revision,0)+1;
  if old_row.revision is not null then
    insert into public.nho_snapshot_history(user_id,revision,payload) values(actor,old_row.revision,old_row.payload);
  end if;
  insert into public.nho_snapshots(user_id,revision,payload) values(actor,next_revision,new_payload)
    on conflict(user_id) do update set revision=excluded.revision,payload=excluded.payload,updated_at=now();
  delete from public.nho_snapshot_history where user_id=actor and revision < next_revision-5;
  return next_revision;
end;
$$;
revoke all on function public.nho_save(bigint,jsonb) from public, anon;
grant execute on function public.nho_save(bigint,jsonb) to authenticated;
