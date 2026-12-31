-- One key per row, read only by the server. Holds the key that opens the
-- LMS's encrypted course library. No browser access.
create table if not exists public.app_secrets (
  name text primary key check (name ~ '^[a-z_]{3,40}$'),
  value text not null check (char_length(value) between 16 and 4000),
  updated_at timestamptz not null default now()
);
alter table public.app_secrets enable row level security;
revoke all on public.app_secrets from anon, authenticated;
grant select on public.app_secrets to service_role;
