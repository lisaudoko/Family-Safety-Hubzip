import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useContent } from "@/hooks/useContent";
import { AgeBand, type Course } from "@/data/types";
import { useAuth } from "@/context/AuthContext";
import { useCurriculum } from "@/hooks/useCurriculum";
import {
  ApiError,
  apiAcknowledgeAgreement,
  apiAddChild,
  apiDeleteChild,
  apiGetAgreement,
  apiGetFamily,
  apiGetProgress,
  apiSaveProgress,
  apiUpsertAgreement,
  apiUpsertFamily,
  apiUpdateChild,
  type ApiProgress,
} from "@/lib/apiClient";
import { submitActivityEvent } from "@/lib/deviceSync";

export interface Child {
  id: string;
  name: string;
  ageBand: AgeBand;
  familyId: string;
  createdAt: string;
}
export interface Parent {
  id: string;
  name: string;
}
export interface FamilyProfile {
  id: string;
  name: string;
  parentId: string;
  familyCode: string;
  parents: Parent[];
  children: Child[];
  siblings: Child[];
  createdAt: string;
}

export interface AgreementRule {
  id: string;
  category: string;
  rule: string;
  enabled: boolean;
}

export interface FamilyAgreement {
  id: string;
  familyId: string;
  rules: AgreementRule[];
  signedAt: string | null;
  customRules: string[];
  /** Children who agreed to the current rules (server-managed). */
  acknowledgements?: { childId: string; name: string; signedAt: string }[];
}

export interface AssessmentResult {
  score: number;
  completedAt: string;
  categoryScores: Record<string, { score: number; max: number }>;
}

export interface UserProgress {
  completedLessons: string[];
  completedQuizzes: string[];
  courseProgress: Record<string, number>;
  completedChallenges: string[];
  activeChallenges: string[];
  earnedBadges: string[];
  assessmentScore: number | null;
  assessmentCompletedAt: string | null;
  assessmentResults: Record<string, AssessmentResult>;
  challengeSteps: Record<string, number[]>;
  weeklyTipIndex: number;
}

interface FamilyContextType {
  family: FamilyProfile | null;
  agreement: FamilyAgreement | null;
  progress: UserProgress;
  isLoading: boolean;
  initFamily: (name: string, familyId: string, parentId: string) => Promise<void>;
  addChild: (name: string, ageBand: AgeBand, familyId: string) => Promise<string | undefined>;
  /** Child: agree to the family's current rules. Throws if the server refuses. */
  acknowledgeAgreement: () => Promise<void>;
  /** Reload the family and progress from the server (pull-to-refresh). */
  refreshFamily: () => Promise<void>;
  removeChild: (childId: string) => Promise<void>;
  updateChild: (childId: string, updates: Partial<Child> & { pin?: string }) => Promise<void>;
  setChildPin: (childId: string, pin: string) => Promise<void>;
  saveAgreement: (rules: AgreementRule[], customRules: string[]) => Promise<void>;
  signAgreement: () => Promise<void>;
  completeLesson: (lessonId: string, courseId: string, totalLessons: number) => Promise<void>;
  completeQuiz: (quizId: string) => Promise<void>;
  startChallenge: (challengeId: string) => Promise<void>;
  completeChallenge: (challengeId: string) => Promise<void>;
  completeChallengeStep: (challengeId: string, stepIndex: number, totalSteps: number) => Promise<boolean>;
  setAssessmentResult: (
    assessmentId: string,
    score: number,
    categoryScores: Record<string, { score: number; max: number }>,
  ) => Promise<void>;
  awardBadge: (badgeId: string) => Promise<void>;
}

const FAMILY_KEY = "@dv_family";
const AGREEMENT_KEY = "@dv_agreement";
const PROGRESS_KEY = "@dv_progress";

function storageKeys(userId?: string) {
  const suffix = userId ? `:${userId}` : "";
  return {
    family: FAMILY_KEY + suffix,
    agreement: AGREEMENT_KEY + suffix,
    progress: PROGRESS_KEY + suffix,
  };
}

const defaultProgress: UserProgress = {
  completedLessons: [],
  completedQuizzes: [],
  courseProgress: {},
  completedChallenges: [],
  activeChallenges: [],
  earnedBadges: [],
  assessmentScore: null,
  assessmentCompletedAt: null,
  assessmentResults: {},
  challengeSteps: {},
  weeklyTipIndex: 0,
};

function mergeBadges(earned: string[], toAdd: string[]): string[] {
  const set = new Set(earned);
  for (const id of toAdd) set.add(id);
  return Array.from(set);
}

function deriveProgressBadges(p: UserProgress, courses: Course[]): string[] {
  const add: string[] = [];
  const lessonCount = p.completedLessons.length;
  if (lessonCount >= 1) add.push("b1");
  if (lessonCount >= 5) add.push("b2");
  if (lessonCount >= 8) add.push("b3");
  if (courses.length > 0 && courses.every(c => c.lessons.some(l => p.completedLessons.includes(l.id)))) add.push("b6");
  const challengeCount = p.completedChallenges.length;
  if (challengeCount >= 1) add.push("b7");
  if (challengeCount >= 5) add.push("b8");
  if (p.completedChallenges.includes("ch1")) add.push("b9");
  if (p.completedChallenges.includes("ch2")) add.push("b10");
  if (p.completedChallenges.includes("ch3")) add.push("b11");
  if (p.completedChallenges.includes("ch4")) add.push("b12");
  if (p.completedChallenges.includes("ch5")) add.push("b13");
  if (p.completedChallenges.includes("ch8")) add.push("b22");
  if (lessonCount >= 10 && challengeCount >= 3) add.push("b21");
  return mergeBadges(p.earnedBadges, add);
}

const FamilyContext = createContext<FamilyContextType | null>(null);

export function FamilyProvider({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const { courses } = useCurriculum();
  const { challenges: CHALLENGES } = useContent();
  const [family, setFamily] = useState<FamilyProfile | null>(null);
  const [agreement, setAgreement] = useState<FamilyAgreement | null>(null);
  const [progress, setProgress] = useState<UserProgress>(defaultProgress);
  const [isLoading, setIsLoading] = useState(true);

  const familyRef = useRef<FamilyProfile | null>(null);
  useEffect(() => { familyRef.current = family; }, [family]);

  const loadedForUser = useRef<string | null>(null);

  // Scoped cache keys per user
  const cacheKeys = useCallback(
    () => storageKeys(user?.id),
    [user?.id],
  );

  const loadLocal = async (userId: string) => {
    const keys = storageKeys(userId);
    try {
      const [fam, agr, prog] = await Promise.all([
        AsyncStorage.getItem(keys.family),
        AsyncStorage.getItem(keys.agreement),
        AsyncStorage.getItem(keys.progress),
      ]);
      setFamily(fam ? JSON.parse(fam) : null);
      setAgreement(agr ? JSON.parse(agr) : null);
      setProgress(prog ? { ...defaultProgress, ...JSON.parse(prog) } : defaultProgress);
    } catch {
      // ignore corrupt cache
    } finally {
      setIsLoading(false);
    }
  };

  const loadFromServer = async (userId: string) => {
    const keys = storageKeys(userId);
    try {
      const [{ family: serverFamily }, { agreement: serverAgreement }, { progress: serverProgress }] =
        await Promise.all([apiGetFamily(), apiGetAgreement(), apiGetProgress()]);

      if (serverFamily) {
        const fam: FamilyProfile = {
          ...serverFamily,
          parents: serverFamily.parents ?? [],
          children: serverFamily.children.map((c) => ({
            ...c,
            ageBand: c.ageBand as AgeBand,
          })),
          siblings: (serverFamily.siblings ?? []).map((c) => ({
            ...c,
            ageBand: c.ageBand as AgeBand,
          })),
        };
        setFamily(fam);
        await AsyncStorage.setItem(keys.family, JSON.stringify(fam));
      }

      if (serverAgreement) {
        const agr: FamilyAgreement = {
          id: serverAgreement.id,
          familyId: serverAgreement.familyId,
          rules: serverAgreement.rules as AgreementRule[],
          customRules: serverAgreement.customRules,
          signedAt: serverAgreement.signedAt,
          acknowledgements: serverAgreement.acknowledgements ?? [],
        };
        setAgreement(agr);
        await AsyncStorage.setItem(keys.agreement, JSON.stringify(agr));
      }

      if (serverProgress) {
        // Preserve local-only enriched fields merged on top of server data
        const localRaw = await AsyncStorage.getItem(keys.progress);
        const local = localRaw ? (JSON.parse(localRaw) as Partial<UserProgress>) : null;
        const merged: UserProgress = {
          completedLessons: serverProgress.completedLessons,
          completedQuizzes: serverProgress.completedQuizzes,
          courseProgress: serverProgress.courseProgress as Record<string, number>,
          completedChallenges: serverProgress.completedChallenges,
          activeChallenges: serverProgress.activeChallenges,
          earnedBadges: serverProgress.earnedBadges,
          assessmentScore: serverProgress.assessmentScore,
          assessmentCompletedAt: serverProgress.assessmentCompletedAt,
          assessmentResults: (local?.assessmentResults ?? serverProgress.assessmentResults) as Record<string, AssessmentResult>,
          challengeSteps: (local?.challengeSteps ?? serverProgress.challengeSteps) as Record<string, number[]>,
          weeklyTipIndex: serverProgress.weeklyTipIndex,
        };
        setProgress(merged);
        await AsyncStorage.setItem(keys.progress, JSON.stringify(merged));
      }
    } catch {
      // keep local cache on network error
    }
  };

  // Load from local cache, then hydrate from server
  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      setIsLoading(false);
      return;
    }
    if (loadedForUser.current === user.id) return;
    loadedForUser.current = user.id;

    (async () => {
      await loadLocal(user.id);
      // Skip server sync for offline (local_*) users
      if (!user.id.startsWith("local_")) {
        await loadFromServer(user.id);
      }
    })();
  }, [isAuthenticated, user?.id, user?.role]);

  // ── Persistence helpers ──────────────────────────────────────────────────

  const isOnlineUser = () => user?.id && !user.id.startsWith("local_");

  const saveFamily = async (f: FamilyProfile) => {
    let toSave = f;
    if (isOnlineUser()) {
      try {
        const { familyCode } = await apiUpsertFamily(f.id, f.name);
        toSave = { ...f, familyCode };
      } catch {
        // best-effort
      }
    }
    await AsyncStorage.setItem(cacheKeys().family, JSON.stringify(toSave));
    setFamily(toSave);
    familyRef.current = toSave;
  };

  const saveAgreementData = async (a: FamilyAgreement) => {
    await AsyncStorage.setItem(cacheKeys().agreement, JSON.stringify(a));
    setAgreement(a);
    if (isOnlineUser()) {
      try {
        await apiUpsertAgreement({
          id: a.id,
          familyId: a.familyId,
          rules: a.rules,
          customRules: a.customRules,
          signedAt: a.signedAt,
        });
      } catch {
        // best-effort
      }
    }
  };

  const saveProgress = async (p: UserProgress) => {
    await AsyncStorage.setItem(cacheKeys().progress, JSON.stringify(p));
    setProgress(p);
    if (isOnlineUser()) {
      try {
        const payload: ApiProgress = {
          completedLessons: p.completedLessons,
          completedQuizzes: p.completedQuizzes,
          courseProgress: p.courseProgress,
          completedChallenges: p.completedChallenges,
          activeChallenges: p.activeChallenges,
          earnedBadges: p.earnedBadges,
          assessmentScore: p.assessmentScore,
          assessmentCompletedAt: p.assessmentCompletedAt,
          assessmentResults: p.assessmentResults as Record<string, unknown>,
          challengeSteps: p.challengeSteps,
          weeklyTipIndex: p.weeklyTipIndex,
        };
        await apiSaveProgress(payload);
      } catch {
        // best-effort
      }
    }
  };

  const awardBadgesMerged = async (ids: string[]) => {
    let base = progress;
    try {
      const raw = await AsyncStorage.getItem(cacheKeys().progress);
      if (raw) base = { ...defaultProgress, ...JSON.parse(raw) };
    } catch {
      // fall back to in-memory
    }
    const merged = mergeBadges(base.earnedBadges, ids);
    if (merged.length === base.earnedBadges.length) return;
    await saveProgress({ ...base, earnedBadges: merged });
  };

  // ── Mutators ──────────────────────────────────────────────────────────────

  const initFamily = useCallback(async (name: string, familyId: string, parentId: string) => {
    const f: FamilyProfile = {
      id: familyId,
      name,
      parentId,
     familyCode: "",
      parents: [],
      children: [],
      siblings: [],
      createdAt: new Date().toISOString(),
    }
    await saveFamily(f);
  }, [user?.id]);

  const addChild = useCallback(async (name: string, ageBand: AgeBand, familyId: string) => {
    const child: Child = {
      id: "ch" + Date.now().toString() + Math.random().toString(36).substr(2, 5),
      name,
      ageBand,
      familyId,
      createdAt: new Date().toISOString(),
    };
    const fam = familyRef.current;
    const updated = fam
      ? { ...fam, children: [...fam.children, child] }
      : {
        id: familyId,
          name: "My Family",
          parentId: user?.id ?? "",
          familyCode: "",
          parents: [],
          children: [child],
          siblings: [],
          createdAt: new Date().toISOString(),
        };
    await saveFamily(updated);
    let pin: string | undefined;
    if (isOnlineUser()) {
      try {
        const res = await apiAddChild(child.id, familyId, child.name, child.ageBand);
        pin = res.pin;
      } catch (err) {
        // Offline or a server fault: keep the local child and sync later. But
        // if the server refused (e.g. the free plan's one-child limit), undo the
        // local add so the app never shows a child the server doesn't have.
        if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
          if (fam) await saveFamily(fam);
          throw err;
        }
      }
    }
    await awardBadgesMerged(["b14"]);
    return pin;
  }, [user?.id, progress]);

  const acknowledgeAgreement = useCallback(async () => {
    const { acknowledgements } = await apiAcknowledgeAgreement();
    setAgreement((prev) => {
      if (!prev) return prev;
      const next = { ...prev, acknowledgements };
      void AsyncStorage.setItem(cacheKeys().agreement, JSON.stringify(next));
      return next;
    });
  }, [user?.id]);

  const refreshFamily = useCallback(async () => {
    // Offline (local_*) accounts have no server copy to reload.
    if (user?.id && !user.id.startsWith("local_")) await loadFromServer(user.id);
  }, [user?.id]);

  const removeChild = useCallback(async (childId: string) => {
    const fam = familyRef.current;
    if (!fam) return;
    const updated = { ...fam, children: fam.children.filter(c => c.id !== childId) };
    await saveFamily(updated);
    if (isOnlineUser()) {
      try {
        await apiDeleteChild(childId);
      } catch (err) {
        // Offline: keep the local removal and sync later. If the server refused,
        // put the child back so the list matches reality.
        if (err instanceof ApiError) {
          await saveFamily(fam);
          throw err;
        }
      }
    }
  }, [user?.id]);

  const updateChild = useCallback(async (childId: string, updates: Partial<Child> & { pin?: string }) => {
    const fam = familyRef.current;
    if (!fam) return;
    const updated = {
      ...fam,
      children: fam.children.map(c => (c.id === childId ? { ...c, ...updates } : c)),
    };
    await saveFamily(updated);
    if (isOnlineUser()) {
      try {
        await apiUpdateChild(childId, {
          name: updates.name,
          ageBand: updates.ageBand,
          pin: updates.pin,
        });
      } catch { /* best-effort */ }
    }
  }, [user?.id]);

  const setChildPin = useCallback(async (childId: string, pin: string) => {
    if (!isOnlineUser()) return;
    await apiUpdateChild(childId, { pin });
  }, [user?.id]);

  const saveAgreement = useCallback(async (rules: AgreementRule[], customRules: string[]) => {
    const a: FamilyAgreement = {
      id: agreement?.id ?? ("agr" + Date.now()),
      familyId: family?.id ?? "",
      rules,
      signedAt: agreement?.signedAt ?? null,
      customRules,
    };
    await saveAgreementData(a);
  }, [agreement, family, user?.id]);

  const signAgreement = useCallback(async () => {
    if (!agreement) return;
    const updated = { ...agreement, signedAt: new Date().toISOString() };
    await saveAgreementData(updated);
    await awardBadgesMerged(["b15"]);
  }, [agreement, progress, user?.id]);

  const completeLesson = useCallback(async (lessonId: string, courseId: string, totalLessons: number) => {
    const updated = { ...progress };
    if (!updated.completedLessons.includes(lessonId)) {
      updated.completedLessons = [...updated.completedLessons, lessonId];
    }
    const courseLessons = updated.completedLessons.filter(id => id.startsWith(courseId));
    updated.courseProgress = {
      ...updated.courseProgress,
      [courseId]: Math.round((courseLessons.length / totalLessons) * 100),
    };
    updated.earnedBadges = deriveProgressBadges(updated, courses);
    const courseJustCompleted =
      updated.courseProgress[courseId] === 100 && (progress.courseProgress[courseId] ?? 0) < 100;
    await saveProgress(updated);
    submitActivityEvent("lesson_completed", { lessonId, courseId });
    if (courseJustCompleted) {
      const title = courses.find(c => c.id === courseId)?.title;
      submitActivityEvent("course_completed", { courseId, title });
    }
  }, [progress, user?.id, courses]);

  const completeQuiz = useCallback(async (quizId: string) => {
    if (progress.completedQuizzes.includes(quizId)) return;
    const updated = { ...progress, completedQuizzes: [...progress.completedQuizzes, quizId] };
    await saveProgress(updated);
    submitActivityEvent("quiz_completed", { quizId });
  }, [progress, user?.id]);

  const startChallenge = useCallback(async (challengeId: string) => {
    if (
      progress.activeChallenges.includes(challengeId) ||
      progress.completedChallenges.includes(challengeId)
    ) return;
    const updated = {
      ...progress,
      activeChallenges: [...progress.activeChallenges, challengeId],
    };
    await saveProgress(updated);
  }, [progress, user?.id]);

  const completeChallenge = useCallback(async (challengeId: string) => {
    const updated: UserProgress = {
      ...progress,
      completedChallenges: progress.completedChallenges.includes(challengeId)
        ? progress.completedChallenges
        : [...progress.completedChallenges, challengeId],
      activeChallenges: progress.activeChallenges.filter(id => id !== challengeId),
    };
    updated.earnedBadges = deriveProgressBadges(updated, courses);
    await saveProgress(updated);
    // Only the first completion counts as a milestone (parents get an alert).
    if (!progress.completedChallenges.includes(challengeId)) {
      submitActivityEvent("challenge_completed", { challengeId, title: CHALLENGES.find(c => c.id === challengeId)?.title });
    }
  }, [progress, user?.id, courses]);

  const completeChallengeStep = useCallback(async (
    challengeId: string,
    stepIndex: number,
    totalSteps: number,
  ): Promise<boolean> => {
    const current = progress.challengeSteps[challengeId] ?? [];
    const next = current.includes(stepIndex)
      ? current.filter(i => i !== stepIndex)
      : [...current, stepIndex];
    const updated: UserProgress = {
      ...progress,
      challengeSteps: { ...progress.challengeSteps, [challengeId]: next },
    };
    let justCompleted = false;
    if (totalSteps > 0 && next.length >= totalSteps && !updated.completedChallenges.includes(challengeId)) {
      updated.completedChallenges = [...updated.completedChallenges, challengeId];
      updated.activeChallenges = updated.activeChallenges.filter(id => id !== challengeId);
      updated.earnedBadges = deriveProgressBadges(updated, courses);
      justCompleted = true;
    }
    await saveProgress(updated);
    if (justCompleted) submitActivityEvent("challenge_completed", { challengeId, title: CHALLENGES.find(c => c.id === challengeId)?.title });
    return justCompleted;
  }, [progress, user?.id, courses]);

  const setAssessmentResult = useCallback(async (
    assessmentId: string,
    score: number,
    categoryScores: Record<string, { score: number; max: number }>,
  ) => {
    const completedAt = new Date().toISOString();
    const updated: UserProgress = {
      ...progress,
      assessmentResults: {
        ...progress.assessmentResults,
        [assessmentId]: { score, completedAt, categoryScores },
      },
    };
    if (assessmentId === "social-media") {
      updated.assessmentScore = score;
      updated.assessmentCompletedAt = completedAt;
    }
    updated.earnedBadges = mergeBadges(updated.earnedBadges, ["b17"]);
    await saveProgress(updated);
    submitActivityEvent("assessment_completed", { assessmentId, score });
  }, [progress, user?.id]);

  const awardBadge = useCallback(async (badgeId: string) => {
    if (progress.earnedBadges.includes(badgeId)) return;
    const updated = { ...progress, earnedBadges: [...progress.earnedBadges, badgeId] };
    await saveProgress(updated);
  }, [progress, user?.id]);

  return (
    <FamilyContext.Provider
      value={{
        family,
        agreement,
        progress,
        isLoading,
        initFamily,
        addChild,
        refreshFamily,
        acknowledgeAgreement,
        removeChild,
        updateChild,
        setChildPin,
        saveAgreement,
        signAgreement,
        completeLesson,
        completeQuiz,
        startChallenge,
        completeChallenge,
        completeChallengeStep,
        setAssessmentResult,
        awardBadge,
      }}
    >
      {children}
    </FamilyContext.Provider>
  );
}

export function useFamily() {
  const ctx = useContext(FamilyContext);
  if (!ctx) throw new Error("useFamily must be used within FamilyProvider");
  return ctx;
}
