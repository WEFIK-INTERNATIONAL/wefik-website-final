-- WEFIK's own call booking (replaces Cal.com).
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  idem_key text unique,
  status text not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  type text not null check (type in ('meet', 'zoom', 'phone', 'whatsapp', 'telegram')),
  start_at timestamptz not null,
  end_at timestamptz not null,
  guest_name text not null,
  guest_email text not null,
  guest_phone text,
  note text,
  lang text not null default 'en',
  guest_tz text,
  google_event_id text,
  zoom_meeting_id text,
  meeting_url text,
  reminder_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One confirmed booking per start time: two visitors can never take the
-- same slot, even if they click at the same moment.
create unique index if not exists bookings_one_per_slot
  on public.bookings (start_at) where status = 'confirmed';
create index if not exists bookings_start_idx on public.bookings (start_at);

-- Server-only settings (the Google Calendar connection).
create table if not exists public.booking_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Only the server (service role) reads or writes these tables.
alter table public.bookings enable row level security;
alter table public.booking_settings enable row level security;
revoke all on public.bookings from anon, authenticated;
revoke all on public.booking_settings from anon, authenticated;

-- Only one request may create the calendar event for a booking.
alter table public.bookings add column if not exists processing_at timestamptz;
