import { boolean, index, integer, jsonb, pgTable, text, timestamp, unique } from 'drizzle-orm/pg-core';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import type { z } from 'zod/v4';

// ── profiles (users) ───────────────────────────────────────────────────────────
export const profilesTable = pgTable(
  'profiles',
  {
    id: text('id').primaryKey(),
    email: text('email').unique(),
    full_name: text('full_name').notNull(),
    password_hash: text('password_hash').notNull(),
    role: text('role').notNull().default('parent'),
    subscription_tier: text('subscription_tier').notNull().default('free'),
    family_id: text('family_id'),
    has_completed_onboarding: boolean('has_completed_onboarding').notNull().default(false),
    // When the parent ticked "I agree to the Terms of Use and Privacy Policy" at sign-up.
    terms_accepted_at: timestamp('terms_accepted_at'),
    // Parents: alerts created after this are "unread" in the in-app inbox.
    alerts_read_at: timestamp('alerts_read_at'),
    email_verified: boolean('email_verified').notNull().default(false),
    created_at: timestamp('created_at').notNull().defaultNow(),
    updated_at: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [
    index('profiles_email_idx').on(t.email),
    // Family membership lookups (members, alerts, premium checks, deletion).
    index('profiles_family_id_idx').on(t.family_id),
  ],
);

export const insertProfileSchema = createInsertSchema(profilesTable).omit({
  created_at: true,
  updated_at: true,
});
export const selectProfileSchema = createSelectSchema(profilesTable);
export type InsertProfile = z.infer<typeof insertProfileSchema>;
export type Profile = typeof profilesTable.$inferSelect;

// ── sessions ───────────────────────────────────────────────────────────────────
// support_session_id forward-references supportSessionsTable (declared further
// down, after familiesTable which it depends on) - safe because drizzle's
// .references() callback is only invoked lazily, after the whole module has
// finished evaluating.
export const sessionsTable = pgTable(
  'sessions',
  {
    token: text('token').primaryKey(),
    user_id: text('user_id')
      .notNull()
      .references(() => profilesTable.id, { onDelete: 'cascade' }),
    expires_at: timestamp('expires_at').notNull(),
    // Set only for a token minted by redeeming a support code (see
    // supportSessionsTable) - when present, requireAuth scopes the request to
    // that support session's family instead of the admin's own family.
    support_session_id: text('support_session_id').references(() => supportSessionsTable.id, {
      onDelete: 'cascade',
    }),
    created_at: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [index('sessions_user_id_idx').on(t.user_id)],
);

export type Session = typeof sessionsTable.$inferSelect;

// ── password_reset_codes ────────────────────────────────────────────────────────
export const passwordResetCodesTable = pgTable(
  'password_reset_codes',
  {
    id: text('id').primaryKey(),
    user_id: text('user_id')
      .notNull()
      .references(() => profilesTable.id, { onDelete: 'cascade' }),
    code_hash: text('code_hash').notNull(),
    expires_at: timestamp('expires_at').notNull(),
    used_at: timestamp('used_at'),
    created_at: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [index('password_reset_codes_user_id_idx').on(t.user_id)],
);

export type PasswordResetCode = typeof passwordResetCodesTable.$inferSelect;

// ── email_verification_codes ────────────────────────────────────────────────────
export const emailVerificationCodesTable = pgTable(
  'email_verification_codes',
  {
    id: text('id').primaryKey(),
    user_id: text('user_id')
      .notNull()
      .references(() => profilesTable.id, { onDelete: 'cascade' }),
    code_hash: text('code_hash').notNull(),
    expires_at: timestamp('expires_at').notNull(),
    used_at: timestamp('used_at'),
    created_at: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [index('email_verification_codes_user_id_idx').on(t.user_id)],
);

export type EmailVerificationCode = typeof emailVerificationCodesTable.$inferSelect;

// ── families ───────────────────────────────────────────────────────────────────
export const familiesTable = pgTable(
  'families',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    parent_id: text('parent_id')
      .notNull()
      .references(() => profilesTable.id, { onDelete: 'cascade' }),
    family_code: text('family_code').notNull().unique(),
    // Last weekly-summary push; used to claim the send exactly once per week.
    last_weekly_push_at: timestamp('last_weekly_push_at'),
    created_at: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [
    index('families_parent_id_idx').on(t.parent_id),
    index('families_family_code_idx').on(t.family_code),
  ],
);

export const insertFamilySchema = createInsertSchema(familiesTable).omit({
  created_at: true,
});
export type InsertFamily = z.infer<typeof insertFamilySchema>;
export type Family = typeof familiesTable.$inferSelect;

// ── children ───────────────────────────────────────────────────────────────────
export const childrenTable = pgTable(
  'children',
  {
    id: text('id').primaryKey(),
    family_id: text('family_id')
      .notNull()
      .references(() => familiesTable.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    age_band: text('age_band').notNull().default('10-13'),
    created_at: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [index('children_family_id_idx').on(t.family_id)],
);

export const insertChildSchema = createInsertSchema(childrenTable).omit({
  created_at: true,
});
export type InsertChild = z.infer<typeof insertChildSchema>;
export type Child = typeof childrenTable.$inferSelect;

// ── support_codes ────────────────────────────────────────────────────────────────
// A parent-minted, one-time, short-lived code a support/admin account redeems
// (see supportSessionsTable) to get temporary, fully-logged access to that
// family. Mirrors the passwordResetCodesTable hashed-code pattern.
export const supportCodesTable = pgTable(
  'support_codes',
  {
    id: text('id').primaryKey(),
    family_id: text('family_id')
      .notNull()
      .references(() => familiesTable.id, { onDelete: 'cascade' }),
    created_by: text('created_by')
      .notNull()
      .references(() => profilesTable.id, { onDelete: 'cascade' }),
    code_hash: text('code_hash').notNull(),
    expires_at: timestamp('expires_at').notNull(),
    used_at: timestamp('used_at'),
    used_by: text('used_by').references(() => profilesTable.id),
    created_at: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [index('support_codes_family_id_idx').on(t.family_id)],
);

export type SupportCode = typeof supportCodesTable.$inferSelect;

// ── support_sessions ───────────────────────────────────────────────────────────
// Created when an admin redeems a support_codes row. The admin's session
// token (sessionsTable.support_session_id) points here; requireAuth uses this
// row's family_id/expires_at/ended_at to scope and time-box the admin's access.
export const supportSessionsTable = pgTable(
  'support_sessions',
  {
    id: text('id').primaryKey(),
    family_id: text('family_id')
      .notNull()
      .references(() => familiesTable.id, { onDelete: 'cascade' }),
    admin_id: text('admin_id')
      .notNull()
      .references(() => profilesTable.id, { onDelete: 'cascade' }),
    code_id: text('code_id')
      .notNull()
      .references(() => supportCodesTable.id, { onDelete: 'cascade' }),
    started_at: timestamp('started_at').notNull().defaultNow(),
    expires_at: timestamp('expires_at').notNull(),
    ended_at: timestamp('ended_at'),
  },
  (t) => [
    index('support_sessions_family_id_idx').on(t.family_id),
    index('support_sessions_admin_id_idx').on(t.admin_id),
  ],
);

export type SupportSession = typeof supportSessionsTable.$inferSelect;

// ── audit_log ──────────────────────────────────────────────────────────────────
// Security-relevant event log: auth events, family/agreement changes, billing
// checkout/portal opens, and every action taken during a support session.
// Mirrors deviceEventsTable's owner/family/type/payload/occurred_at shape.
export const auditLogTable = pgTable(
  'audit_log',
  {
    id: text('id').primaryKey(),
    // Nullable: a login_failed event for an email with no matching account
    // has no profile to attribute it to.
    actor_id: text('actor_id').references(() => profilesTable.id, { onDelete: 'cascade' }),
    // Snapshot of the actor's role at the time of the action - important
    // because a support session overrides req.role to 'parent' for
    // authorization purposes, but the audit trail must still show 'admin'.
    actor_role: text('actor_role').notNull(),
    family_id: text('family_id').references(() => familiesTable.id, { onDelete: 'cascade' }),
    action: text('action').notNull(),
    target_type: text('target_type'),
    target_id: text('target_id'),
    metadata: jsonb('metadata').$type<Record<string, unknown>>().notNull().default({}),
    ip: text('ip'),
    is_support_session: boolean('is_support_session').notNull().default(false),
    created_at: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [
    index('audit_log_family_id_created_at_idx').on(t.family_id, t.created_at),
    index('audit_log_actor_id_created_at_idx').on(t.actor_id, t.created_at),
    // Daily retention cleanup by age.
    index('audit_log_created_at_idx').on(t.created_at),
  ],
);

export type AuditLog = typeof auditLogTable.$inferSelect;

// ── devices ────────────────────────────────────────────────────────────────────
export const devicesTable = pgTable(
  'devices',
  {
    id: text('id').primaryKey(),
    owner_id: text('owner_id')
      .notNull()
      .references(() => profilesTable.id, { onDelete: 'cascade' }),
    family_id: text('family_id')
      .notNull()
      .references(() => familiesTable.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    platform: text('platform').notNull(),
    os_version: text('os_version'),
    app_version: text('app_version'),
    capabilities: jsonb('capabilities').$type<string[]>().notNull().default([]),
    permission_status: jsonb('permission_status')
      .$type<Record<string, string>>()
      .notNull()
      .default({}),
    status: text('status').notNull().default('active'),
    last_synced_at: timestamp('last_synced_at'),
    // Expo push token for this install (set only by the device owner; parents only).
    push_token: text('push_token'),
    // When the "device inactive" alert was sent; cleared on the next sync.
    inactive_alert_sent_at: timestamp('inactive_alert_sent_at'),
    created_at: timestamp('created_at').notNull().defaultNow(),
    updated_at: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [
    index('devices_owner_id_idx').on(t.owner_id),
    index('devices_family_id_idx').on(t.family_id),
  ],
);

export const insertDeviceSchema = createInsertSchema(devicesTable).omit({
  created_at: true,
  updated_at: true,
});
export const selectDeviceSchema = createSelectSchema(devicesTable);
export type InsertDevice = z.infer<typeof insertDeviceSchema>;
export type Device = typeof devicesTable.$inferSelect;

// ── blocked_app_events ────────────────────────────────────────────────────────

export const blockedAppEventsTable = pgTable(
  "blocked_app_events",
  {
    id: text("id").primaryKey(),

    device_id: text("device_id")
      .notNull()
      .references(() => devicesTable.id, { onDelete: "cascade" }),

    family_id: text("family_id")
      .notNull()
      .references(() => familiesTable.id, { onDelete: "cascade" }),

    app_name: text("app_name").notNull(),

    blocked_reason: text("blocked_reason").notNull(),

    attempted_at: timestamp("attempted_at")
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("blocked_app_events_device_idx").on(t.device_id),
    index("blocked_app_events_family_idx").on(t.family_id),
  ]
);

export type BlockedAppEvent =
  typeof blockedAppEventsTable.$inferSelect;

// ── device_events ──────────────────────────────────────────────────────────────
export const deviceEventsTable = pgTable(
  'device_events',
  {
    id: text('id').primaryKey(),
    device_id: text('device_id')
      .notNull()
      .references(() => devicesTable.id, { onDelete: 'cascade' }),
    owner_id: text('owner_id')
      .notNull()
      .references(() => profilesTable.id, { onDelete: 'cascade' }),
    family_id: text('family_id')
      .notNull()
      .references(() => familiesTable.id, { onDelete: 'cascade' }),
    event_type: text('event_type').notNull(),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default({}),
    occurred_at: timestamp('occurred_at').notNull(),
    created_at: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [
    index('device_events_device_id_idx').on(t.device_id),
    index('device_events_owner_id_occurred_at_idx').on(t.owner_id, t.occurred_at),
    index('device_events_family_id_event_type_idx').on(t.family_id, t.event_type),
    // Dashboard/analytics date ranges per family.
    index('device_events_family_id_occurred_at_idx').on(t.family_id, t.occurred_at),
    // Daily retention cleanup (heartbeats after 30 days, the rest after 12 months).
    index('device_events_event_type_occurred_at_idx').on(t.event_type, t.occurred_at),
  ],
);

export const insertDeviceEventSchema = createInsertSchema(deviceEventsTable).omit({
  created_at: true,
});
export type InsertDeviceEvent = z.infer<typeof insertDeviceEventSchema>;
export type DeviceEvent = typeof deviceEventsTable.$inferSelect;

// ── device_restrictions ───────────────────────────────────────────────────────
export const deviceRestrictionsTable = pgTable(
  "device_restrictions",
  {
    id: text("id").primaryKey(),

    device_id: text("device_id")
      .notNull()
      .references(() => devicesTable.id, { onDelete: "cascade" }),

    family_id: text("family_id")
      .notNull()
      .references(() => familiesTable.id, { onDelete: "cascade" }),

    screen_time_limit_minutes: integer("screen_time_limit_minutes"),

    bedtime_start: text("bedtime_start"),

    bedtime_end: text("bedtime_end"),

    block_new_app_installs: boolean("block_new_app_installs")
      .notNull()
      .default(false),

    block_safari: boolean("block_safari")
      .notNull()
      .default(false),

    block_explicit_content: boolean("block_explicit_content")
      .notNull()
      .default(false),

    require_parent_approval: boolean("require_parent_approval")
      .notNull()
      .default(false),

    created_at: timestamp("created_at").notNull().defaultNow(),

    updated_at: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    unique("device_restrictions_device_unique").on(t.device_id),
    index("device_restrictions_family_idx").on(t.family_id),
  ],
);

export type DeviceRestriction =
  typeof deviceRestrictionsTable.$inferSelect;

// ── device_app_rules ──────────────────────────────────────────────────────────
export const deviceAppRulesTable = pgTable(
  "device_app_rules",
  {
    id: text("id").primaryKey(),

    restriction_id: text("restriction_id")
      .notNull()
      .references(() => deviceRestrictionsTable.id, {
        onDelete: "cascade",
      }),

    app_bundle_id: text("app_bundle_id").notNull(),

    app_name: text("app_name").notNull(),

    blocked: boolean("blocked")
      .notNull()
      .default(false),

    bedtime_locked: boolean("bedtime_locked")
      .notNull()
      .default(false),

    daily_limit_minutes: integer("daily_limit_minutes"),

    // Time-of-day window (HH:MM, 24h) during which this app is INACCESSIBLE,
    // e.g. "21:00"-"07:00". Mirrors the bedtime_start/bedtime_end pattern
    // used by device_restrictions/child_policies/family_policies. Only
    // enforced when restricted_start and restricted_end are both set.
    restricted_start: text("restricted_start"),
    restricted_end: text("restricted_end"),

    created_at: timestamp("created_at")
      .notNull()
      .defaultNow(),

    updated_at: timestamp("updated_at")
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("device_app_rules_restriction_idx").on(
      t.restriction_id
    ),
    unique("device_app_rules_restriction_bundle_unique").on(
      t.restriction_id,
      t.app_bundle_id
    ),
  ],
);

export type DeviceAppRule =
  typeof deviceAppRulesTable.$inferSelect;
export const insertDeviceAppRuleSchema = createInsertSchema(deviceAppRulesTable).omit({
  id: true,
  restriction_id: true,
  created_at: true,
  updated_at: true,
});

// ── family_policies ────────────────────────────────────────────────────────────
export const familyPoliciesTable = pgTable(
  "family_policies",
  {
    id: text("id").primaryKey(),

    family_id: text("family_id")
      .notNull()
      .references(() => familiesTable.id, { onDelete: "cascade" }),

    screen_time_limit_minutes: integer("screen_time_limit_minutes"),

    bedtime_start: text("bedtime_start"),

    bedtime_end: text("bedtime_end"),

    block_new_app_installs: boolean("block_new_app_installs")
      .notNull()
      .default(false),

    block_safari: boolean("block_safari")
      .notNull()
      .default(false),

    block_explicit_content: boolean("block_explicit_content")
      .notNull()
      .default(false),

    require_parent_approval: boolean("require_parent_approval")
      .notNull()
      .default(false),

    created_at: timestamp("created_at").notNull().defaultNow(),

    updated_at: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    unique("family_policies_family_unique").on(t.family_id),
  ],
);

export type FamilyPolicy =
  typeof familyPoliciesTable.$inferSelect;

// ── child_policies ─────────────────────────────────────────────────────────────
export const childPoliciesTable = pgTable(
  "child_policies",
  {
    id: text("id").primaryKey(),

    child_id: text("child_id")
      .notNull()
      .references(() => childrenTable.id, { onDelete: "cascade" }),

    family_id: text("family_id")
      .notNull()
      .references(() => familiesTable.id, { onDelete: "cascade" }),

    screen_time_limit_minutes: integer("screen_time_limit_minutes"),

    bedtime_start: text("bedtime_start"),

    bedtime_end: text("bedtime_end"),

    block_new_app_installs: boolean("block_new_app_installs")
      .notNull()
      .default(false),

    block_safari: boolean("block_safari")
      .notNull()
      .default(false),

    block_explicit_content: boolean("block_explicit_content")
      .notNull()
      .default(false),

    require_parent_approval: boolean("require_parent_approval")
      .notNull()
      .default(false),

    created_at: timestamp("created_at").notNull().defaultNow(),

    updated_at: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    unique("child_policies_child_unique").on(t.child_id),
    index("child_policies_family_idx").on(t.family_id),
  ],
);

export type ChildPolicy =
  typeof childPoliciesTable.$inferSelect;

// ── user_progress ──────────────────────────────────────────────────────────────
export const userProgressTable = pgTable('user_progress', {
  user_id: text('user_id')
    .primaryKey()
    .references(() => profilesTable.id, { onDelete: 'cascade' }),
  completed_lessons: text('completed_lessons').array().notNull().default([]),
  completed_quizzes: text('completed_quizzes').array().notNull().default([]),
  course_progress: jsonb('course_progress').$type<Record<string, number>>().notNull().default({}),
  completed_challenges: text('completed_challenges').array().notNull().default([]),
  active_challenges: text('active_challenges').array().notNull().default([]),
  earned_badges: text('earned_badges').array().notNull().default([]),
  assessment_score: integer('assessment_score'),
  assessment_completed_at: text('assessment_completed_at'),
  assessment_results: jsonb('assessment_results')
    .$type<Record<string, unknown>>()
    .notNull()
    .default({}),
  challenge_steps: jsonb('challenge_steps').$type<Record<string, number[]>>().notNull().default({}),
  weekly_tip_index: integer('weekly_tip_index').notNull().default(0),
  updated_at: timestamp('updated_at').notNull().defaultNow(),
});

export type UserProgress = typeof userProgressTable.$inferSelect;

// ── family_agreements ──────────────────────────────────────────────────────────
export const familyAgreementsTable = pgTable('family_agreements', {
  id: text('id').primaryKey(),
  family_id: text('family_id')
    .notNull()
    .unique()
    .references(() => familiesTable.id, { onDelete: 'cascade' }),
  rules: jsonb('rules').$type<unknown[]>().notNull().default([]),
  custom_rules: text('custom_rules').array().notNull().default([]),
  signed_at: text('signed_at'),
  // Children who agreed to the current rules. Cleared whenever a parent changes the rules.
  acknowledgements: jsonb('acknowledgements')
    .$type<{ childId: string; name: string; signedAt: string }[]>()
    .notNull()
    .default([]),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow(),
});

export type FamilyAgreement = typeof familyAgreementsTable.$inferSelect;

// ── badges ─────────────────────────────────────────────────────────────────────
export const badgesTable = pgTable('badges', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  icon_name: text('icon_name').notNull(),
  color: text('color').notNull(),
  condition: text('condition').notNull(),
  created_at: timestamp('created_at').notNull().defaultNow(),
  updated_at: timestamp('updated_at').notNull().defaultNow(),
});

export const insertBadgeSchema = createInsertSchema(badgesTable).omit({
  created_at: true,
  updated_at: true,
});
export const selectBadgeSchema = createSelectSchema(badgesTable);
export type InsertBadge = z.infer<typeof insertBadgeSchema>;
export type Badge = typeof badgesTable.$inferSelect;

// ── weekly tips ──────────────────────────────────────────────────────────────
export const weeklyTipsTable = pgTable(
  'weekly_tips',
  {
    id: text('id').primaryKey(),
    title: text('title').notNull(),
    content: text('content').notNull(),
    category: text('category').notNull(),
    icon_name: text('icon_name').notNull(),
    sort_order: integer('sort_order').notNull().default(0),
    created_at: timestamp('created_at').notNull().defaultNow(),
    updated_at: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [index('weekly_tips_sort_order_idx').on(t.sort_order)],
);

export const insertWeeklyTipSchema = createInsertSchema(weeklyTipsTable).omit({
  created_at: true,
  updated_at: true,
});
export const selectWeeklyTipSchema = createSelectSchema(weeklyTipsTable);
export type InsertWeeklyTip = z.infer<typeof insertWeeklyTipSchema>;
export type WeeklyTipRow = typeof weeklyTipsTable.$inferSelect;

// ── family challenges, self-assessments, agreement rules ─────────────────────
// Content served to the app by GET /api/content (previously bundled in the app).
export const challengesTable = pgTable(
  'challenges',
  {
    id: text('id').primaryKey(),
    title: text('title').notNull(),
    description: text('description').notNull(),
    duration: text('duration').notNull(),
    icon_name: text('icon_name').notNull(),
    color: text('color').notNull(),
    category: text('category').notNull(),
    is_premium: boolean('is_premium').notNull().default(false),
    steps: jsonb('steps').$type<string[]>().notNull().default([]),
    tips: jsonb('tips').$type<string[]>().notNull().default([]),
    success_criteria: text('success_criteria'),
    // 'parent' | 'child' | 'both'. Child accounts only see 'child'/'both'.
    audience: text('audience').notNull().default('parent'),
    // For child content: '6-9' | '10-13' | '14-17'. null = every age band.
    age_band: text('age_band'),
    sort_order: integer('sort_order').notNull().default(0),
    is_published: boolean('is_published').notNull().default(true),
    created_at: timestamp('created_at').notNull().defaultNow(),
    updated_at: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [index('challenges_sort_order_idx').on(t.sort_order)],
);
export type Challenge = typeof challengesTable.$inferSelect;

export const assessmentsTable = pgTable(
  'assessments',
  {
    id: text('id').primaryKey(),
    title: text('title').notNull(),
    short_title: text('short_title').notNull(),
    description: text('description').notNull(),
    icon_name: text('icon_name').notNull(),
    color: text('color').notNull(),
    duration: text('duration').notNull(),
    audience: text('audience').notNull().default('parent'),
    age_band: text('age_band'),
    sort_order: integer('sort_order').notNull().default(0),
    is_published: boolean('is_published').notNull().default(true),
    created_at: timestamp('created_at').notNull().defaultNow(),
    updated_at: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [index('assessments_sort_order_idx').on(t.sort_order)],
);
export type Assessment = typeof assessmentsTable.$inferSelect;

export const assessmentQuestionsTable = pgTable(
  'assessment_questions',
  {
    id: text('id').primaryKey(),
    assessment_id: text('assessment_id')
      .notNull()
      .references(() => assessmentsTable.id, { onDelete: 'cascade' }),
    question: text('question').notNull(),
    options: jsonb('options').$type<{ label: string; score: number }[]>().notNull().default([]),
    category: text('category').notNull(),
    sort_order: integer('sort_order').notNull().default(0),
  },
  (t) => [index('assessment_questions_assessment_idx').on(t.assessment_id, t.sort_order)],
);
export type AssessmentQuestionRow = typeof assessmentQuestionsTable.$inferSelect;

export const agreementRulesTable = pgTable(
  'agreement_rules',
  {
    id: text('id').primaryKey(),
    category: text('category').notNull(),
    rule: text('rule').notNull(),
    age_bands: jsonb('age_bands').$type<string[]>().notNull().default([]),
    sort_order: integer('sort_order').notNull().default(0),
  },
  (t) => [index('agreement_rules_sort_order_idx').on(t.sort_order)],
);
export type AgreementRuleRow = typeof agreementRulesTable.$inferSelect;

// ── courses ────────────────────────────────────────────────────────────────────
export const coursesTable = pgTable(
  'courses',
  {
    id: text('id').primaryKey(),
    title: text('title').notNull(),
    category: text('category').notNull(),
    description: text('description').notNull(),
    duration: text('duration').notNull(),
    level: text('level').notNull().default('beginner'),
    icon_name: text('icon_name').notNull(),
    color: text('color').notNull(),
    is_premium: boolean('is_premium').notNull().default(false),
    audience: text('audience').notNull().default('parent'),
    age_band: text('age_band'),
    sort_order: integer('sort_order').notNull().default(0),
    is_published: boolean('is_published').notNull().default(true),
    created_at: timestamp('created_at').notNull().defaultNow(),
    updated_at: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [index('courses_sort_order_idx').on(t.sort_order)],
);

export const insertCourseSchema = createInsertSchema(coursesTable).omit({
  created_at: true,
  updated_at: true,
});
export const selectCourseSchema = createSelectSchema(coursesTable);
export type InsertCourse = z.infer<typeof insertCourseSchema>;
export type Course = typeof coursesTable.$inferSelect;

// ── lessons ────────────────────────────────────────────────────────────────────
export const lessonsTable = pgTable(
  'lessons',
  {
    id: text('id').primaryKey(),
    course_id: text('course_id')
      .notNull()
      .references(() => coursesTable.id, { onDelete: 'cascade' }),
    sort_order: integer('sort_order').notNull().default(0),
    title: text('title').notNull(),
    module: text('module'),
    audience: text('audience').notNull().default('parent'),
    age_range: text('age_range'),
    difficulty: text('difficulty').notNull().default('beginner'),
    learning_objectives: jsonb('learning_objectives').$type<string[]>().notNull().default([]),
    content: text('content').notNull(),
    sections: jsonb('sections').$type<unknown[]>(),
    interactive_activity: jsonb('interactive_activity').$type<{
      type: string;
      prompt: string;
      instructions: string;
    } | null>(),
    scenarios: jsonb('scenarios')
      .$type<
        {
          title: string;
          situation: string;
          options: string[];
          correctIndex: number;
          explanation: string;
        }[]
      >()
      .notNull()
      .default([]),
    parent_discussion_prompts: jsonb('parent_discussion_prompts')
      .$type<string[]>()
      .notNull()
      .default([]),
    action_steps: jsonb('action_steps').$type<string[]>().notNull().default([]),
    completion_criteria: text('completion_criteria'),
    badge_id: text('badge_id').references(() => badgesTable.id),
    estimated_minutes: integer('estimated_minutes').notNull().default(10),
    key_takeaways: jsonb('key_takeaways').$type<string[]>().notNull().default([]),
    has_quiz: boolean('has_quiz').notNull().default(false),
    created_at: timestamp('created_at').notNull().defaultNow(),
    updated_at: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [
    index('lessons_course_id_idx').on(t.course_id),
    index('lessons_sort_order_idx').on(t.sort_order),
  ],
);

export const insertLessonSchema = createInsertSchema(lessonsTable).omit({
  created_at: true,
  updated_at: true,
});
export const selectLessonSchema = createSelectSchema(lessonsTable);
export type InsertLesson = z.infer<typeof insertLessonSchema>;
export type Lesson = typeof lessonsTable.$inferSelect;

// ── quizzes ────────────────────────────────────────────────────────────────────
export const quizzesTable = pgTable(
  'quizzes',
  {
    id: text('id').primaryKey(),
    lesson_id: text('lesson_id')
      .notNull()
      .unique()
      .references(() => lessonsTable.id, { onDelete: 'cascade' }),
    created_at: timestamp('created_at').notNull().defaultNow(),
    updated_at: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [index('quizzes_lesson_id_idx').on(t.lesson_id)],
);

export const insertQuizSchema = createInsertSchema(quizzesTable).omit({
  created_at: true,
  updated_at: true,
});
export const selectQuizSchema = createSelectSchema(quizzesTable);
export type InsertQuiz = z.infer<typeof insertQuizSchema>;
export type Quiz = typeof quizzesTable.$inferSelect;

// ── quiz_questions ─────────────────────────────────────────────────────────────
export const quizQuestionsTable = pgTable(
  'quiz_questions',
  {
    id: text('id').primaryKey(),
    quiz_id: text('quiz_id')
      .notNull()
      .references(() => quizzesTable.id, { onDelete: 'cascade' }),
    sort_order: integer('sort_order').notNull().default(0),
    question: text('question').notNull(),
    options: jsonb('options').$type<string[]>().notNull().default([]),
    correct_index: integer('correct_index').notNull(),
    explanation: text('explanation').notNull(),
  },
  (t) => [
    index('quiz_questions_quiz_id_idx').on(t.quiz_id),
    index('quiz_questions_sort_order_idx').on(t.sort_order),
  ],
);

export const insertQuizQuestionSchema = createInsertSchema(quizQuestionsTable);
export const selectQuizQuestionSchema = createSelectSchema(quizQuestionsTable);
export type InsertQuizQuestion = z.infer<typeof insertQuizQuestionSchema>;
export type QuizQuestion = typeof quizQuestionsTable.$inferSelect;

// ── subscriptions ──────────────────────────────────────────────────────────────
export const subscriptionsTable = pgTable(
  'subscriptions',
  {
    id: text('id').primaryKey(),
    family_id: text('family_id')
      .notNull()
      .unique()
      .references(() => familiesTable.id, { onDelete: 'cascade' }),
    stripe_customer_id: text('stripe_customer_id').notNull(),
    stripe_subscription_id: text('stripe_subscription_id'),
    stripe_price_id: text('stripe_price_id'),
    status: text('status').notNull().default('none'),
    plan: text('plan'),
    current_period_end: timestamp('current_period_end'),
    // created-time of the newest Stripe event applied; older (out-of-order) events are ignored
    last_stripe_event_at: timestamp('last_stripe_event_at'),
    cancel_at_period_end: boolean('cancel_at_period_end').notNull().default(false),
    created_at: timestamp('created_at').notNull().defaultNow(),
    updated_at: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [index('subscriptions_customer_idx').on(t.stripe_customer_id)],
);

export const insertSubscriptionSchema = createInsertSchema(subscriptionsTable).omit({
  created_at: true,
  updated_at: true,
});
export const selectSubscriptionSchema = createSelectSchema(subscriptionsTable);
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
export type Subscription = typeof subscriptionsTable.$inferSelect;

// ── parent_alerts ───────────────────────────────────────────────────────────────
// In-app inbox of the alerts parents also get as push notifications (Screen Time
// turned off, device inactive, milestones, weekly summary, screen-view replies).
export const parentAlertsTable = pgTable(
  'parent_alerts',
  {
    id: text('id').primaryKey(),
    family_id: text('family_id')
      .notNull()
      .references(() => familiesTable.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    body: text('body').notNull(),
    // In-app route the alert points to, e.g. "/child/<id>".
    url: text('url'),
    created_at: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [index('parent_alerts_family_created_idx').on(t.family_id, t.created_at)],
);

// ── screen_share_requests ───────────────────────────────────────────────────────
// Consent-based live screen viewing: a parent requests, the child accepts or
// declines, and an accepted session streams live through LiveKit (never
// recorded). status: requested | accepted | declined | expired | ended.
export const screenShareRequestsTable = pgTable(
  'screen_share_requests',
  {
    id: text('id').primaryKey(),
    family_id: text('family_id')
      .notNull()
      .references(() => familiesTable.id, { onDelete: 'cascade' }),
    parent_id: text('parent_id')
      .notNull()
      .references(() => profilesTable.id, { onDelete: 'cascade' }),
    child_id: text('child_id')
      .notNull()
      .references(() => profilesTable.id, { onDelete: 'cascade' }),
    status: text('status').notNull().default('requested'),
    room: text('room').notNull(),
    expires_at: timestamp('expires_at').notNull(),
    session_ends_at: timestamp('session_ends_at'),
    responded_at: timestamp('responded_at'),
    ended_at: timestamp('ended_at'),
    end_reason: text('end_reason'),
    created_at: timestamp('created_at').notNull().defaultNow(),
  },
  (t) => [
    index('screen_share_requests_child_idx').on(t.child_id),
    index('screen_share_requests_family_idx').on(t.family_id),
  ],
);
export type ScreenShareRequest = typeof screenShareRequestsTable.$inferSelect;

// ── stripe_webhook_events (idempotency: one row per processed Stripe event id) ───
export const stripeWebhookEventsTable = pgTable('stripe_webhook_events', {
  id: text('id').primaryKey(),
  type: text('type').notNull(),
  received_at: timestamp('received_at').notNull().defaultNow(),
});

// ── coach_usage ──────────────────────────────────────────────────────────────────
export const coachUsageTable = pgTable(
  'coach_usage',
  {
    id: text('id').primaryKey(),
    family_id: text('family_id')
      .notNull()
      .references(() => familiesTable.id, { onDelete: 'cascade' }),
    period: text('period').notNull(),
    message_count: integer('message_count').notNull().default(0),
    created_at: timestamp('created_at').notNull().defaultNow(),
    updated_at: timestamp('updated_at').notNull().defaultNow(),
  },
  (t) => [unique('coach_usage_family_period_unique').on(t.family_id, t.period)],
);

export const insertCoachUsageSchema = createInsertSchema(coachUsageTable).omit({
  created_at: true,
  updated_at: true,
});
export type InsertCoachUsage = z.infer<typeof insertCoachUsageSchema>;
export type CoachUsage = typeof coachUsageTable.$inferSelect;

// ── family_reports (reserved for the monthly digital-safety report feature) ──────
export const familyReportsTable = pgTable(
  'family_reports',
  {
    id: text('id').primaryKey(),
    family_id: text('family_id')
      .notNull()
      .references(() => familiesTable.id, { onDelete: 'cascade' }),
    period: text('period').notNull(),
    generated_at: timestamp('generated_at').notNull().defaultNow(),
    summary_json: jsonb('summary_json').$type<Record<string, unknown>>().notNull().default({}),
  },
  (t) => [index('family_reports_family_period_idx').on(t.family_id, t.period)],
);

export type FamilyReport = typeof familyReportsTable.$inferSelect;
