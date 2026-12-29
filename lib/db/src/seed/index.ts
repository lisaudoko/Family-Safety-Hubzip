import { sql } from 'drizzle-orm';
import type { PgTable } from 'drizzle-orm/pg-core';
import type { db } from '../index';
import {
  assessmentQuestionsTable,
  assessmentsTable,
  badgesTable,
  challengesTable,
  coursesTable,
  lessonsTable,
  quizQuestionsTable,
  quizzesTable,
  weeklyTipsTable,
} from '../schema';
import { allLessons, badges, courses, quizQuestions, quizzes } from './curriculum-data';
import { tips } from './tips-data';
import { buildKidContentRows } from './kid-content';

// Type-only import (erased at build time) so this module never imports ../index at
// runtime - callers pass their `db` in, which avoids a circular import.
type Database = typeof db;

async function countRows(database: Database, table: PgTable): Promise<number> {
  const [row] = await database.select({ n: sql<number>`count(*)::int` }).from(table);
  return row?.n ?? 0;
}

/**
 * Inserts the curriculum (badges, courses, lessons, quizzes, quiz questions) when the
 * courses table is empty - i.e. the first boot of a new database. Returns the number
 * of courses inserted, or 0 if the table already had content (nothing is touched, so
 * content edited in the database stays as edited). Pass `force` to insert any missing
 * rows anyway (existing ids are skipped, never overwritten); the manual
 * `seed:curriculum` script does this.
 *
 * Runs in one transaction so a failure never leaves half a curriculum, and
 * onConflictDoNothing keeps it safe if two servers boot at the same time.
 */
export async function seedCurriculum(database: Database, force = false): Promise<number> {
  if (!force && (await countRows(database, coursesTable)) > 0) return 0;

  await database.transaction(async (tx) => {
    // Order matters: lessons reference badges and courses; quizzes reference lessons.
    await tx.insert(badgesTable).values(badges).onConflictDoNothing({ target: badgesTable.id });
    await tx.insert(coursesTable).values(courses).onConflictDoNothing({ target: coursesTable.id });
    await tx
      .insert(lessonsTable)
      .values(allLessons)
      .onConflictDoNothing({ target: lessonsTable.id });
    await tx.insert(quizzesTable).values(quizzes).onConflictDoNothing({ target: quizzesTable.id });
    await tx
      .insert(quizQuestionsTable)
      .values(quizQuestions)
      .onConflictDoNothing({ target: quizQuestionsTable.id });
  });
  return courses.length;
}

/** Same idea for the weekly tips: seeds them only when the table is empty (or `force`). */
export async function seedWeeklyTips(database: Database, force = false): Promise<number> {
  if (!force && (await countRows(database, weeklyTipsTable)) > 0) return 0;
  await database
    .insert(weeklyTipsTable)
    .values(tips)
    .onConflictDoNothing({ target: weeklyTipsTable.id });
  return tips.length;
}

/**
 * Adds the kid-specific courses, lessons, quizzes, challenges and self-check
 * assessments (audience "child", one set per age band). Unlike seedCurriculum this
 * is additive and runs on every boot: rows are keyed by stable ids and inserted with
 * onConflictDoNothing, so existing databases (which already hold the parent
 * catalogue) pick the kid content up on the next deploy, and rows edited in the
 * database are never overwritten. Returns how many courses were newly added.
 */
export async function seedKidContent(database: Database): Promise<number> {
  const rows = buildKidContentRows();
  let added = 0;
  await database.transaction(async (tx) => {
    const inserted = await tx
      .insert(coursesTable)
      .values(rows.courses)
      .onConflictDoNothing({ target: coursesTable.id })
      .returning({ id: coursesTable.id });
    added = inserted.length;
    await tx.insert(lessonsTable).values(rows.lessons).onConflictDoNothing({ target: lessonsTable.id });
    await tx.insert(quizzesTable).values(rows.quizzes).onConflictDoNothing({ target: quizzesTable.id });
    await tx
      .insert(quizQuestionsTable)
      .values(rows.quizQuestions)
      .onConflictDoNothing({ target: quizQuestionsTable.id });
    await tx.insert(challengesTable).values(rows.challenges).onConflictDoNothing({ target: challengesTable.id });
    await tx.insert(assessmentsTable).values(rows.assessments).onConflictDoNothing({ target: assessmentsTable.id });
    await tx
      .insert(assessmentQuestionsTable)
      .values(rows.assessmentQuestions)
      .onConflictDoNothing({ target: assessmentQuestionsTable.id });
  });
  return added;
}
