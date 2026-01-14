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

---

## Legend

- **Verified:** Checked against Non-Negotiables (Yes/No)
- Safe refactors that do not affect public behavior may be grouped
- Only governance-relevant changes are logged here
