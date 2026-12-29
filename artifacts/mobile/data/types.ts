// Shared content types for courses, lessons, quizzes, challenges, assessments,
// badges and tips. Types only (plus the age-band list): the content itself is
// served by the API (hooks/useCurriculum.ts, useContent.ts, useWeeklyTips.ts).
// The old bundled data/seed.ts was removed 2026-12-09 (see git history).

export type LessonSection =
  | { type: "text"; heading?: string; content: string }
  | { type: "tip"; icon: string; content: string }
  | {
      type: "scenario";
      title: string;
      situation: string;
      options: string[];
      correct: number;
      explanation: string;
    };

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  content: string;
  duration: string;
  hasQuiz: boolean;
  // Rich, structured lesson body. When present, the lesson screen renders these
  // instead of splitting `content`. `content` stays as a plain-text fallback.
  sections?: LessonSection[];
  keyTakeaways?: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  lessonId: string;
  questions: QuizQuestion[];
}

export interface Course {
  id: string;
  title: string;
  category: string;
  description: string;
  duration: string;
  level: "beginner" | "intermediate" | "advanced";
  iconName: string;
  color: string;
  isPremium: boolean;
  /** "parent" | "child" | "both". Children only ever receive "child" courses. */
  audience?: string;
  /** For child courses: the age band it is written for ("6-9" | "10-13" | "14-17"). */
  ageBand?: string | null;
  lessons: Lesson[];
  quizzes: Quiz[];
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  duration: string;
  iconName: string;
  color: string;
  category: string;
  isPremium: boolean;
  steps: string[];
  tips?: string[];
  successCriteria?: string;
}

export interface AssessmentQuestion {
  id: string;
  question: string;
  options: { label: string; score: number }[];
  category: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  color: string;
  condition: string;
}

export interface WeeklyTip {
  id: string;
  title: string;
  content: string;
  category: string;
  iconName: string;
}

export interface Assessment {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  iconName: string;
  color: string;
  duration: string;
  questions: AssessmentQuestion[];
}

export const AGE_BANDS = ["6-9", "10-13", "14-17"] as const;
export type AgeBand = typeof AGE_BANDS[number];
