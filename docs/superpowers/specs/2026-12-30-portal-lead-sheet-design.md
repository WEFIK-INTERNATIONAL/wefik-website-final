# Lead Sheet in the portal: design

Owner request (30 Dec 2026): put the WEFIK Lead Sheet
(Google Sheet 1nhSMadQiLeFcF33rryotD3E7n0yMhSYg2kTj3zU0rmk) in the portal so
the team can use and update it. Interns and employees view only; admins grant
edit access per person.

## Decisions (my calls; owner asked for a full plan and execution)
- The Google Sheet stays the single source of truth. A worker program and
  Apps Script helpers depend on it, so the portal reads and writes the live
  sheet through the Google Sheets API with a service account. No copy.
- New portal area "Prospects" (/portal/prospects): summary, search and
  filters, lead detail grouped like the sheet (Business, Contacts, Online
  presence, Opportunity, Proof, Review, Team, Email), Follow-ups due, Needs
  review, Outreach log, Do not contact.
- Permissions: prospects.view for every staff role; prospects.edit for super
  admin and admins by role, and for anyone else only when an admin grants it
  (user_permissions, per person, can also be revoked). Grants are made in
  People and apps.
- What editors can change: only the sheet's human (green) columns: Human
  Review, Lead Status, Assigned To, Next Follow-up, Notes, DND Checked; plus
  adding Outreach Log rows and Do Not Contact entries. Reviewed By/Date,
  Logged By/At are filled by the portal from the signed-in person. Worker
  (grey) and formula (blue) columns are never written. Emailing stays in the
  sheet (Approved To Email is read-only in the portal).
- Dropdown values come from the sheet's Config tab at read time; the portal
  refuses values not in those lists.
- Writes locate the row by Lead ID and re-check it immediately before writing,
  so a row moved by the worker is never overwritten by mistake.
- Every change is recorded in the portal audit log (who, lead, field, old, new).
- [SAMPLE] rows are hidden by default. Rows whose columns don't match the
  header layout (Business Name empty) are shown in a "Needs layout fix" list,
  never guessed.

## Setup the owner must do
1. Google Cloud: create a service account, enable the Google Sheets API,
   create a JSON key.
2. Share the Lead Sheet with the service account's email as Editor.
3. Vercel env: GOOGLE_SERVICE_ACCOUNT_EMAIL, GOOGLE_SERVICE_ACCOUNT_KEY
   (the private_key from the JSON), LEAD_SHEET_ID (optional; defaults to the
   sheet above).
