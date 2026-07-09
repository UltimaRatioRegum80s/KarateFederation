# NKF Website — Superhero Upgrade Report (9 July 2026)

Full-stack expert audit + patch of `KarateFederation` (React 18 + Express + Drizzle/Neon).
**Verified:** `tsc` clean · production build (client + server) succeeds · admin bundle now code-split.

---

## 🔴 CRITICAL — fixed

| # | Issue | Fix |
|---|-------|-----|
| 1 | **Admin password `NKF2025!` hardcoded in 7 client files** and checked in the browser — anyone could read it in the JS bundle | New `POST /api/admin/login` verifies server-side (timing-safe compare, rate-limited). Client stores it per-session only. Password now env-configurable (`ADMIN_PASSWORD`), single definition server-side |
| 2 | **Unprotected admin endpoints**: any visitor could create/edit/delete events, featured athletes, hero content, section backgrounds, upload calendars, edit athletes, read/delete registrations | All mutating + PII endpoints now behind admin auth middleware |
| 3 | **Full athlete PII publicly exposed** (emails, phones, DOB, emergency contacts, **medical conditions**, document paths) via `/api/athletes*` | Public responses stripped to registration-safe fields; full record admin-only |
| 4 | **Server crashed on any route error** — error handler re-threw after responding | Log-and-respond, never re-throw |
| 5 | **Uploaded ID documents** (birth certs, passports) had broken links AND would have been public if naively fixed | New admin-authed file endpoint + authenticated blob viewer in admin UI; `uploads/` added to `.gitignore` |

## 🟠 HIGH — fixed

- **Storage race at boot**: app served from throwaway in-memory storage until an async DB swap finished. Now boots directly on the database.
- **Deleted 1,200-line MemStorage** — provably unreachable (db.ts throws without `DATABASE_URL`).
- **Race conditions**: NKF athlete ID issuing, category capacity, participant counts — all now single atomic SQL statements (no more duplicate IDs / oversubscribed divisions).
- **Fake data**: PDF calendar upload silently created a bogus "Parsed Event from PDF" — removed. Quick-registration promised a confirmation email that never sends — message corrected.
- **Duplicate email registration** returned a raw 500 — now a friendly 409.

## 🟡 CLEANUP — done

- Removed **duplicate route registrations** (entire second featured-athletes block; PUT/PATCH event handlers merged).
- Deleted **10 dead files** (~4,300 lines): governance-section, rankings-section, stats-section, collapsible-rankings, color-demo, button-hover-effects, multi-layer-parallax, parallax-background, scroll-fade-in, qa-fixtures, shared/types.ts.
- Removed **28 unused npm dependencies** (openai, sendgrid, google-cloud/storage, passport, uppy ×7, express-session stack, framer-motion, …) → smaller installs, smaller attack surface.

## 🟢 ABOVE & BEYOND — added

- **Code-splitting**: admin components (≈128 KB) now lazy-load; public bundle 728 KB → 604 KB.
- **SEO**: page `<title>`, meta description, Open Graph/Twitter tags, theme colour (were completely missing).
- **Security headers** (nosniff, frame-options, referrer-policy, permissions-policy).
- **Rate limiting** on login, registrations, contact form (anti-spam/brute-force).
- **Upload hardening**: MIME type validated (not just extension); path-traversal guard on file serving.
- **`/api/health`** endpoint for uptime monitoring.
- **Canonical routes** `/athlete-registration` + `/event-registration` added as aliases (Governance Doc v1.0 names — only `/register/*` existed).
- CHANGELOG.md updated per governance change-control rules.

## ⚪ FLAGGED — needs your decision (not changed)

1. **Built but never wired in** (unreachable from any page): `admin-seeding.tsx`, `bracket-templates.tsx`, `referee-sheet.tsx`, `tournament-pack-shell.tsx` — the drawsheet/tournament-pack engine UI. Kept in repo; say the word and I'll wire them into the admin flow.
2. **PII already in git history**: sample files under `uploads/` are committed. Now gitignored, but purge history (`git filter-repo`) if any were real documents.
3. **Set `ADMIN_PASSWORD` secret in Replit** and rotate away from `NKF2025!` — the old value is public in git history and this repo is currently public. Also flip the repo back to **private**.
4. **Section background images stored as base64 in the DB** (10 MB JSON bodies) — works, but object storage would be better long-term.
5. **`events.date` is free-text** ("March 15, 2025") — fragile age/cutoff parsing. Migrating to a real date column is recommended (schema change → needs your approval per governance).
6. **No email system**: SendGrid was installed but unused (now removed). Registration confirmations/notifications are a high-value next feature.
7. **No automated tests** — a small API test suite would protect the tournament fee/eligibility logic.

## Release checklist (governance) — status

- Admin toggle: ✅ same UX, now server-verified
- Event CRUD: ✅ same UX, now actually secured
- Quick registration: ✅ unchanged flow
- Click-to-lock / hover sections: ✅ untouched
- Year/Month navigation: ✅ untouched
- Routes: ✅ old routes kept, canonical aliases added
- DB schema: ✅ zero changes

**Deploy notes:** run `npm install` (removes pruned deps), set `ADMIN_PASSWORD` secret, `npm run build`, deploy. No DB migration needed.
