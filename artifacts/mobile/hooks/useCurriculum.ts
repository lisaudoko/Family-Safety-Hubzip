import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { apiGetCurriculum, type ApiBadge, type ApiFullCourse } from "@/lib/apiClient";
import { type Course, type Badge } from "@/data/types";

const CACHE_KEY = "@dv_curriculum_cache";

interface CurriculumState {
  courses: Course[];
  badges: Badge[];
  isLoading: boolean;
  /** The last attempt to reach the server failed (so empty courses means "couldn't load", not "none exist"). */
  error: boolean;
}

function toCourses(apiCourses: ApiFullCourse[]): Course[] {
  return apiCourses as unknown as Course[];
}

function toBadges(apiBadges: ApiBadge[]): Badge[] {
  return apiBadges as unknown as Badge[];
}

// Parents and children see different catalogues, so the in-memory copy and the
// on-device cache are both keyed by the signed-in user.
let cachedState: CurriculumState | null = null;
let cachedFor: string | null = null;

export function useCurriculum(): CurriculumState {
  const { user, isAuthenticated } = useAuth();
  const [state, setState] = useState<CurriculumState>(
    cachedState && cachedFor === (user?.id ?? null)
      ? cachedState
      : { courses: [], badges: [], isLoading: true, error: false },
  );
  // Reload whenever the signed-in user changes. These hooks are also used by
  // providers that mount before sign-in, so "load once" would leave them empty.
  const loadedForRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const key = isAuthenticated && user?.id ? user.id : null;
    if (loadedForRef.current === key) return;
    loadedForRef.current = key;
    const cacheKey = `${CACHE_KEY}_${key ?? "anon"}`;
    // Never show the previous user's catalogue while this one loads.
    if (cachedFor !== key) {
      cachedState = null;
      cachedFor = key;
      setState({ courses: [], badges: [], isLoading: true, error: false });
    }

    (async () => {
      // Offline-only accounts have no server to ask until they sync.
      if (!isAuthenticated || !user?.id || user.id.startsWith("local_")) {
        const next = { courses: [], badges: [], isLoading: false, error: false };
        setState(next);
        return;
      }

      setState((s) => ({ ...s, isLoading: true, error: false }));
      try {
        const cached = await AsyncStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached) as { courses: Course[]; badges: Badge[] };
          const next = { courses: parsed.courses, badges: parsed.badges, isLoading: true, error: false };
          cachedState = next;
          setState(next);
        }
      } catch {
        // ignore corrupt cache
      }

      try {
        const { courses: apiCourses, badges: apiBadges } = await apiGetCurriculum();
        const courses = toCourses(apiCourses);
        const badges = toBadges(apiBadges);
        const next = { courses, badges, isLoading: false, error: false };
        cachedState = next;
        setState(next);
        await AsyncStorage.setItem(cacheKey, JSON.stringify({ courses, badges }));
      } catch {
        // Network or server failure: keep whatever we loaded from cache, stop
        // showing a loading state, and flag it so screens can say why it's empty.
        setState(s => ({ ...s, isLoading: false, error: true }));
      }
    })();
  }, [isAuthenticated, user?.id]);

  return state;
}
