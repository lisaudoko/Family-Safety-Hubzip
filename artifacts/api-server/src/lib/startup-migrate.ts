import { pool } from "@workspace/db";
import { logger } from "./logger.js";

/**
 * Runs idempotent ALTER TABLE statements to bring the live database
 * in sync with the current Drizzle schema without requiring drizzle-kit.
 * Safe to run on every startup — all statements are IF NOT EXISTS / IF EXISTS guarded.
 */
export async function runStartupMigrations(): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Several instances can boot at once (autoscale). This transaction-scoped
    // lock makes them run the migrations one at a time; it is released
    // automatically at COMMIT/ROLLBACK. The key is an arbitrary fixed number.
    await client.query("SELECT pg_advisory_xact_lock(724563001)");

    const statements = [
      // ── core tables ─────────────────────────────────────────────────────────
      // These six predate this file and used to exist only via `drizzle-kit push`,
      // so a brand-new database failed to boot the app. Creating them here (a no-op
      // on an existing database) lets any fresh database come up on its own. Columns
      // added later are handled by the ALTER statements below; the unique constraint
      // on families.family_code and sessions.support_session_id are added there too.
      `CREATE TABLE IF NOT EXISTS profiles (
         id TEXT PRIMARY KEY,
         email TEXT UNIQUE,
         full_name TEXT NOT NULL,
         password_hash TEXT NOT NULL,
         role TEXT NOT NULL DEFAULT 'parent',
         subscription_tier TEXT NOT NULL DEFAULT 'free',
         family_id TEXT,
         has_completed_onboarding BOOLEAN NOT NULL DEFAULT FALSE,
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS profiles_email_idx ON profiles(email)`,
      `CREATE INDEX IF NOT EXISTS profiles_family_id_idx ON profiles(family_id)`,

      `CREATE TABLE IF NOT EXISTS sessions (
         token TEXT PRIMARY KEY,
         user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
         expires_at TIMESTAMP NOT NULL,
         created_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id)`,

      `CREATE TABLE IF NOT EXISTS families (
         id TEXT PRIMARY KEY,
         name TEXT NOT NULL,
         parent_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
         created_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS families_parent_id_idx ON families(parent_id)`,

      `CREATE TABLE IF NOT EXISTS children (
         id TEXT PRIMARY KEY,
         family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
         name TEXT NOT NULL,
         age_band TEXT NOT NULL DEFAULT '10-13',
         created_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS children_family_id_idx ON children(family_id)`,

      `CREATE TABLE IF NOT EXISTS family_agreements (
         id TEXT PRIMARY KEY,
         family_id TEXT NOT NULL UNIQUE REFERENCES families(id) ON DELETE CASCADE,
         rules JSONB NOT NULL DEFAULT '[]'::jsonb,
         custom_rules TEXT[] NOT NULL DEFAULT '{}',
         signed_at TEXT,
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,

      `CREATE TABLE IF NOT EXISTS user_progress (
         user_id TEXT PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
         completed_lessons TEXT[] NOT NULL DEFAULT '{}',
         completed_quizzes TEXT[] NOT NULL DEFAULT '{}',
         course_progress JSONB NOT NULL DEFAULT '{}'::jsonb,
         completed_challenges TEXT[] NOT NULL DEFAULT '{}',
         active_challenges TEXT[] NOT NULL DEFAULT '{}',
         earned_badges TEXT[] NOT NULL DEFAULT '{}',
         assessment_score INTEGER,
         assessment_completed_at TEXT,
         assessment_results JSONB NOT NULL DEFAULT '{}'::jsonb,
         challenge_steps JSONB NOT NULL DEFAULT '{}'::jsonb,
         weekly_tip_index INTEGER NOT NULL DEFAULT 0,
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,

      // ── profiles ────────────────────────────────────────────────────────────
      // Session tokens are stored as SHA-256 hex digests (64 chars). Legacy rows hold
      // the plaintext UUID (36 chars); hash them in place so existing logins survive.
      `DO $$ BEGIN
         IF to_regclass('public.sessions') IS NOT NULL THEN
           UPDATE sessions SET token = encode(sha256(convert_to(token, 'UTF8')), 'hex') WHERE length(token) = 36;
         END IF;
       END $$`,

      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email_verified BOOLEAN NOT NULL DEFAULT FALSE`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMP`,
      `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS alerts_read_at TIMESTAMP`,

      // ── families ────────────────────────────────────────────────────────────
      `ALTER TABLE families ADD COLUMN IF NOT EXISTS family_code TEXT`,
      // Populate family_code for existing rows that don't have one
      `UPDATE families SET family_code = 'FC-' || UPPER(SUBSTRING(id, 1, 8)) WHERE family_code IS NULL`,
      // Now make it NOT NULL + UNIQUE (idempotent — index creation is handled separately)
      `ALTER TABLE families ALTER COLUMN family_code SET NOT NULL`,
      `DO $$ BEGIN
         IF NOT EXISTS (
           SELECT 1 FROM pg_constraint WHERE conname = 'families_family_code_unique'
         ) THEN
           ALTER TABLE families ADD CONSTRAINT families_family_code_unique UNIQUE (family_code);
         END IF;
       END $$`,

      // ── password_reset_codes ─────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS password_reset_codes (
         id TEXT PRIMARY KEY,
         user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
         code_hash TEXT NOT NULL,
         expires_at TIMESTAMP NOT NULL,
         used_at TIMESTAMP,
         created_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS password_reset_codes_user_id_idx ON password_reset_codes(user_id)`,

      // ── email_verification_codes ─────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS email_verification_codes (
         id TEXT PRIMARY KEY,
         user_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
         code_hash TEXT NOT NULL,
         expires_at TIMESTAMP NOT NULL,
         used_at TIMESTAMP,
         created_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS email_verification_codes_user_id_idx ON email_verification_codes(user_id)`,

      // ── devices ──────────────────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS devices (
         id TEXT PRIMARY KEY,
         owner_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
         family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
         name TEXT NOT NULL,
         platform TEXT NOT NULL,
         os_version TEXT,
         app_version TEXT,
         capabilities JSONB NOT NULL DEFAULT '[]',
         permission_status JSONB NOT NULL DEFAULT '{}',
         status TEXT NOT NULL DEFAULT 'active',
         last_synced_at TIMESTAMP,
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS devices_owner_id_idx ON devices(owner_id)`,
      `CREATE INDEX IF NOT EXISTS devices_family_id_idx ON devices(family_id)`,

      // ── device_events ─────────────────────────────────────────────────────────
      `ALTER TABLE devices ADD COLUMN IF NOT EXISTS push_token TEXT`,
      `ALTER TABLE devices ADD COLUMN IF NOT EXISTS inactive_alert_sent_at TIMESTAMP`,
      `ALTER TABLE families ADD COLUMN IF NOT EXISTS last_weekly_push_at TIMESTAMP`,

      `CREATE TABLE IF NOT EXISTS device_events (
         id TEXT PRIMARY KEY,
         device_id TEXT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
         owner_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
         family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
         event_type TEXT NOT NULL,
         payload JSONB NOT NULL DEFAULT '{}',
         occurred_at TIMESTAMP NOT NULL,
         created_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS device_events_device_id_idx ON device_events(device_id)`,
      `CREATE INDEX IF NOT EXISTS device_events_owner_id_occurred_at_idx ON device_events(owner_id, occurred_at)`,
      `CREATE INDEX IF NOT EXISTS device_events_family_id_event_type_idx ON device_events(family_id, event_type)`,

      // ── device_restrictions ───────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS device_restrictions (
         id TEXT PRIMARY KEY,
         device_id TEXT NOT NULL UNIQUE REFERENCES devices(id) ON DELETE CASCADE,
         family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
         screen_time_limit_minutes INTEGER,
         bedtime_start TEXT,
         bedtime_end TEXT,
         block_new_app_installs BOOLEAN NOT NULL DEFAULT FALSE,
         block_safari BOOLEAN NOT NULL DEFAULT FALSE,
         block_explicit_content BOOLEAN NOT NULL DEFAULT FALSE,
         require_parent_approval BOOLEAN NOT NULL DEFAULT FALSE,
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS device_restrictions_family_idx ON device_restrictions(family_id)`,

      // ── family_policies / child_policies ──────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS family_policies (
         id TEXT PRIMARY KEY,
         family_id TEXT NOT NULL UNIQUE REFERENCES families(id) ON DELETE CASCADE,
         screen_time_limit_minutes INTEGER,
         bedtime_start TEXT,
         bedtime_end TEXT,
         block_new_app_installs BOOLEAN NOT NULL DEFAULT FALSE,
         block_safari BOOLEAN NOT NULL DEFAULT FALSE,
         block_explicit_content BOOLEAN NOT NULL DEFAULT FALSE,
         require_parent_approval BOOLEAN NOT NULL DEFAULT FALSE,
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE TABLE IF NOT EXISTS child_policies (
         id TEXT PRIMARY KEY,
         child_id TEXT NOT NULL UNIQUE REFERENCES children(id) ON DELETE CASCADE,
         family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
         screen_time_limit_minutes INTEGER,
         bedtime_start TEXT,
         bedtime_end TEXT,
         block_new_app_installs BOOLEAN NOT NULL DEFAULT FALSE,
         block_safari BOOLEAN NOT NULL DEFAULT FALSE,
         block_explicit_content BOOLEAN NOT NULL DEFAULT FALSE,
         require_parent_approval BOOLEAN NOT NULL DEFAULT FALSE,
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS child_policies_family_idx ON child_policies(family_id)`,

      // ── device_app_rules ──────────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS device_app_rules (
         id TEXT PRIMARY KEY,
         restriction_id TEXT NOT NULL REFERENCES device_restrictions(id) ON DELETE CASCADE,
         app_bundle_id TEXT NOT NULL,
         app_name TEXT NOT NULL,
         blocked BOOLEAN NOT NULL DEFAULT FALSE,
         bedtime_locked BOOLEAN NOT NULL DEFAULT FALSE,
         daily_limit_minutes INTEGER,
         restricted_start TEXT,
         restricted_end TEXT,
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS device_app_rules_restriction_idx ON device_app_rules(restriction_id)`,
      `ALTER TABLE device_app_rules ADD COLUMN IF NOT EXISTS restricted_start TEXT`,
      `ALTER TABLE device_app_rules ADD COLUMN IF NOT EXISTS restricted_end TEXT`,
      `ALTER TABLE device_app_rules ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP NOT NULL DEFAULT NOW()`,
      // Drizzle's schema push can create the backing unique index for this
      // constraint under a name Postgres treats as a distinct relation, so
      // ADD CONSTRAINT can fail with duplicate_table (42P07) rather than
      // duplicate_object (42710) depending on which path created it first —
      // catch both so this stays idempotent across dev (push) and prod
      // (startup migration) paths.
      `DO $$ BEGIN
         ALTER TABLE device_app_rules ADD CONSTRAINT device_app_rules_restriction_bundle_unique UNIQUE (restriction_id, app_bundle_id);
       EXCEPTION WHEN duplicate_object OR duplicate_table THEN NULL;
       END $$`,

      // ── blocked_app_events ─────────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS blocked_app_events (
         id TEXT PRIMARY KEY,
         device_id TEXT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
         family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
         app_name TEXT NOT NULL,
         blocked_reason TEXT NOT NULL,
         attempted_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS blocked_app_events_device_idx ON blocked_app_events(device_id)`,
      `CREATE INDEX IF NOT EXISTS blocked_app_events_family_idx ON blocked_app_events(family_id)`,

      // ── support_codes ─────────────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS support_codes (
         id TEXT PRIMARY KEY,
         family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
         created_by TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
         code_hash TEXT NOT NULL,
         expires_at TIMESTAMP NOT NULL,
         used_at TIMESTAMP,
         used_by TEXT REFERENCES profiles(id),
         created_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS support_codes_family_id_idx ON support_codes(family_id)`,

      // ── support_sessions ──────────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS support_sessions (
         id TEXT PRIMARY KEY,
         family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
         admin_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
         code_id TEXT NOT NULL REFERENCES support_codes(id) ON DELETE CASCADE,
         started_at TIMESTAMP NOT NULL DEFAULT NOW(),
         expires_at TIMESTAMP NOT NULL,
         ended_at TIMESTAMP
       )`,
      `CREATE INDEX IF NOT EXISTS support_sessions_family_id_idx ON support_sessions(family_id)`,
      `CREATE INDEX IF NOT EXISTS support_sessions_admin_id_idx ON support_sessions(admin_id)`,

      // ── sessions.support_session_id (added after support_sessions exists) ──────
      `ALTER TABLE sessions ADD COLUMN IF NOT EXISTS support_session_id TEXT REFERENCES support_sessions(id) ON DELETE CASCADE`,

      // ── audit_log ─────────────────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS audit_log (
         id TEXT PRIMARY KEY,
         actor_id TEXT REFERENCES profiles(id) ON DELETE CASCADE,
         actor_role TEXT NOT NULL,
         family_id TEXT REFERENCES families(id) ON DELETE CASCADE,
         action TEXT NOT NULL,
         target_type TEXT,
         target_id TEXT,
         metadata JSONB NOT NULL DEFAULT '{}',
         ip TEXT,
         is_support_session BOOLEAN NOT NULL DEFAULT FALSE,
         created_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS audit_log_family_id_created_at_idx ON audit_log(family_id, created_at)`,
      `CREATE INDEX IF NOT EXISTS audit_log_actor_id_created_at_idx ON audit_log(actor_id, created_at)`,

      // ── badges ────────────────────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS badges (
         id TEXT PRIMARY KEY,
         title TEXT NOT NULL,
         description TEXT NOT NULL,
         icon_name TEXT NOT NULL,
         color TEXT NOT NULL,
         condition TEXT NOT NULL,
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,

      // ── weekly_tips ───────────────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS weekly_tips (
         id TEXT PRIMARY KEY,
         title TEXT NOT NULL,
         content TEXT NOT NULL,
         category TEXT NOT NULL,
         icon_name TEXT NOT NULL,
         sort_order INTEGER NOT NULL DEFAULT 0,
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS weekly_tips_sort_order_idx ON weekly_tips(sort_order)`,

      // ── challenges / assessments / agreement_rules ────────────────────────────
      `CREATE TABLE IF NOT EXISTS challenges (
         id TEXT PRIMARY KEY,
         title TEXT NOT NULL,
         description TEXT NOT NULL,
         duration TEXT NOT NULL,
         icon_name TEXT NOT NULL,
         color TEXT NOT NULL,
         category TEXT NOT NULL,
         is_premium BOOLEAN NOT NULL DEFAULT FALSE,
         steps JSONB NOT NULL DEFAULT '[]'::jsonb,
         tips JSONB NOT NULL DEFAULT '[]'::jsonb,
         success_criteria TEXT,
         sort_order INTEGER NOT NULL DEFAULT 0,
         is_published BOOLEAN NOT NULL DEFAULT TRUE,
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS challenges_sort_order_idx ON challenges(sort_order)`,
      `CREATE TABLE IF NOT EXISTS assessments (
         id TEXT PRIMARY KEY,
         title TEXT NOT NULL,
         short_title TEXT NOT NULL,
         description TEXT NOT NULL,
         icon_name TEXT NOT NULL,
         color TEXT NOT NULL,
         duration TEXT NOT NULL,
         sort_order INTEGER NOT NULL DEFAULT 0,
         is_published BOOLEAN NOT NULL DEFAULT TRUE,
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS assessments_sort_order_idx ON assessments(sort_order)`,
      `CREATE TABLE IF NOT EXISTS assessment_questions (
         id TEXT PRIMARY KEY,
         assessment_id TEXT NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
         question TEXT NOT NULL,
         options JSONB NOT NULL DEFAULT '[]'::jsonb,
         category TEXT NOT NULL,
         sort_order INTEGER NOT NULL DEFAULT 0
       )`,
      `CREATE INDEX IF NOT EXISTS assessment_questions_assessment_idx ON assessment_questions(assessment_id, sort_order)`,
      `CREATE TABLE IF NOT EXISTS agreement_rules (
         id TEXT PRIMARY KEY,
         category TEXT NOT NULL,
         rule TEXT NOT NULL,
         age_bands JSONB NOT NULL DEFAULT '[]'::jsonb,
         sort_order INTEGER NOT NULL DEFAULT 0
       )`,
      `CREATE INDEX IF NOT EXISTS agreement_rules_sort_order_idx ON agreement_rules(sort_order)`,

      // ── courses ───────────────────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS courses (
         id TEXT PRIMARY KEY,
         title TEXT NOT NULL,
         category TEXT NOT NULL,
         description TEXT NOT NULL,
         duration TEXT NOT NULL,
         level TEXT NOT NULL DEFAULT 'beginner',
         icon_name TEXT NOT NULL,
         color TEXT NOT NULL,
         is_premium BOOLEAN NOT NULL DEFAULT FALSE,
         audience TEXT NOT NULL DEFAULT 'parent',
         sort_order INTEGER NOT NULL DEFAULT 0,
         is_published BOOLEAN NOT NULL DEFAULT TRUE,
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS courses_sort_order_idx ON courses(sort_order)`,
      // Kid-specific content: audience + age band on courses, challenges, assessments.
      `ALTER TABLE courses ADD COLUMN IF NOT EXISTS age_band TEXT`,
      `ALTER TABLE challenges ADD COLUMN IF NOT EXISTS audience TEXT NOT NULL DEFAULT 'parent'`,
      `ALTER TABLE challenges ADD COLUMN IF NOT EXISTS age_band TEXT`,
      `ALTER TABLE assessments ADD COLUMN IF NOT EXISTS audience TEXT NOT NULL DEFAULT 'parent'`,
      `ALTER TABLE assessments ADD COLUMN IF NOT EXISTS age_band TEXT`,

      // ── lessons ───────────────────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS lessons (
         id TEXT PRIMARY KEY,
         course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
         sort_order INTEGER NOT NULL DEFAULT 0,
         title TEXT NOT NULL,
         module TEXT,
         audience TEXT NOT NULL DEFAULT 'parent',
         age_range TEXT,
         difficulty TEXT NOT NULL DEFAULT 'beginner',
         learning_objectives JSONB NOT NULL DEFAULT '[]',
         content TEXT NOT NULL,
         sections JSONB,
         interactive_activity JSONB,
         scenarios JSONB NOT NULL DEFAULT '[]',
         parent_discussion_prompts JSONB NOT NULL DEFAULT '[]',
         action_steps JSONB NOT NULL DEFAULT '[]',
         completion_criteria TEXT,
         badge_id TEXT REFERENCES badges(id),
         estimated_minutes INTEGER NOT NULL DEFAULT 10,
         key_takeaways JSONB NOT NULL DEFAULT '[]',
         has_quiz BOOLEAN NOT NULL DEFAULT FALSE,
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS lessons_course_id_idx ON lessons(course_id)`,
      `CREATE INDEX IF NOT EXISTS lessons_sort_order_idx ON lessons(sort_order)`,

      // ── quizzes ───────────────────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS quizzes (
         id TEXT PRIMARY KEY,
         lesson_id TEXT NOT NULL UNIQUE REFERENCES lessons(id) ON DELETE CASCADE,
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS quizzes_lesson_id_idx ON quizzes(lesson_id)`,

      // ── quiz_questions ────────────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS quiz_questions (
         id TEXT PRIMARY KEY,
         quiz_id TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
         sort_order INTEGER NOT NULL DEFAULT 0,
         question TEXT NOT NULL,
         options JSONB NOT NULL DEFAULT '[]',
         correct_index INTEGER NOT NULL,
         explanation TEXT NOT NULL
       )`,
      `CREATE INDEX IF NOT EXISTS quiz_questions_quiz_id_idx ON quiz_questions(quiz_id)`,
      `CREATE INDEX IF NOT EXISTS quiz_questions_sort_order_idx ON quiz_questions(sort_order)`,

      // ── subscriptions ─────────────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS subscriptions (
         id TEXT PRIMARY KEY,
         family_id TEXT NOT NULL UNIQUE REFERENCES families(id) ON DELETE CASCADE,
         stripe_customer_id TEXT NOT NULL,
         stripe_subscription_id TEXT,
         stripe_price_id TEXT,
         status TEXT NOT NULL DEFAULT 'none',
         plan TEXT,
         current_period_end TIMESTAMP,
         cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE,
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS last_stripe_event_at TIMESTAMP`,
      `CREATE INDEX IF NOT EXISTS subscriptions_customer_idx ON subscriptions(stripe_customer_id)`,

      `ALTER TABLE family_agreements ADD COLUMN IF NOT EXISTS acknowledgements JSONB NOT NULL DEFAULT '[]'::jsonb`,

      // ── parent_alerts ──────────────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS parent_alerts (
         id TEXT PRIMARY KEY,
         family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
         title TEXT NOT NULL,
         body TEXT NOT NULL,
         url TEXT,
         created_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS parent_alerts_family_created_idx ON parent_alerts(family_id, created_at)`,

      // ── screen_share_requests ──────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS screen_share_requests (
         id TEXT PRIMARY KEY,
         family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
         parent_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
         child_id TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
         status TEXT NOT NULL DEFAULT 'requested',
         room TEXT NOT NULL,
         expires_at TIMESTAMP NOT NULL,
         session_ends_at TIMESTAMP,
         responded_at TIMESTAMP,
         ended_at TIMESTAMP,
         end_reason TEXT,
         created_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,
      `CREATE INDEX IF NOT EXISTS screen_share_requests_child_idx ON screen_share_requests(child_id)`,
      `CREATE INDEX IF NOT EXISTS screen_share_requests_family_idx ON screen_share_requests(family_id)`,

      // ── stripe_webhook_events ─────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS stripe_webhook_events (
         id TEXT PRIMARY KEY,
         type TEXT NOT NULL,
         received_at TIMESTAMP NOT NULL DEFAULT NOW()
       )`,

      // ── coach_usage ───────────────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS coach_usage (
         id TEXT PRIMARY KEY,
         family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
         period TEXT NOT NULL,
         message_count INTEGER NOT NULL DEFAULT 0,
         created_at TIMESTAMP NOT NULL DEFAULT NOW(),
         updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
         CONSTRAINT coach_usage_family_period_unique UNIQUE (family_id, period)
       )`,

      // ── family_reports ────────────────────────────────────────────────────────
      `CREATE TABLE IF NOT EXISTS family_reports (
         id TEXT PRIMARY KEY,
         family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
         period TEXT NOT NULL,
         generated_at TIMESTAMP NOT NULL DEFAULT NOW(),
         summary_json JSONB NOT NULL DEFAULT '{}'
       )`,
      `CREATE INDEX IF NOT EXISTS family_reports_family_period_idx ON family_reports(family_id, period)`,

      // ── performance indexes (2026-11-30 review) ─────────────────────────────
      `CREATE INDEX IF NOT EXISTS profiles_family_id_idx ON profiles(family_id)`,
      `CREATE INDEX IF NOT EXISTS device_events_family_id_occurred_at_idx ON device_events(family_id, occurred_at)`,
      `CREATE INDEX IF NOT EXISTS device_events_event_type_occurred_at_idx ON device_events(event_type, occurred_at)`,
      `CREATE INDEX IF NOT EXISTS audit_log_created_at_idx ON audit_log(created_at)`,
    ];

    for (const sql of statements) {
      await client.query(sql);
    }

    await client.query("COMMIT");
    logger.info("Startup migrations applied successfully");
  } catch (err) {
    await client.query("ROLLBACK");
    logger.error({ err }, "Startup migration failed");
    throw err;
  } finally {
    client.release();
  }
}
