-- Portal activity log: what happened, when, who did it, and why.
-- Append-only and tamper-evident. Read and written only by the server
-- (service role) after the portal's own access checks; no browser access.

create table if not exists public.activity_log (
  id bigint generated always as identity primary key,
  occurred_at timestamptz not null default now(),
  actor_id uuid,
  actor_email text,
  actor_name text,
  actor_role text,
  action text not null check (char_length(action) between 1 and 80),
  category text not null check (char_length(category) between 1 and 40),
  summary text not null check (char_length(summary) between 1 and 500),
  target_type text,
  target_id text,
  target_label text,
  reason text check (reason is null or char_length(reason) <= 1000),
  reason_source text not null default 'system' check (reason_source in ('user', 'system')),
  outcome text not null default 'success' check (outcome in ('success', 'denied', 'failed')),
  details jsonb not null default '{}'::jsonb,
  ip_address text,
  user_agent text,
  request_id text,
  prev_hash text,
  hash text
);
create index if not exists activity_log_time_idx on public.activity_log (occurred_at desc);
create index if not exists activity_log_actor_idx on public.activity_log (actor_id, occurred_at desc);
create index if not exists activity_log_role_idx on public.activity_log (actor_role, occurred_at desc);
create index if not exists activity_log_category_idx on public.activity_log (category, occurred_at desc);

alter table public.activity_log enable row level security;
revoke all on public.activity_log from anon, authenticated;

-- One-row table holding the latest hash; locked while a row is chained.
create table if not exists public.activity_chain (
  id boolean primary key default true check (id),
  last_hash text not null default 'genesis'
);
insert into public.activity_chain (id) values (true) on conflict do nothing;
alter table public.activity_chain enable row level security;
revoke all on public.activity_chain from anon, authenticated;

create or replace function public.activity_log_chain()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  prev text;
begin
  select last_hash into prev from public.activity_chain where id for update;
  new.occurred_at := coalesce(new.occurred_at, now());
  new.prev_hash := prev;
  new.hash := encode(digest(concat_ws('|',
    prev, new.occurred_at::text, coalesce(new.actor_id::text, ''), coalesce(new.actor_role, ''),
    new.action, new.category, new.summary, coalesce(new.target_type, ''), coalesce(new.target_id, ''),
    coalesce(new.reason, ''), new.reason_source, new.outcome, new.details::text,
    coalesce(new.ip_address, '')), 'sha256'), 'hex');
  update public.activity_chain set last_hash = new.hash where id;
  return new;
end;
$$;

drop trigger if exists activity_log_chain on public.activity_log;
create trigger activity_log_chain before insert on public.activity_log
  for each row execute function public.activity_log_chain();

create or replace function public.activity_log_immutable()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  raise exception 'The activity log is append-only.';
end;
$$;
drop trigger if exists activity_log_no_change on public.activity_log;
create trigger activity_log_no_change before update or delete on public.activity_log
  for each row execute function public.activity_log_immutable();
drop trigger if exists activity_log_no_truncate on public.activity_log;
create trigger activity_log_no_truncate before truncate on public.activity_log
  for each statement execute function public.activity_log_immutable();

-- Who may see whose activity, beyond the defaults in src/lib/activity/access.js.
create table if not exists public.activity_access_grants (
  id uuid primary key default gen_random_uuid(),
  viewer_id uuid not null references public.profiles (id) on delete cascade,
  scope_type text not null check (scope_type in ('role', 'user')),
  scope_value text not null,
  level text not null check (level in ('summary', 'standard', 'full')),
  reason text not null check (char_length(reason) between 3 and 1000),
  granted_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz,
  revoked_at timestamptz,
  revoked_by uuid references public.profiles (id) on delete set null
);
create index if not exists activity_grants_viewer_idx on public.activity_access_grants (viewer_id) where revoked_at is null;
alter table public.activity_access_grants enable row level security;
revoke all on public.activity_access_grants from anon, authenticated;

-- Bring the earlier audit entries across, in time order, so history is kept.
insert into public.activity_log (occurred_at, actor_id, actor_email, actor_name, actor_role, action, category, summary, target_id, reason, reason_source, details, ip_address)
select a.created_at, a.actor_id, p.email, p.full_name, p.role, a.action, split_part(a.action, '.', 1),
       'Recorded before the activity log existed: ' || a.action, a.target_id,
       'Imported from the earlier audit log', 'system', coalesce(a.details, '{}'::jsonb), a.ip_address
from public.audit_logs a left join public.profiles p on p.id = a.actor_id
where not exists (select 1 from public.activity_log)
order by a.created_at;
