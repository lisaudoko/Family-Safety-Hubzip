# Database Summary

PostgreSQL (Replit) + Drizzle ORM. Schema: `lib/db/src/schema/index.ts`. 34 tables.

## Tables

| Table | Purpose | Key relationships |
| --- | --- | --- |
| `profiles` | Users (parents & child logins). `role` ('parent' default), `subscription_tier` ('free'), `has_completed_onboarding`, `email_verified` | — |
| `sessions` | Auth. `token` PK, `expires_at` (90d, 60min for support sessions), nullable `support_session_id` | → profiles (cascade), → support_sessions |
| `password_reset_codes` | Hashed reset codes with expiry/used_at | → profiles |
| `email_verification_codes` | Hashed verification codes | → profiles |
| `families` | Family group. `family_code` unique (child login) | `parent_id` → profiles |
| `children` | Child profiles. `age_band` (default '10-13') | → families |
| `devices` | Registered devices. `platform`, `capabilities` jsonb[], `permission_status` jsonb, `status` | `owner_id` → profiles, → families |
| `device_events` | Activity logs. `event_type`, `payload` jsonb, `occurred_at` | → devices, profiles, families |
| `device_restrictions` | Parent-set restrictions per device (2026-07-10, Priority 5 groundwork): `screen_time_limit_minutes`, `bedtime_start`/`end`, `block_new_app_installs`/`block_safari`/`block_explicit_content`, `require_parent_approval`. `device_id` unique | → devices, families |
| `device_app_rules` | Per-app rule rows scoped to a `device_restrictions` row: `blocked`, `bedtime_locked`, `daily_limit_minutes`, plus `restricted_start`/`restricted_end` (HH:MM inaccessible window, added 2026-07-11). Wired 2026-07-11 via `GET/POST /api/devices/:deviceId/app-rules`, `PATCH/DELETE .../:ruleId` (`services/deviceAppRules.ts`) + mobile "General Apps" UI. Unique on `(restriction_id, app_bundle_id)`. Storage only — no on-device enforcement | → device_restrictions |
| `blocked_app_events` | Log of blocked app-launch attempts (`app_name`, `blocked_reason`). Schema exists but **unused** — no ingestion path yet | → devices, families |
| `user_progress` | `user_id` PK. `completed_lessons` text[], `course_progress` jsonb, `weekly_tip_index` | → profiles |
| `family_agreements` | `family_id` unique. `rules` jsonb[], `custom_rules` text[] | → families |
| `badges` | Achievement defs: title, icon_name, color, condition | — |
| `weekly_tips` | Tips with category + sort_order | — |
| `courses` | `category`, `level`, `is_premium`, `is_published` | — |
| `lessons` | Content: `learning_objectives`/`interactive_activity`/`scenarios` jsonb | → courses, badge_id → badges |
| `quizzes` | `lesson_id` unique | → lessons |
| `quiz_questions` | `options` jsonb[], `correct_index` | → quizzes |
| `subscriptions` | `family_id` unique, `stripe_customer_id`, `status` ('none'), `current_period_end` | → families |
| `coach_usage` | AI usage: unique (family_id, period), `message_count` | → families |
| `family_reports` | Monthly reports: `period`, `summary_json` | → families |
| `support_codes` | Hashed single-use codes a parent mints for admin support access, `expires_at` (~30min), `used_at`/`used_by` | → families, → profiles (created_by/used_by) |
| `support_sessions` | Redeemed support-code session: `admin_id`, `started_at`/`expires_at`/`ended_at` | → families, → profiles (admin_id), → support_codes |
| `audit_log` | Security/account event log: `actor_id` (nullable), `actor_role`, `family_id` (nullable), `action`, `target_type`/`target_id`, `metadata` jsonb, `is_support_session`. Indexes: (family_id, created_at), (actor_id, created_at) | → profiles (nullable), → families (nullable) |

## Conventions

- Text PKs (UUIDs generated in app code). `snake_case` columns, `camelCase` TS exports (`profilesTable`).
- `created_at`/`updated_at` timestamps with `defaultNow()` on most tables.
- jsonb columns typed with `.$type<T>()`.
- drizzle-zod `createInsertSchema`/`createSelectSchema` for nearly every table (insert schemas omit timestamps).

### Alerts, content and screen viewing (added Nov–Dec 2026)
- **parent_alerts** — `id` PK, `family_id` FK → families (cascade), `title`, `body`, `url` nullable, `created_at`; index `(family_id, created_at)`. In-app inbox for parent alerts (also sent as push). Deleted after 12 months by the retention job. `profiles.alerts_read_at` marks what a parent has read.
- **family_agreements.acknowledgements** — jsonb `[{ childId, name, signedAt }]`: children who agreed to the current rules; cleared when a parent changes the rules.
- **screen_share_requests** — live screen-view requests (parent → child, consent each time, 2-minute request expiry, 15-minute session). See `docs/SCREEN_MIRRORING_PLAN.md`.
- **challenges** — `id` PK, `title`, `description`, `duration`, `icon_name`, `color`, `category`, `is_premium`, `steps` jsonb string[], `tips` jsonb string[], `success_criteria`, `sort_order`, `is_published`.
- **assessments** / **assessment_questions** — self-assessments and their questions (`options` jsonb `[{ label, score }]`, `category`, `sort_order`); questions FK → assessments (cascade).
- **agreement_rules** — suggested family-agreement rules: `category`, `rule`, `age_bands` jsonb, `sort_order`.
- Content tables are seeded on server start when empty (`api-server/src/lib/content-seed.ts`); after that the database is the source of truth.

## Migrations

- Dev push: `cd lib/db && DATABASE_URL=$DATABASE_URL npx drizzle-kit push` (avoid the pnpm-filter push script — install check can fail).
- Server also runs idempotent startup migrations (`artifacts/api-server/src/lib/startup-migrate.ts`).
- After adding schema exports: `pnpm run typecheck:libs` before api-server typecheck.
