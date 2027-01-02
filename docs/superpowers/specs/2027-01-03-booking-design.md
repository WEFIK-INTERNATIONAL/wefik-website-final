# WEFIK booking (replaces the Cal.com popup)

## Intent
A fully WEFIK-branded "Book a call" flow with instantly confirmed times,
like Cal.com but with no third-party mark and no running cost.

## Decisions (owner)
- Instantly confirmed slots from the free/busy of EVERY calendar in the
  Google account info.wefik@gmail.com; that account hosts all calls.
- Meeting types: Google Meet, Zoom (links auto-created), Phone call,
  WhatsApp call, Telegram call. Plus direct chat links (wa.me, t.me).
- No Baileys / WhatsApp automation. Team alerts: email (Resend) +
  Telegram bot (existing lead channels).
- Reschedule and cancel like Cal.com, via secure links in the emails.
- Confirmation, reschedule, cancel and reminder messages by email.

## Approaches
- Chosen: direct Google Calendar + Zoom API integration in the site.
- Rejected: Google Appointment schedules (Google-branded, no Zoom);
  self-hosted Cal.com (a second app to host and maintain).

## Design
- Visitor flow (modal from every Book a call button, and a /book page
  for links in emails and the chatbot), all six languages:
  1. meeting type; 2. day + time (visitor's time zone); 3. name, email,
  phone (required for phone/WhatsApp/Telegram), note; confirm.
- Defaults (builder's call, owner may change): 30-min calls, Mon–Fri
  10:00–19:00 Asia/Kolkata, 4 h minimum notice, 30 days ahead, 15 min
  buffer between calls.
- Availability: Google freeBusy across all calendars of the account
  (calendarList). Re-checked at booking time; a taken slot is refused.
- Booking: Google Calendar event on the primary calendar with the guest
  invited (sendUpdates=all); Meet via conferenceData, Zoom via a
  Server-to-Server OAuth app (link added to the event). Stored in Supabase
  `bookings` with a random manage token.
- Emails (Resend): guest confirmation with .ics and Reschedule/Cancel
  links; team notification; reschedule/cancel notices; reminder ~1 h
  before (Vercel cron). Telegram alert to the team for each event.
- Manage page /book/manage?token=...: reschedule (new free slot, event
  and Zoom updated) or cancel (event deleted, Zoom deleted).
- Google connection: one-time /api/booking/google/connect OAuth flow,
  owner-only, stores the refresh token in Supabase (server-only table),
  so no secret has to be pasted anywhere.
- Secrets only in Vercel env: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET,
  ZOOM_ACCOUNT_ID, ZOOM_CLIENT_ID, ZOOM_CLIENT_SECRET, RESEND_API_KEY,
  TELEGRAM_*; BOOKING_ADMIN_KEY to protect the connect page.
- Cal.com removed from buttons, chatbot link and auto-reply email; if the
  booking service is not configured yet, buttons fall back to the contact
  form, never to a broken state.

## Anti-goals
No fake availability, no double booking, no secrets in code, no
third-party branding, no automatic WhatsApp messages.
