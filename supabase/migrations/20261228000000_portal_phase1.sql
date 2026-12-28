-- WEFIK Workspace, Phase 1: staff login gateway.
--
-- Accounts are created by the super admin or an admin through the portal
-- (server routes using the service role). Nothing here trusts data a user can
-- set about themselves: there is no trigger that creates profiles from
-- sign-ups, so an account made outside the portal has no profile and no access.

-- 1. New roles and permissions --------------------------------------------
insert into public.roles (id, description) values
  ('hr', 'Human resources'),
  ('intern', 'Intern')
on conflict (id) do nothing;

insert into public.permissions (id, description) values
  ('leads.read', 'View website leads'),
  ('apps.manage', 'Add, edit and remove launcher apps'),
  ('passwords.reset', 'Reset other people''s passwords (super admin only)')
on conflict (id) do nothing;

insert into public.role_permissions (role_id, permission_id) values
  ('admin', 'leads.read'),
  ('admin', 'apps.manage'),
  ('manager', 'leads.read'),
  ('hr', 'users.read'),
  ('intern', 'users.read')
on conflict do nothing;

-- 2. Force a password change after the admin sets a temporary one ----------
alter table public.profiles
  add column if not exists must_change_password boolean not null default false;

-- 3. Pin search_path on the existing security-definer helper ----------------
alter function public.has_permission(uuid, text) set search_path = public;

-- The signed-in user's role, or null when the account is not active.
create or replace function public.portal_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid() and status = 'active'
$$;
revoke all on function public.portal_user_role() from public, anon;
grant execute on function public.portal_user_role() to authenticated;

-- 4. Sign-in attempts, for brute-force limits --------------------------------
-- Read and written only by the server (service role): RLS on, no policies.
create table if not exists public.login_attempts (
  id bigint generated always as identity primary key,
  email text not null,
  ip text,
  success boolean not null,
  created_at timestamptz not null default now()
);
create index if not exists login_attempts_email_idx on public.login_attempts (email, created_at desc);
create index if not exists login_attempts_ip_idx on public.login_attempts (ip, created_at desc);
alter table public.login_attempts enable row level security;
revoke all on public.login_attempts from anon, authenticated;

-- 5. Launcher tiles ------------------------------------------------------------
create table if not exists public.portal_apps (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  description text check (description is null or char_length(description) <= 160),
  url text not null check (url ~ '^https://[^\s]+$' and char_length(url) <= 500),
  allowed_roles text[] not null default '{}',
  sort integer not null default 0,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.portal_apps enable row level security;
revoke insert, update, delete, truncate on public.portal_apps from anon, authenticated;

-- Staff see the tiles for their role (an empty list means every staff role);
-- people who manage apps see them all. Writes go through the server only.
drop policy if exists "Staff can view their apps" on public.portal_apps;
create policy "Staff can view their apps" on public.portal_apps
  for select to authenticated
  using (
    public.has_permission(auth.uid(), 'apps.manage')
    or (
      public.has_permission(auth.uid(), 'users.read')
      and (
        cardinality(allowed_roles) = 0
        or public.portal_user_role() = any (allowed_roles)
      )
    )
  );

-- 6. Leads: readable by staff with leads.read ------------------------------
drop policy if exists "Staff with leads.read can view leads" on public.leads;
create policy "Staff with leads.read can view leads" on public.leads
  for select to authenticated
  using (public.has_permission(auth.uid(), 'leads.read'));

-- 7. Audit log: a signed-in user may only write rows as themselves ----------
drop policy if exists "Audit logs insert policy" on public.audit_logs;
create policy "Audit logs insert policy" on public.audit_logs
  for insert to authenticated
  with check (actor_id = auth.uid());

-- 8. A profile's role must be a known role ------------------------------------
alter table public.profiles drop constraint if exists profiles_role_fkey;
alter table public.profiles
  add constraint profiles_role_fkey foreign key (role) references public.roles (id);

-- 9. Hardening from the Supabase security advisor ---------------------------
revoke execute on function public.has_permission(uuid, text) from public, anon;
grant execute on function public.has_permission(uuid, text) to authenticated, service_role;
alter function public.prevent_self_role_change() set search_path = public;
alter policy "Users can view own profile" on public.profiles to authenticated;
alter policy "Admins can update user profiles" on public.profiles to authenticated;
alter policy "Admins can view and manage user permissions" on public.user_permissions to authenticated;
alter policy "Audit logs read policy" on public.audit_logs to authenticated;
