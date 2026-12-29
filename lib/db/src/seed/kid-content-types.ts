/**
 * Authoring types for the kid-specific content (courses, lessons, quizzes,
 * challenges and self-check assessments written for children, one set per age
 * band). The per-band data files use these; kid-content.ts turns them into
 * database rows.
 */

export type KidAgeBand = "6-9" | "10-13" | "14-17";

export type KidSection =
  | { type: "text"; heading?: string; content: string }
  | { type: "tip"; icon: string; content: string };

export interface KidQuizQuestion {
  question: string;
  options: string[];
  /** Index into options. */
  answer: number;
  explanation: string;
}

export interface KidLesson {
  title: string;
  minutes: number;
  /** One-paragraph summary shown as the lesson's plain-text fallback. */
  intro: string;
  sections: KidSection[];
  takeaways: string[];
  quiz: KidQuizQuestion[];
}

export interface KidCourse {
  title: string;
  category: "Safety" | "Social" | "Privacy" | "Technology" | "Gaming" | "Wellness";
  description: string;
  level: "beginner" | "intermediate" | "advanced";
  icon: string;
  color: string;
  premium: boolean;
  lessons: KidLesson[];
}

export interface KidChallenge {
  title: string;
  description: string;
  duration: string;
  icon: string;
  color: string;
  category: KidCourse["category"];
  premium: boolean;
  steps: string[];
  tips: string[];
  successCriteria: string;
}

export interface KidAssessmentQuestion {
  question: string;
  /** Four options, best answer first is NOT required; each carries a 0-3 score. */
  options: { label: string; score: 0 | 1 | 2 | 3 }[];
  /** Must be a category the Assessments panel knows: Privacy, Safety, Communication, Wellness, Digital Footprint, Scams. */
  category: "Privacy" | "Safety" | "Communication" | "Wellness" | "Digital Footprint" | "Scams";
}

export interface KidAssessment {
  title: string;
  shortTitle: string;
  description: string;
  icon: string;
  color: string;
  duration: string;
  questions: KidAssessmentQuestion[];
}

export interface KidBandContent {
  band: KidAgeBand;
  /** Short code used in ids, e.g. "b1". */
  code: "b1" | "b2" | "b3";
  courses: KidCourse[];
  challenges: KidChallenge[];
  assessments: KidAssessment[];
}
