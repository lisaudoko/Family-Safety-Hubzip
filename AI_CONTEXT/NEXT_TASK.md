# Next Task (Living Tracker)

_Update this file whenever priorities change or tasks complete._

_Roadmap provided by the product owner on 2026-07-08. Checkboxes reflect actual codebase state (verified); notes in italics flag where reality differs from the original roadmap text._

## Current Phase

**Phase 2 — Mobile-Side Device Sync Wiring + Parent Safety Platform Backend**

Goal: complete the foundation for the parent/child safety ecosystem while maintaining privacy, security, and cross-platform compatibility.

---

## Priority 1 — Complete Backend Device Sync Infrastructure (In Progress)

- [x] Device registration system — `POST /api/devices` exists (child + family association, status tracking)
- [x] Device ownership validation — _verified 2026-07-10: `loadDeviceForCaller` in `devices.ts` gates GET/PATCH/DELETE by `device.owner_id === req.userId` or (`req.role === 'parent' && device.family_id === req.familyId`); heartbeat/events endpoints require exact owner match. Was already implemented; checkbox was stale. Locked in with new cross-family tests (`cross-family.test.ts`)._
- [x] Device synchronization APIs — heartbeat/sync endpoints exist (`routes/devices.ts`); last-active + connection status tracked
- [x] Event ingestion — screen time / app activity / device activity events exist (`device_events`)
- [x] Educational activity events — _resolved 2026-07-10 (product owner decision: ingest via device-event pipeline). Found this was already substantially wired (`FamilyContext.tsx` already called `submitActivityEvent` on every lesson/quiz/challenge/assessment completion) but overloaded the generic `activity` event type. Split into a dedicated `education_activity` event type mapped to the previously-unused `lesson_participation` capability, so learning activity is now distinguishable from general app usage in `/api/analytics/education` and the dashboard's `education` breakdown. `user_progress` remains the detailed source of truth for progress state; `device_events` now also carries a lightweight completion signal for the unified activity timeline._
- [ ] Event processing architecture — validation + storage exist; analytics generated on read (`routes/analytics.ts`); security/account audit records now exist (`audit_log` table, see Priority 6) — device-event-specific auditing beyond that is still just `device_events` telemetry, not a formal audit trail

## Priority 2 — Device Capability System (Done)

- [x] Create platform-neutral device capability model — _verified 2026-07-10: `lib/capabilities.ts` already defines a cross-platform `CAPABILITIES` list (screen_time_reporting, activity_summary, device_sync, notifications, family_participation, lesson_participation, website_filtering_status) with no OS-specific entries, enforced at registration/update/event-ingestion time in `devices.ts`. Was already implemented; checkbox was stale._

## Priority 3 — Parent Dashboard Backend (Partially Implemented)

- [x] Family overview dashboard (`routes/dashboard.ts`)
- [x] Child activity summaries, device status, usage analytics (`routes/analytics.ts`)
- [x] Educational progress surfaced in dashboard — _done 2026-11-30: "Learning Progress" section on the child page (lessons, quizzes, badges, readiness score, per-course %) via `useChildProgress`_
- [x] Policy status — _the effective-policy engine exists (2026-08-08) and the child page shows "What Currently Applies"_
- [x] Enforcement audit — _completed 2026-07-10: reviewed `devices.ts`, `dashboard.ts`, `analytics.ts`, `family.ts`, `coach.ts`, `billing.ts`, `curriculum.ts`, `notifications.ts` for family-data isolation. All endpoints correctly scope by `req.familyId`/`req.userId`; `requireParent` correctly gates parent-only routes. No new gaps found (the previously-known family.ts IDOR gaps were already fixed same-day, see Priority 4/6). Added regression tests: cross-family device PATCH/DELETE 404, cross-family analytics isolation, child-role 403 on dashboard/analytics — see `cross-family.test.ts`._

## Priority 4 — Child Account System (Done)

- [x] Parent creates child profile; child cannot self-register
- [x] Child joins family; child authentication via family code + PIN
- [x] Child permissions (limited to own devices/progress)

### Child Family Experience — DONE (2026-07-10)

- [x] Family tab role-aware rendering
  - Parent accounts continue to see the parent Family management interface.
  - Child accounts must never see the parent management interface.
  - _(Screen was already role-branched in `family.tsx`; the "Add Child" form JSX had been left as a placeholder comment and was filled in as part of this task — unrelated pre-existing gap found during typecheck.)_

- [x] Child Family view
  - Display parent(s)/guardian(s) — `GET /api/family` `parents` field (pre-existing).
  - Display siblings (other child accounts in the same family) — new `siblings` field.
  - Exclude the currently logged-in child from the sibling list — done server-side in `GET /api/family`.
  - Display appropriate empty states if there are no siblings — "No siblings found." (pre-existing JSX, now reachable).

- [x] Backend support
  - Audited `family.ts`; reused `GET /api/family`, `GET/PUT /api/family/agreement`, extended in place — no new tables/endpoints.

- [x] Authorization review
  - Child accounts only ever see their own family (`req.familyId`-scoped).
  - `GET /api/family/agreement` now resolves via `req.familyId` (previously `parent_id`-only, so children got `agreement: null`); `PUT` now requires `requireParent` + familyId match.
  - Verified family ownership validation — see Priority 6 below.

- [ ] Child onboarding flow — review/polish end-to-end (not part of this pass)
- [x] Parent-child relationship validation — IDOR fixes landed (`POST/PATCH/DELETE /family/children*`, `PUT /family/agreement` now verify `req.familyId`); moved off Priority 6 backlog.

## Priority 5 — Policy Engine & Cross-Platform Device Enforcement (In Progress)

_The family agreement remains a social contract. Device restrictions are stored but not yet enforced._

### Policy Definition (In Progress)

- [x] Device policies (schema + storage)
- [x] Family policies — _completed 2026-07-10: `family_policies` table (one row per family) + `GET|PATCH /api/family/policy` (parent-only), mirroring `device_restrictions` field set (screen_time_limit_minutes, bedtime_start/end, block_new_app_installs, block_safari, block_explicit_content, require_parent_approval). Storage only, no enforcement. See `services/familyPolicy.ts`, `routes/family.ts`, `docs/POLICY_ENGINE.md`._
- [x] Child policies — _completed 2026-07-10: `child_policies` table (one row per child, family_id denormalized for ownership checks) + `GET|PATCH /api/family/children/:childId/policy` (parent-only, 404 on cross-family child access). Same field set/pattern as family policies. See `services/childPolicy.ts`. Precedence (family < child < device) documented in `docs/POLICY_ENGINE.md` but not coded — no rule evaluation exists._
- [x] Per-app time-window policy definition ("General Apps") — _completed 2026-07-11: `device_app_rules` table wired via `GET/POST /api/devices/:deviceId/app-rules`, `PATCH|DELETE /api/devices/:deviceId/app-rules/:ruleId` (`services/deviceAppRules.ts`), plus a mobile UI section on each device card (`app/child/[id].tsx`, `hooks/useDeviceAppRules.ts`). Added `restricted_start`/`restricted_end` HH:MM columns to the existing table. Storage/definition only — see Device Enforcement below, still not started. Also fixed a mobile UI gap in the same pass: child default-restrictions screen-time-limit/bedtime were previously only togglable between one fixed preset, not actually parent-customizable — now real editable inputs._
- [x] Rule evaluation engine — _completed 2026-08-08: `GET /api/family/children/:childId/effective-policy` (`services/effectivePolicy.ts`) resolves family → child → (optional, via `?deviceId=`) device precedence for nullable fields, and OR-combines boolean flags across whichever layers have a row (see `docs/POLICY_ENGINE.md` for why booleans use OR instead of most-specific-wins). This is resolution only — nothing on-device reads or applies the resolved answer. Mobile: a "What Currently Applies" summary card on `app/child/[id].tsx`, explicitly labeled "not yet enforced on this device."_
- [x] Policy conflict resolution — _same 2026-08-08 change; "conflict resolution" in practice meant precedence ordering, which the engine above implements._

### Device Enforcement (Not Started — requires the native phase below)

_Product-owner decision 2026-08-08: build all the non-native groundwork first (effective-policy engine above, family-wide policy mobile UI, clearer online/last-active device status), and treat everything below as a deferred, explicitly separate phase gated on pursuing Apple's Family Controls entitlement. This app is pure Expo-managed today (no `eas.json`, no dev-client plugin, no native modules) — that has to change before any of the below is possible on iOS._

- [x] **Native phase prerequisite** (entitlement approved 2026-10-28 for main app; extensions + EAS dev build still to do): request Apple's `com.apple.developer.family-controls` entitlement (weeks-long approval, not guaranteed) and migrate off Expo Go to a custom dev client / EAS builds.
- [ ] Cross-platform enforcement agent (iOS & Android)
- [ ] App install blocking — iOS: via Screen Time API (`ManagedSettings`) once the entitlement above is granted
- [ ] App usage schedules & time limits — _definition/storage exists (`device_app_rules`, see Policy Definition above), and the resolved answer now exists too (`getEffectivePolicy`); actual on-device enforcement still requires the native phase, no agent exists_
- [x] Device lock schedules (bedtime) — _iOS: built 2026-10-28 (`lib/screenControl.ts`, DeviceActivity schedule + block-all), not yet device-tested; no Android equivalent_
- [ ] Real per-app usage ("most time spent on apps") — _confirmed 2026-08-08: not real today. `screen_time` device events only measure Digital Village's own foreground time (`lib/deviceSync.ts`'s own comment says so); the `"activity"` event type has zero producers anywhere in the mobile app. Product-owner decision: eventual implementation should use Apple's `DeviceActivityReport` extension (on-device rendering only, per Apple's privacy model — not freely exportable to our backend), part of the native phase._
- [x] Website & content filtering — _iOS: built 2026-10-28 (block search engines / Apple adult-content filter), not yet device-tested; Android: none_
- [ ] Remote device controls
- [x] Parent alerts & activity monitoring — _done 2026-11-26: push alerts (Screen Time off, device inactive, milestones, weekly summary); live screen viewing with child consent_
- [ ] Tamper detection & prevention — _partial: parents are alerted when Screen Time permission is turned off on a child iPhone (2026-11-26); nothing prevents it_
- [ ] Location tracking — _explicitly deferred 2026-08-08 (product-owner decision): architecturally separate from Screen Time work (CoreLocation background permission, its own heavy App Store privacy review); not scoped further yet._

## Priority 6 — Security Implementation Review (Required Before Production) — DONE (2026-07-10)

_Note: auth is opaque UUID session tokens, not JWT. An `admin` role now exists, reserved for consent-gated support access (see below)._

- [x] Session auth hardening — enforce `expires_at` in `requireAuth` — _fixed 2026-07-10: `requireAuth` now rejects (401) and best-effort deletes sessions past their `expires_at`; regression tests in `test/auth.test.ts`._
- [x] RBAC verification — _completed 2026-07-10: fresh audit found one real gap, `DELETE /api/devices/:deviceId` was `requireAuth`-only (a child session could de-register any family device); fixed to `requireParent`. Admin-role decision: added a manually-seeded `admin` role used only for time-boxed, parent-consented support sessions, not a standing admin surface. A parent mints a single-use code (`POST /api/family/support-code`); an admin redeems it (`POST /api/admin/support-sessions`) to get a temporary session scoped to that one family, with the same read/write access a parent has. `requireAuth` resolves a support session's token to `req.role = 'parent'` + the target family's `req.familyId`, while `req.actorRole`/`req.userId` always reflect the real admin identity for audit attribution. See `docs/ACCOUNT_MODEL.md` and `docs/SECURITY.md`._
- [x] Fix known gaps: `PUT /family/agreement` IDOR, child CRUD ownership checks — fixed 2026-07-10 alongside Child Family Experience
- [x] Audit logging — _implemented 2026-07-10: new `audit_log` table + `logAuditEvent()` helper (`src/lib/audit.ts`), called explicitly at auth (register/login/login-failed/child-login/child-login-failed/logout/password-reset), family (family-created/child-added/child-updated/child-removed/agreement-updated), and billing (checkout-session/portal-session) call sites, plus support-session lifecycle events. A `logSupportSessionWrite` middleware (mounted globally in `app.ts`) auto-logs every mutating request made during an active support session. Family-scoped, paginated read via `GET /api/audit-log` (`requireParent`)._
- [x] Rate limiting (global limiter in `app.ts`)
- [x] Input validation (Zod) and SQL injection protection (drizzle parameterization) — keep verifying on new endpoints
- [x] CSRF — N/A for Bearer-token API today; re-evaluate if cookies are introduced
- [x] Repeat security review after each major subsystem (`security-review` skill) — applied during this pass; re-invoke for future subsystems

## Priority 7 — Education System Expansion

- [ ] Review existing modules (9 courses / 64 lessons seed snapshot; DB is the served source)
- [ ] Identify + create missing lessons (dual-source decision resolved: DB only, 2026-12-09)
- [ ] Verify lesson progression
- [x] Kid-specific content per age band (2026-12-28): 9 courses / 27 lessons / 9 challenges / 3 assessments, served only to child accounts of that band. **Needs approval/decisions:** (1) a child-safety or education reviewer should read the 14-17 courses (consent, grooming, sextortion) and the 6-9 wording before release; (2) kid badges and a parent-side preview of what their child is learning are not built; (3) the 6-9 band could use audio read-aloud and illustrations; (4) should children also see the parent "Family Connection" course (currently hidden from them)?
- [x] Track child learning progress (`user_progress`)
- [x] Connect education progress to parent dashboard — _completed 2026-07-11: `GET /api/dashboard/children/:childId` and `/api/analytics/education` already surfaced education *activity* (completion events/counts) as of 2026-07-10; new `GET /api/dashboard/children/:childId/progress` now also surfaces detailed progress state (course completion %, earned badges, assessment score) from `user_progress`, family-scoped/404-on-cross-family like the sibling dashboard route. Mobile: `apiGetChildProgress()` + `useChildProgress` hook added, but not yet wired into a screen — see `AI_CHANGELOG.md` for the open UI-wiring follow-up._

## Priority 8 — AI Documentation System ✅ COMPLETE (2026-07-08)

- [x] CLAUDE.md, AGENTS.md, AI_CONTEXT/ (14 files incl. all required), docs/ (12 files), Claude skills (8 in `.claude/skills/`)

## Priority 9 — Testing and Quality Assurance (Before Production)

- Environment: [ ] Node / pnpm / DB connection / build process verification
- Application: [x] parent registration/login, family + child creation, child login, permissions, dashboard, device sync, analytics — _Vitest coverage exists (devices, analytics, dashboard, notifications, cross-family, family, auth session-expiry, device-restrictions, family-policy, child-policy); register/login/forgot-password/reset-password/child-login flows now covered directly (`test/auth-flows.test.ts`, added 2026-07-10, extended 2026-07-11 with an email-verification/resend round-trip test, 8 tests total)._
- Security: [x] family data isolation tests exist (`cross-family.test.ts`, extended 2026-07-10 with device PATCH/DELETE, analytics, and child-role-403 cases) — [x] session expiry enforcement tests (`auth.test.ts`, added 2026-07-10) — [x] extended further to remaining unaudited endpoints — _added 2026-07-10 (`test/cross-family-coach-billing.test.ts`, 7 tests): coach (`/coach/chat`) — `coach_usage` quota rows are isolated per family (exhausting family A's monthly quota via seeded row never blocks or leaks into family B's); billing (`checkout-session`/`portal-session`) — both derive family solely from `req.familyId` (no client-controlled family param, so no direct IDOR surface), verified `portal-session` 404s rather than resolving to another family's seeded `subscriptionsTable`/Stripe-customer row, plus `requireParent` 403 for child sessions; notifications (`weekly-digest/send`) — digest device/child/duration data verified scoped to the caller's own family only; curriculum — confirmed **no family-scoped data exists** (no `family_id` column on any curriculum table; content is global, only the caller's own premium-lock flag varies), so a real isolation test doesn't apply — replaced with an explicit "content is identical across families" assertion + comment explaining why, rather than a fabricated isolation check. Full suite green (13 files / 81 tests); `pnpm run typecheck` clean for `api-server` (pre-existing unrelated failure in `artifacts/mockup-sandbox`, not touched by this change); `pnpm run lint` root command is broken repo-wide by an ESLint/eslint-plugin-react version mismatch unrelated to this change — verified the new test file directly with a scoped `eslint` run instead (0 errors, formatting warnings auto-fixed)._

## Priority 10 — Production Readiness (Before Launch)

- [ ] Complete error handling + logging review
- [x] Review database indexes and API performance — _done 2026-11-30: added `profiles(family_id)`, `device_events(family_id, occurred_at)`, `device_events(event_type, occurred_at)`, `audit_log(created_at)`_
- [ ] Security review sign-off (Priority 6)
- [ ] Complete documentation + deployment checklist (`release-readiness` skill)

---

## Launch checklist (2026-11-26)

The product owner's full store-launch checklist is triaged in `docs/LAUNCH_CHECKLIST.md` (source of truth for launch status). Decided 2026-11-26: Play audience = parents + children 6–17 (Families Policy; app-side changes done), retention = tiered (job built). AI Coach = parents only (done). Push notifications built (needs `eas init`, APNs/FCM credentials, and an hourly scheduler on autoscale).

## Live screen mirroring (requested 2026-11-26; code written, awaiting first device test)

Product owner chose full in-app, consent-based live screen mirroring (parent requests, child accepts each time, live only, never recorded). Architecture review + plan: `docs/SCREEN_MIRRORING_PLAN.md` (~4-6 weeks; new `screen_share_requests` table, LiveKit-style SFU, iOS broadcast extension, Android MediaProjection). Decided: LiveKit Cloud, launch delayed until shipped, limits 2 min / 15 min / 5 per hour. Phases 1–3 code written 2026-11-26 (server, app + Android, iOS extension; policies updated). Next: LiveKit keys, ScreenBroadcast App ID, dev builds on real devices; decide iOS background keep-alive after first iPhone test. **Conflicts with current privacy policy, in-app privacy text, data inventory and the FaceTime/Meet tip, which all say we never see the child's screen; those must be rewritten before it ships.**

## Release Blockers (audit 2026-11-05) — must resolve before App Store / production

_Done 2026-11-05 (see AI_CHANGELOG): auth brute-force limiters, trust proxy, security headers, production CORS allowlist, no codes/keys in logs._

- [x] **Account deletion** — implemented 2026-11-05 (`DELETE /api/auth/account` + Profile UI); tests unrun, add App Store subscription-cancel copy
- [ ] **Privacy policy + terms** linked in-app and in store listing; COPPA / parental-consent flow; App Store privacy labels (needs product-owner/legal)
- [ ] Apple setup — _2026-12-26: `appleTeamId` set, Family Controls (Distribution) enabled, provisioning profiles regenerated, and an EAS `production` iOS build succeeded (all four extension targets compiled and signed, including `ScreenBroadcast`). Remaining: install via TestFlight and device-test Screen Time controls and live screen viewing._
- [ ] Billing on iOS — _code done 2026-11-05 (server verifies RevenueCat, webhook, Manage Subscription -> App Store); remaining is dashboard setup: RevenueCat products/entitlement `premium`/webhook URL, server secrets, sandbox test purchase + restore_
- [ ] Production config — _scheme now `digitalvillage` and `eas.json` wired to EAS environments (2026-11-05)_; `expo-router` origin set to the production domain 2026-12-28; remaining: create `EXPO_PUBLIC_DOMAIN` + RevenueCat keys in each EAS environment, SMTP creds, `CORS_ORIGINS`, `STRIPE_WEBHOOK_SECRET`
- [x] Sessions — SecureStore on mobile + SHA-256 hashed tokens at rest + child PIN change revokes sessions (2026-11-05); password reset already revokes all sessions
- [ ] Decide email-verification gating (billing/coach)
- [x] Stripe webhook idempotency — done 2026-11-05 (event-id table); out-of-order events handled via `last_stripe_event_at` (2026-11-05)
- [x] `expo-location` removed (2026-11-05)
- [x] Startup migrations locking — _done 2026-11-30: transaction-scoped `pg_advisory_xact_lock` so concurrent boots run them one at a time (still no version table; statements are idempotent)_
- [x] Root lint fixed + Linux CI — _done 2026-11-30: React version pinned and `@/` resolver in `eslint.config.mjs`; 0 errors repo-wide; `.github/workflows/ci.yml` runs typecheck, lint and api-server tests against Postgres on every push_
- [ ] Error monitoring (Sentry; needs a DSN) and deployment run/build commands in `.replit` _(DB index review done 2026-11-30)_
- [ ] `Notes.md` bugs — keyboard fix applied (auth screens) and policy-table migration fix shipped earlier; **verify all three on a device**, then delete Notes.md
- [ ] Decide on untracked `.config/`; (mobile console.error calls reviewed 2026-11-05: benign, kept)

## Open bugs/gaps from the 2026-12-09 walkthrough (need a decision or device)

- [x] Switch to child — done 2026-12-09 (Profile → Switch to Child; return requires the parent's password). Needs device test.
- [x] `returnToParent` now revokes the child's session — done 2026-12-09.
- [x] Offline login fallback now checks the password against the one set at sign-up (secure storage) — done 2026-12-09.
- [x] `router.back()` during render replaced by the `GoBack` component (leaves in an effect; goes Home if there's no history) in lesson, quiz, challenge, course and child screens — done 2026-12-09.
- [x] `isPremium` now derived from the family (`safeUser` ORs the profile tier with `isFamilyPremium`) — done 2026-12-09; test `premium-derivation.test.ts`.
- [x] Public `/auth/family-by-code` now returns first names only (last initial added only for duplicate first names) — done 2026-12-09. Rate limit added 2026-12-09 (10 failed lookups / 15 min / IP). Family codes are 6 chars from a 32-char set (~1 billion).

## Pending Decisions

- ~~Retire `artifacts/mobile/data/seed.ts`~~ — **done 2026-12-09** (see changelog). Needs a device test: fresh install online (content loads), then airplane mode (cached content works), and a brand-new offline account (shows "connect to load").

- ~~Curriculum single-source~~ — resolved 2026-07-10 (product owner): serve exclusively from DB; retire `artifacts/mobile/data/seed.ts`. Not yet implemented — see backlog below.
- ~~Admin role~~ — resolved 2026-07-10: `admin` role added, scoped to consent-gated, time-boxed support sessions only (see Priority 6). No standing admin UI/surface exists or is planned; redemption is API-only.
- ~~replit.md~~ — resolved 2026-07-10 (product owner): update it to match current reality rather than retiring it. Not yet implemented — see backlog below.
- ~~Priority 5 policy engine scope~~ — resolved 2026-07-10 (product owner): proceed with family/child-level policy schema + storage (same pattern as the `device_restrictions` groundwork), understanding nothing enforces these server-side or on-device yet. Implemented 2026-07-10 — see Priority 5 Policy Definition.

## Backlog / Known Follow-ups

- ~~Coach chat broken ("The coach couldn't respond")~~ — fixed 2026-07-10: root cause was mobile-only — `configureApi()` (`artifacts/mobile/lib/api.ts`), required to set the shared `@workspace/api-client-react` client's base URL and auth-token getter, was never called from `app/_layout.tsx`, and never wired `setAuthTokenGetter` even in its own body. Server-side `/api/coach/chat` was confirmed healthy via direct curl the whole time. See `AI_CHANGELOG.md`.
- ~~Per-child devices/monitoring on Family tab~~ — implemented 2026-07-10: each child's detail screen (`app/child/[id].tsx`) now has its own "Default Restrictions" (bound to the `child_policies` endpoints) and "Devices" section (rename in place, expand to per-device restrictions), closing the mobile-UI gap flagged in the prior Family & Child Policies changelog entry. Removed the device-picker/restrictions UI from `app/(tabs)/profile.tsx`.
- ~~Family-wide policy mobile UI~~ — implemented 2026-08-08: new `app/family-policy.tsx` ("Family Defaults", entry point from the parent Family tab), backed by new `hooks/useFamilyPolicy.ts` and `apiGetFamilyPolicy`/`apiUpdateFamilyPolicy` in `lib/apiClient.ts` (the mobile API client wrapper didn't exist before this either, even though the backend route did). Closes the gap flagged in the prior entry.
- ~~API Server workflow fails in dev: `STRIPE_SECRET_KEY` not set → `src/lib/stripe.ts` throws at import time~~ — _verified 2026-07-10: this was already stale. `src/lib/stripe.ts` exports `stripe: Stripe | null` (null when `STRIPE_SECRET_KEY` is unset) and `billing.ts` guards every usage with `if (!stripe) res.status(503)...`; nothing throws at import. Proven by the full test suite, which imports `app.js` (and transitively `stripe.ts`) in every test file and boots fine with no `STRIPE_SECRET_KEY` set in the test environment. No code change needed — checkbox corrected._
- ~~Implement or remove the email verification flow~~ — resolved 2026-07-10 (product owner): implement it. **Implemented 2026-07-11**: `POST /api/auth/verify-email`, `POST /api/auth/resend-verification` (rate-limited 5/hr) added to `routes/auth.ts`; registration issues a hashed 6-digit code via `email_verification_codes` (same pattern as password-reset codes) and sends it via `sendEmailVerificationEmail` (`src/lib/email.ts`). Minimal mobile UI on the parent Profile tab. Verification is **not** enforced anywhere (informational only) — open question carried forward: should any endpoints gate on `email_verified` (e.g. billing, coach)? No decision made; default is no gating.
- Open CORS — restrict before production.
