-- WEFIK document register: one unique number for every offer letter,
-- certificate, quotation, invoice and so on, verified at wefik.in/verify.
-- Read and written only by the server (service role) after the portal's own
-- access checks; no browser access.

insert into public.permissions (id, description) values
  ('documents.use', 'Create and view numbered WEFIK documents')
on conflict (id) do nothing;

create table if not exists public.document_types (
  code text primary key check (code ~ '^[A-Z]{3}$'),
  name text not null check (char_length(name) between 3 and 60),
  category text not null check (category in ('people', 'sales', 'other')),
  -- true: the year in the number is the Indian financial year (April to March)
  financial_year boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
insert into public.document_types (code, name, category, financial_year) values
  ('OFR', 'Offer letter', 'people', false),
  ('INT', 'Internship certificate', 'people', false),
  ('CRS', 'Course certificate', 'people', false),
  ('EXP', 'Experience letter', 'people', false),
  ('WKT', 'Welcome kit', 'people', false),
  ('QUO', 'Quotation', 'sales', true),
  ('INV', 'Invoice', 'sales', true),
  ('AGR', 'Agreement', 'other', false)
on conflict (code) do nothing;

create table if not exists public.document_counters (
  type_code text not null references public.document_types (code),
  year smallint not null,
  last_serial integer not null,
  primary key (type_code, year)
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  number text not null check (char_length(number) between 5 and 60),
  -- Capitals and digits only: WFK/INT/01 and wfk-int-01 are the same number.
  lookup text generated always as (regexp_replace(upper(number), '[^A-Z0-9]', '', 'g')) stored unique,
  type_code text not null references public.document_types (code),
  year smallint,
  serial integer,
  code text check (code is null or code ~ '^[A-HJKMNP-Z2-9]{6}$'),
  holder_name text not null check (char_length(holder_name) between 1 and 160),
  title text not null check (char_length(title) between 1 and 200),
  issued_on date not null,
  status text not null default 'valid' check (status in ('valid', 'cancelled', 'review')),
  source text not null default 'issued' check (source in ('issued', 'imported')),
  note text check (note is null or char_length(note) <= 500),
  request_key uuid unique,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  cancelled_at timestamptz,
  cancelled_by uuid references public.profiles (id) on delete set null,
  cancel_reason text check (cancel_reason is null or char_length(cancel_reason) <= 1000),
  unique (type_code, year, serial),
  check (source = 'imported' or (code is not null and serial is not null and year is not null)),
  check ((status = 'cancelled') = (cancelled_at is not null))
);
create index if not exists documents_created_idx on public.documents (created_at desc);
create index if not exists documents_type_idx on public.documents (type_code, created_at desc);

alter table public.document_types enable row level security;
alter table public.document_counters enable row level security;
alter table public.documents enable row level security;
revoke all on public.document_types, public.document_counters, public.documents from anon, authenticated;
grant select, insert, update on public.document_types, public.document_counters, public.documents to service_role;

-- Takes the next serial and saves the document in one step, so two people
-- never get the same number and a failure never uses one up. Sending the same
-- request key again returns the document that was already made.
create or replace function public.issue_document(
  p_type text, p_holder text, p_title text, p_issued_on date, p_code text,
  p_note text, p_actor uuid, p_request_key uuid
) returns public.documents
language plpgsql
security definer
set search_path = public
as $$
declare
  kind public.document_types;
  doc public.documents;
  yr smallint;
  n integer;
begin
  -- Two copies of one request wait for each other here.
  perform pg_advisory_xact_lock(hashtextextended(p_request_key::text, 0));
  select * into doc from public.documents where request_key = p_request_key;
  if found then return doc; end if;

  select * into kind from public.document_types where code = p_type and is_active;
  if not found then raise exception 'Unknown document type.'; end if;

  yr := (extract(year from p_issued_on)::int
    - case when kind.financial_year and extract(month from p_issued_on) < 4 then 1 else 0 end) % 100;

  insert into public.document_counters as c (type_code, year, last_serial) values (p_type, yr, 1)
    on conflict (type_code, year) do update set last_serial = c.last_serial + 1
    returning last_serial into n;
  if n > 99999 then raise exception 'No numbers left for this type and year.'; end if;

  insert into public.documents (number, type_code, year, serial, code, holder_name, title, issued_on, note, created_by, request_key)
  values ('WFK-' || p_type || '-' || lpad(yr::text, 2, '0') || '-' || lpad(n::text, 5, '0'),
    p_type, yr, n, p_code, p_holder, p_title, p_issued_on, p_note, p_actor, p_request_key)
  returning * into doc;
  return doc;
end;
$$;
revoke all on function public.issue_document(text, text, text, date, text, text, uuid, uuid) from public, anon, authenticated;
grant execute on function public.issue_document(text, text, text, date, text, text, uuid, uuid) to service_role;

-- A saved document stays as printed. The only changes allowed: cancelling it,
-- and settling an imported number that needed review.
create or replace function public.documents_guard()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op <> 'UPDATE' then
    raise exception 'Documents can''t be deleted. Cancel them instead.';
  end if;
  if old.status = 'cancelled' and new.status <> 'cancelled' then
    raise exception 'A cancelled document can''t be made valid again.';
  end if;
  if new.status = 'review' and old.status <> 'review' then
    raise exception 'Only an import can need review.';
  end if;
  if (new.id, new.number, new.type_code, new.year, new.serial, new.code, new.issued_on, new.source, new.request_key, new.created_at)
      is distinct from
     (old.id, old.number, old.type_code, old.year, old.serial, old.code, old.issued_on, old.source, old.request_key, old.created_at)
    or (old.status <> 'review' and (new.holder_name, new.title, new.note) is distinct from (old.holder_name, old.title, old.note))
    or (old.status = 'cancelled' and (new.cancelled_at, new.cancel_reason) is distinct from (old.cancelled_at, old.cancel_reason))
  then
    raise exception 'A saved document can''t be edited. Cancel it and create a new one.';
  end if;
  return new;
end;
$$;
drop trigger if exists documents_guard on public.documents;
create trigger documents_guard before update or delete on public.documents
  for each row execute function public.documents_guard();
drop trigger if exists documents_no_truncate on public.documents;
create trigger documents_no_truncate before truncate on public.documents
  for each statement execute function public.documents_guard();
