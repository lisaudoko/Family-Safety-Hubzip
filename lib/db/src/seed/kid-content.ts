/**
 * Kid-specific content: courses, lessons, quizzes, challenges and self-check
 * assessments written for children, one set per age band (6-9, 10-13, 14-17).
 * Everything is tagged audience "child" plus its age band, so the API only
 * serves it to a child account of that age (see api-server content-scope.ts).
 *
 * Ids are stable ("kb1c1", "kb1c1l1", ...) and inserted with onConflictDoNothing,
 * so seeding is additive and never overwrites content edited in the database.
 */
import type {
  challengesTable,
  coursesTable,
  assessmentsTable,
  assessmentQuestionsTable,
  lessonsTable,
  quizQuestionsTable,
  quizzesTable,
} from "../schema";
import { band69 } from "./kid-content-6-9";
import { band1013 } from "./kid-content-10-13";
import { band1417 } from "./kid-content-14-17";
import type { KidBandContent } from "./kid-content-types";

export const kidBands: KidBandContent[] = [band69, band1013, band1417];

/** Parent courses use sort_order 0-10; kid courses sort after them. */
const COURSE_SORT_BASE = 100;
const CHALLENGE_SORT_BASE = 100;
const ASSESSMENT_SORT_BASE = 100;

export interface KidContentRows {
  courses: (typeof coursesTable.$inferInsert)[];
  lessons: (typeof lessonsTable.$inferInsert)[];
  quizzes: (typeof quizzesTable.$inferInsert)[];
  quizQuestions: (typeof quizQuestionsTable.$inferInsert)[];
  challenges: (typeof challengesTable.$inferInsert)[];
  assessments: (typeof assessmentsTable.$inferInsert)[];
  assessmentQuestions: (typeof assessmentQuestionsTable.$inferInsert)[];
}

/**
 * Moves the correct option to position `target` (others keep their order), so
 * the right answer isn't always in the same slot. Deterministic: the same
 * content always produces the same rows.
 */
function placeAnswer(options: string[], answer: number, target: number): { options: string[]; correctIndex: number } {
  const correct = options[answer]!;
  const rest = options.filter((_, i) => i !== answer);
  const at = target % options.length;
  return { options: [...rest.slice(0, at), correct, ...rest.slice(at)], correctIndex: at };
}

export function buildKidContentRows(bands: KidBandContent[] = kidBands): KidContentRows {
  const out: KidContentRows = {
    courses: [], lessons: [], quizzes: [], quizQuestions: [],
    challenges: [], assessments: [], assessmentQuestions: [],
  };
  let questionCounter = 0;

  bands.forEach((b, bi) => {
    b.courses.forEach((c, ci) => {
      const courseId = `k${b.code}c${ci + 1}`;
      out.courses.push({
        id: courseId,
        title: c.title,
        category: c.category,
        description: c.description,
        duration: `${c.lessons.reduce((n, l) => n + l.minutes, 0)} min`,
        level: c.level,
        icon_name: c.icon,
        color: c.color,
        is_premium: c.premium,
        audience: "child",
        age_band: b.band,
        sort_order: COURSE_SORT_BASE + bi * 10 + ci,
      });

      c.lessons.forEach((l, li) => {
        const lessonId = `${courseId}l${li + 1}`;
        out.lessons.push({
          id: lessonId,
          course_id: courseId,
          sort_order: li,
          title: l.title,
          module: null,
          audience: "child",
          age_range: b.band,
          difficulty: c.level,
          learning_objectives: [],
          content: l.intro,
          sections: l.sections,
          interactive_activity: null,
          scenarios: [],
          parent_discussion_prompts: [],
          action_steps: [],
          completion_criteria: null,
          badge_id: null,
          estimated_minutes: l.minutes,
          key_takeaways: l.takeaways,
          has_quiz: l.quiz.length > 0,
        });
        if (l.quiz.length > 0) {
          const quizId = `${lessonId}-quiz`;
          out.quizzes.push({ id: quizId, lesson_id: lessonId });
          l.quiz.forEach((q, qi) => {
            const placed = placeAnswer(q.options, q.answer, questionCounter++);
            out.quizQuestions.push({
              id: `${lessonId}q${qi + 1}`,
              quiz_id: quizId,
              sort_order: qi,
              question: q.question,
              options: placed.options,
              correct_index: placed.correctIndex,
              explanation: q.explanation,
            });
          });
        }
      });
    });

    b.challenges.forEach((c, i) =>
      out.challenges.push({
        id: `k${b.code}ch${i + 1}`,
        title: c.title,
        description: c.description,
        duration: c.duration,
        icon_name: c.icon,
        color: c.color,
        category: c.category,
        is_premium: c.premium,
        steps: c.steps,
        tips: c.tips,
        success_criteria: c.successCriteria,
        audience: "child",
        age_band: b.band,
        sort_order: CHALLENGE_SORT_BASE + bi * 10 + i,
      }),
    );

    b.assessments.forEach((a, i) => {
      const id = `k${b.code}as${i + 1}`;
      out.assessments.push({
        id,
        title: a.title,
        short_title: a.shortTitle,
        description: a.description,
        icon_name: a.icon,
        color: a.color,
        duration: a.duration,
        audience: "child",
        age_band: b.band,
        sort_order: ASSESSMENT_SORT_BASE + bi * 10 + i,
      });
      a.questions.forEach((q, qi) =>
        out.assessmentQuestions.push({
          id: `${id}q${qi + 1}`,
          assessment_id: id,
          question: q.question,
          options: q.options,
          category: q.category,
          sort_order: qi,
        }),
      );
    });
  });

  return out;
}
