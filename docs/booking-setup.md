# Switching on WEFIK booking (about 20 minutes, all free)

Until step 1 is done, "Book a call" shows a friendly "send us a message"
screen instead of times. Add every key below in **Vercel → Project →
Settings → Environment Variables** (Production), then **Redeploy**.
Never paste keys into code, chat or email.

## 1. Google Calendar (required) — info.wefik@gmail.com
1. Go to https://console.cloud.google.com → create a project "WEFIK Booking".
2. **APIs & Services → Library** → enable **Google Calendar API**.
3. **OAuth consent screen** → External → app name "WEFIK Booking",
   support email info.wefik@gmail.com → add scope
   `.../auth/calendar` → then set **Publishing status: In production**
   (in "Testing" Google disconnects it every 7 days).
4. **Credentials → Create credentials → OAuth client ID** → Web
   application → Authorized redirect URI:
   `https://www.wefik.in/api/booking/google/callback`
5. In Vercel add:
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (from step 4)
   - `BOOKING_ADMIN_KEY` — any long random text you keep private
6. Redeploy, then open
   `https://www.wefik.in/api/booking/google/connect?key=YOUR_BOOKING_ADMIN_KEY`
   and sign in as **info.wefik@gmail.com**. Google warns the app is
   unverified (it's your own app): choose Advanced → continue → Allow.
   You'll see "Calendar connected". Booking is now live, using the
   free/busy of every calendar in that account.

## 2. Zoom (optional; without it, Zoom is simply not offered)
1. https://marketplace.zoom.us → Develop → Build App →
   **Server-to-Server OAuth**.
2. Scopes: create, update and delete meetings
   (`meeting:write:meeting:admin`, `meeting:update:meeting:admin`,
   `meeting:delete:meeting:admin`, or `meeting:write:admin`).
3. Activate, then add in Vercel: `ZOOM_ACCOUNT_ID`, `ZOOM_CLIENT_ID`,
   `ZOOM_CLIENT_SECRET`. (Free Zoom meetings last up to 40 minutes;
   our calls are 30.)

## 3. Emails (Resend) — likely already set for the contact form
- `RESEND_API_KEY`; verify **wefik.in** in Resend → Domains.
- `SUPPORT_FROM_EMAIL` e.g. `WEFIK <hello@wefik.in>`
- `SUPPORT_NOTIFICATION_EMAIL` — where booking alerts go.

## 4. Telegram alerts — likely already set for leads
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` (comma-separate several chats).
- Optional `BOOKING_TELEGRAM_URL` — your Telegram link for the "chat
  on Telegram" button (default opens your phone number on Telegram).

## 5. 1-hour reminder emails (optional, Upstash QStash free tier)
- `QSTASH_TOKEN`, `QSTASH_CURRENT_SIGNING_KEY`, `QSTASH_NEXT_SIGNING_KEY`
  from https://console.upstash.com/qstash. Without them, the Google
  Calendar invite's own reminder still reaches the guest.

## Changing hours
Working hours, call length, notice and buffer live in
`src/lib/booking/config.js` (Mon–Fri 10:00–19:00 IST, 30 min, 4 h notice,
30 days ahead, 15 min buffer).
