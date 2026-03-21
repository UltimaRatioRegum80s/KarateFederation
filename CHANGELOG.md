# NKF Website – Change Log

**Purpose:** Lightweight anti-drift audit trail for governance-relevant changes.  
**Scope:** Log changes affecting UI, UX, routes, behavior, schema, or governance-relevant logic.  
**Format:** Each entry should be concise (1–3 lines max).

---

## Log

| Date | Change | Reason | Verified |
|------|--------|--------|----------|
| 2025-11-27 | **Baseline v1.0 (Governed) established** | Phase 1 complete – Project Alignment & Baseline Lock | Yes |
| 2025-11-27 | Added Governance Document v1.0 to `replit.md` | Enforce Non-Negotiables, Change Control, and Release Checklist in project memory | Yes |
| 2025-11-27 | Created `CHANGELOG.md` | Phase 1 Point 2 – Establish lightweight change log for drift prevention | Yes |
| 2025-11-27 | Fixed event registration infinite loop bug | Category checkbox had duplicate event handlers causing re-render loop | Yes |
| 2025-11-27 | Changed registration form from `<form>` to `<div>` | Prevented HTML form submission bypass of React handlers | Yes |
| 2025-11-27 | Created `quick_event_registrations` database table | Enable event registration without requiring athlete account | Yes |
| 2026-01-14 | **Phase 2.1: Athlete Registration Admin Workflow** | Admin approval/rejection system for athlete registrations | Yes |
| 2026-01-14 | Added file upload support for athlete registration | Profile image, birth certificate, passport uploads with multer | Yes |
| 2026-01-14 | Created Admin Athlete Database page | Full athlete list with status filter, file indicators, approve/reject actions | Yes |
| 2026-01-14 | Added backend authentication for admin endpoints | `/api/admin/athletes/*` protected with X-Admin-Password header | Yes |
| 2026-01-14 | Updated athletes schema with review fields | Added status, adminNotes, profileImageUrl, birthCertificateUrl, passportUrl | Yes |
| 2026-01-14 | **Phase 2.2: Contact Form → Admin Inbox (No Email)** | Intent changed from email delivery to DB + admin inbox page | Yes |
| 2026-01-14 | Created `contact_submissions` table | Store contact form messages for admin review | Yes |
| 2026-01-14 | Created Admin Contact Inbox component | View messages newest-first, mark as read, reply via email client | Yes |
| 2026-01-14 | Protected admin contact endpoints | `/api/admin/contact-submissions` requires X-Admin-Password | Yes |
| 2026-01-14 | **Phase 2.3: Known Technical Debt Cleanup (Safe Zone)** | Fix type mismatches in featured-athletes-simple.tsx | Yes |
| 2026-01-14 | Fixed apiRequest signature mismatches | Changed from (url, options) to (method, url, data) format | Yes |
| 2026-01-14 | Fixed schema field name mismatches | Updated achievements→achievement, description→fullBio, imageUrl→profileImageUrl | Yes |
| 2026-01-14 | **Tournament Registration + Drawsheet Engine: Phase 1** | Style Admin Role Provisioning | Yes |
| 2026-01-14 | Created `style_admins` table | Store style admin credentials with access codes | Yes |
| 2026-01-14 | Defined 8 NKF affiliate organizations | Goju-Kai, OGKN, Karate-Zen, Ryushinkan, JSKA, IOGKF, Shitō-ryū, Tenshinkan | Yes |
| 2026-01-14 | Implemented access code provisioning | Format: STYLE-RANDOM (e.g., GOJU-A1B2C3) | Yes |
| 2026-01-14 | Created `/api/admin/style-admins` CRUD endpoints | Protected by admin password | Yes |
| 2026-01-14 | Created `/api/style-admin/login` endpoint | Style admin access code redemption | Yes |
| 2026-01-14 | Added AdminStyleAdmins component | Admin panel to manage style administrators | Yes |
| 2026-01-15 | **Tournament Registration + Drawsheet Engine: Phase 2** | Category Builder + Smart Registration | Yes |
| 2026-01-15 | Created `event_categories` table | Discipline, format, age/gender rules, max entries, seeding config | Yes |
| 2026-01-15 | Created `tournament_registrations` table | Type A registrations for events | Yes |
| 2026-01-15 | Created `nkf_athlete_id_sequence` table | Auto-increment NKF-000001 format athlete IDs | Yes |
| 2026-01-15 | Added per-event registration toggles | athleteRegistrationEnabled, styleAdminRegistrationEnabled fields | Yes |
| 2026-01-15 | Implemented category format defaults | Round robin ≤5 entries, repechage ≥8, two bronzes default | Yes |
| 2026-01-15 | Created `/api/events/:eventId/categories` endpoints | CRUD for event categories | Yes |
| 2026-01-15 | Created `/api/events/:eventId/registrations` endpoint | Get tournament registrations | Yes |
| 2026-01-15 | Created `/api/events/:eventId/register` endpoint | Register athlete with eligibility checks | Yes |
| 2026-01-15 | Created `/api/events/:eventId/eligible-categories` | Age computation on event date, filter eligible categories | Yes |
| 2026-01-15 | Created `/api/athletes/search` endpoint | Search athletes by name (for autofill) | Yes |
| 2026-01-15 | Created `/api/athletes/by-nkf-id/:nkfId` endpoint | Lookup athlete by NKF ID | Yes |
| 2026-01-15 | Added AdminCategoryBuilder component | UI to manage categories per event | Yes |
| 2026-01-15 | Added AthleteLookup component | Search/autofill existing athletes, manual entry fallback | Yes |
| 2026-01-15 | Added AdminSeeding component | Assign seed positions 1-N per category | Yes |
| 2026-01-15 | Implemented late fee and cutoff date logic | Check lateFeeStartDate, registrationCutoffDate on registration | Yes |
| 2026-03-21 | **Phase 2 Acceptance Testing — 3 bugs found and fixed** | Bugs surfaced during API-level acceptance test execution | Yes |
| 2026-03-21 | Fix: `isFormatLocked` not persisting on category create | Field was missing from destructuring and `categoryData` object in POST route | Yes |
| 2026-03-21 | Fix: NKF ID sequence drifted out of sync with seeded athletes | Sequence table had `last_issued_number=1` while athletes NKF-000001→000005 existed; caused unique constraint violation on insert | Yes |
| 2026-03-21 | Fix: Hardened `getNextNkfAthleteId()` to self-correct drift | Now reads MAX from `athletes` table and takes `max(sequence, maxExisting)+1` before issuing | Yes |
| 2026-03-21 | Fix: `registered_by` NOT NULL violated when field not supplied | Defaulted to `athleteName \|\| 'self'` in route so walk-in / admin registrations never crash | Yes |
| 2026-03-21 | **Phase 2 ACCEPTED** — all acceptance criteria met | (1) format lock persists for 16-entry category locked to round_robin ✅ (2) unknown athlete → pending record NKF-000006 in admin queue ✅ | Yes |

---

## Legend

- **Verified:** Checked against Non-Negotiables (Yes/No)
- Safe refactors that do not affect public behavior may be grouped
- Only governance-relevant changes are logged here
