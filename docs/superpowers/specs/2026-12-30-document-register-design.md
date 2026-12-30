# WEFIK document register and verification: design

Approved by the owner on 30 Dec 2026.

## Why
Every WEFIK document with a number (offer letters, certificates, quotations, invoices and so on) gets one unique number
that anyone can check, like a banknote. It stops fake and duplicate documents. The old numbers were typed by hand in
several styles, and at least one was given to two people.

## Decided
- **Number:** `WFK-INT-26-00042`: company, type, year, serial. 16 characters, letters, digits and hyphens only, so it
  also fits India's GST limit for invoice numbers.
- **Security code:** a random code such as `K7M-4QX`, because serials can be guessed.
- **Types to start:** offer letter, internship certificate, course certificate, experience letter, quotation, invoice,
  agreement, welcome kit. Admins can add more.
- **Portal page "Documents":** create, copy, QR code, search, filter, export, cancel with a reason. Nothing is deleted
  or reused.
- **Who:** admins create every type; HR only people documents; others only when allowed.
- **Public page `wefik.in/verify`:** number and code show name, type, title, date and status. Number alone shows only
  that it exists, its type and year. Never amounts, emails or phone numbers.
- **Old documents** are imported with the number printed on them. They have no code, so the public page shows initials.

## Approaches
| Approach | Trade-off | Result |
| --- | --- | --- |
| Portal database and a page on wefik.in | Reuses the portal's logins, roles and activity log; one place to maintain | **Picked** |
| Google Sheets or Notion as the main record | Easy to edit, but two people can type the same number and anyone with access can change history | No |
| A separate verification repo | Cleaner separation, but a second login system, database and deployment | No |

## Calls made while building
- The database hands out serials, in the same step that saves the document, so two people can never get the same one and
  a failure never leaves a gap.
- Quotations and invoices use the financial year (April to March): an invoice dated January 2027 is `-26-`.
- A saved document can't be edited. A mistake is cancelled and issued again, so a printed copy always matches.
- Two numbers that differ only by spaces, hyphens, slashes or capitals count as the same number.
- An old number given to more than one person is saved once as "needs review". The public page asks people to contact
  WEFIK until an admin settles it.
- Codes use letters and digits that can't be confused (no 0, O, 1, I or L), about 887 million combinations, and lookups
  are rate limited.
- Every create, cancel, import, settle and export goes into the activity log.

## Not in this version
Making the documents themselves, a live Google Sheets copy, and automatic numbers for the LMS (needs the LMS code).
