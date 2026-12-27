# Project Status Dashboard

_Last updated: 2026-12-22_

## Completed ✅

| Area | Status |
| --- | --- |
| Auth (parent, child PIN, reset, verification, offline accounts) | Done |
| Education (9 courses, 64 lessons, 13 quizzes, 22 badges, tips) | Done |
| Assessment (10 questions, category scoring) | Done |
| Challenges (8, step tracking) | Done |
| Family + agreement builder | Done |
| Device tracking + analytics + parent dashboard | Done |
| AI coach (10-msg free limit) | Done |
| Stripe billing + premium gating | Done |
| Weekly digest email | Done |
| Accessibility (themes, contrast, motion) | Done |
| AI documentation system | Done (2026-07-08) |

## Current Work 🔄

- Nothing actively in flight; see `AI_CONTEXT/NEXT_TASK.md`.

## Remaining Work 📋

- ~~Reconcile dual curriculum sources~~ — done 2026-12-09 (DB only).
- ~~Update `replit.md`~~ — done 2026-12-22.
- ~~Expand test coverage~~ — auth, family and billing now have Vitest suites in `artifacts/api-server/test/`.
- ~~Session expiry / `PUT /family/agreement` / child CRUD access control~~ — fixed 2026-07-10.
- ~~Email verification~~ — implemented 2026-07-11.
- ~~API server crash without `STRIPE_SECRET_KEY`~~ — `stripe` is null when unset; billing returns 503.
- App Store release prep — open; see "Release Blockers" in `AI_CONTEXT/NEXT_TASK.md` (real `appleTeamId`, EAS dev build and device test of the iOS extensions including `ScreenBroadcast`, privacy policy / COPPA, RevenueCat setup, production config, error monitoring).

_List verified against the code 2026-12-22._

## Risks ⚠️

- **iOS extensions not yet device-tested** — compiled and signed in an EAS production build (2026-12-26), but Screen Time controls and `ScreenBroadcast` live viewing have not been run on a real iPhone.
- **Open CORS** and low-entropy child PINs (rate-limit-only protection) — acceptable for now, revisit before scale.
