import { db } from '@workspace/db';
import { agreementRulesTable, assessmentQuestionsTable, assessmentsTable, challengesTable, seedCurriculum, seedKidContent, seedWeeklyTips } from '@workspace/db';
import { sql } from 'drizzle-orm';
import type { PgTable } from 'drizzle-orm/pg-core';
import { AGREEMENT_RULE_SEED, ASSESSMENT_SEED, CHALLENGE_SEED } from '../data/content-data.js';
import { logger } from './logger.js';

async function isEmpty(table: PgTable): Promise<boolean> {
  const [row] = await db.select({ n: sql<number>`count(*)::int` }).from(table);
  return (row?.n ?? 0) === 0;
}

/**
 * Inserts the initial curriculum, weekly tips, challenges, assessments and agreement
 * rules when their tables are empty (first deploy). Idempotent and safe if two servers boot at
 * once (onConflictDoNothing). Never overwrites rows, so content edited in the
 * database stays as edited.
 */
export async function seedContentIfEmpty(): Promise<void> {
  // Courses, lessons, quizzes, badges and weekly tips. These used to be loaded only
  // by manual scripts, so a new database (e.g. production) showed an empty Learn tab.
  const courseCount = await seedCurriculum(db);
  if (courseCount > 0) logger.info({ count: courseCount }, 'seeded curriculum');
  const tipCount = await seedWeeklyTips(db);
  if (tipCount > 0) logger.info({ count: tipCount }, 'seeded weekly tips');

  if (await isEmpty(challengesTable)) {
    await db
      .insert(challengesTable)
      .values(
        CHALLENGE_SEED.map((c, i) => ({
          id: c.id,
          title: c.title,
          description: c.description,
          duration: c.duration,
          icon_name: c.iconName,
          color: c.color,
          category: c.category,
          is_premium: c.isPremium,
          steps: c.steps,
          tips: c.tips ?? [],
          success_criteria: c.successCriteria ?? null,
          sort_order: i,
        })),
      )
      .onConflictDoNothing();
    logger.info({ count: CHALLENGE_SEED.length }, 'seeded challenges');
  }

  if (await isEmpty(assessmentsTable)) {
    await db
      .insert(assessmentsTable)
      .values(
        ASSESSMENT_SEED.map((a, i) => ({
          id: a.id,
          title: a.title,
          short_title: a.shortTitle,
          description: a.description,
          icon_name: a.iconName,
          color: a.color,
          duration: a.duration,
          sort_order: i,
        })),
      )
      .onConflictDoNothing();
    await db
      .insert(assessmentQuestionsTable)
      .values(
        ASSESSMENT_SEED.flatMap((a) =>
          a.questions.map((q, i) => ({
            id: q.id,
            assessment_id: a.id,
            question: q.question,
            options: q.options,
            category: q.category,
            sort_order: i,
          })),
        ),
      )
      .onConflictDoNothing();
    logger.info({ count: ASSESSMENT_SEED.length }, 'seeded assessments');
  }

  if (await isEmpty(agreementRulesTable)) {
    await db
      .insert(agreementRulesTable)
      .values(
        AGREEMENT_RULE_SEED.map((r, i) => ({
          id: r.id,
          category: r.category,
          rule: r.rule,
          age_bands: r.ageBands,
          sort_order: i,
        })),
      )
      .onConflictDoNothing();
    logger.info({ count: AGREEMENT_RULE_SEED.length }, 'seeded agreement rules');
  }

  // Must run AFTER the parent seeding above: those blocks seed only into empty
  // tables, and kid rows would otherwise make challenges/assessments look non-empty
  // on a brand-new database. Idempotent; runs on every boot so existing databases
  // pick the kid content up on deploy.
  const kidCourses = await seedKidContent(db);
  if (kidCourses > 0) logger.info({ count: kidCourses }, 'seeded kid content');
}
