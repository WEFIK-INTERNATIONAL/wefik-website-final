# Document Register Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** One register of unique WEFIK document numbers in the portal, and a public page that verifies them.
**Architecture:** Postgres issues numbers inside one function; the portal's server routes check access and log activity;
`/verify` reads through the server and shows only what the design allows.
**Tech Stack:** Next.js 16, Supabase, Vitest, `qrcode`.
**Spec:** docs/superpowers/specs/2026-12-30-document-register-design.md

## Review Focus
1. Two people issuing at once: different serials, no gap.
2. A double click: one document, not two.
3. A right number with a wrong code: warned, no name shown.
4. An old number typed with other spacing or slashes: found; and it can't be issued twice.
5. Granting "Documents" must not change anyone's Lead Sheet access.

- [x] **1. Rules** `src/lib/documents/model.js`, tests in `tests/unit/documents-model.test.js`: `normalizeNumber`,
  `formatCode`, `newCode`, `codeMatches`, `initials`, `publicView`, `validateIssue`, `parseImport`, `categoriesFor`
- [x] **2. Database** `supabase/migrations/20261230200000_documents.sql`, run for real in `tests/unit/documents-db.test.js`
  (PGlite): `issue_document(...)`, append-only rules
- [x] **3. Access** `PERMISSIONS.DOCUMENTS`, per-person grants keyed by permission, People page column
- [x] **4. Server routes** `/api/portal/documents` (GET, POST), `/[id]` (PATCH cancel, settle), `/import`, `/export`
- [x] **5. Portal page** `/portal/documents`
- [x] **6. Public page** `/verify`
- [x] **7. Check** in a browser, lint, all tests, build
