import { Router, type IRouter } from 'express';
import { asc, eq } from 'drizzle-orm';
import {
  db,
  agreementRulesTable,
  assessmentQuestionsTable,
  assessmentsTable,
  challengesTable,
} from '@workspace/db';
import { requireAuth, type AuthRequest } from '../lib/auth-middleware.js';

// GET /api/content: challenges, self-assessments and agreement rules in one
// call (the app's bootstrap, like /api/curriculum). Any signed-in user, parent
// or child; per-route auth so this router never intercepts other routes.
const router: IRouter = Router();

router.get('/content', requireAuth as any, async (_req: AuthRequest, res, next) => {
  try {
    const [challenges, assessments, questions, rules] = await Promise.all([
      db.select().from(challengesTable).where(eq(challengesTable.is_published, true)).orderBy(asc(challengesTable.sort_order)),
      db.select().from(assessmentsTable).where(eq(assessmentsTable.is_published, true)).orderBy(asc(assessmentsTable.sort_order)),
      db.select().from(assessmentQuestionsTable).orderBy(asc(assessmentQuestionsTable.sort_order)),
      db.select().from(agreementRulesTable).orderBy(asc(agreementRulesTable.sort_order)),
    ]);

    res.json({
      challenges: challenges.map((c) => ({
        id: c.id,
        title: c.title,
        description: c.description,
        duration: c.duration,
        iconName: c.icon_name,
        color: c.color,
        category: c.category,
        isPremium: c.is_premium,
        steps: c.steps,
        tips: c.tips,
        successCriteria: c.success_criteria ?? undefined,
      })),
      assessments: assessments.map((a) => ({
        id: a.id,
        title: a.title,
        shortTitle: a.short_title,
        description: a.description,
        iconName: a.icon_name,
        color: a.color,
        duration: a.duration,
        questions: questions
          .filter((q) => q.assessment_id === a.id)
          .map((q) => ({ id: q.id, question: q.question, options: q.options, category: q.category })),
      })),
      agreementRules: rules.map((r) => ({ id: r.id, category: r.category, rule: r.rule, ageBands: r.age_bands })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
