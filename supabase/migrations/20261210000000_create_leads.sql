-- Leads captured from the website forms and the chatbot contact form.
-- Written only by the server (service role key); the anon/public role has
-- no access because RLS is on and there are no policies.
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text,
  service text,
  website text,
  source text,
  message text not null,
  user_agent text,
  status text not null default 'new'
    check (status in ('new', 'contacted', 'qualified', 'won', 'lost', 'spam'))
);

create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_status_idx on public.leads (status);

alter table public.leads enable row level security;
