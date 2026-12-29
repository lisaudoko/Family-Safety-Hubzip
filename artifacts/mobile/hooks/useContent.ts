import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { apiGetContent } from "@/lib/apiClient";
import type { Assessment, Challenge } from "@/data/types";

const CACHE_KEY = "@dv_content_cache";

export interface AgreementRuleDef {
  id: string;
  category: string;
  rule: string;
  ageBands: string[];
}

interface ContentState {
  challenges: Challenge[];
  assessments: Assessment[];
  agreementRules: AgreementRuleDef[];
  isLoading: boolean;
}

const EMPTY = { challenges: [], assessments: [], agreementRules: [] };

// Parent and child catalogues differ, so memory and device caches are per user.
let cachedState: ContentState | null = null;
let cachedFor: string | null = null;

/**
 * Challenges, self-assessments and agreement rules from the server (cached on
 * the device after the first load, so they work offline afterwards). Before the
 * first successful load the lists are empty; screens show a loading or
 * "connect to load" state.
 */
export function useContent(): ContentState {
  const { user, isAuthenticated } = useAuth();
  const [state, setState] = useState<ContentState>(
    cachedState && cachedFor === (user?.id ?? null) ? cachedState : { ...EMPTY, isLoading: true },
  );
  // Reload whenever the signed-in user changes. These hooks are also used by
  // providers that mount before sign-in, so "load once" would leave them empty.
  const loadedForRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const key = isAuthenticated && user?.id ? user.id : null;
    if (loadedForRef.current === key) return;
    loadedForRef.current = key;
    const cacheKey = `${CACHE_KEY}_${key ?? "anon"}`;
    // Never show the previous user's content while this one loads.
    if (cachedFor !== key) {
      cachedState = null;
      cachedFor = key;
      setState({ ...EMPTY, isLoading: true });
    }

    (async () => {
      // Offline-only accounts have no server to ask until they sync.
      if (!isAuthenticated || !user?.id || user.id.startsWith("local_")) {
        const next = { ...EMPTY, isLoading: false };
        setState(next);
        return;
      }

      setState((s) => ({ ...s, isLoading: true }));
      try {
        const cached = await AsyncStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached) as Omit<ContentState, "isLoading">;
          const next = { ...EMPTY, ...parsed, isLoading: true };
          cachedState = next;
          setState(next);
        }
      } catch {
        // ignore a corrupt cache
      }

      try {
        const data = await apiGetContent();
        const next: ContentState = {
          challenges: data.challenges as Challenge[],
          assessments: data.assessments as Assessment[],
          agreementRules: data.agreementRules,
          isLoading: false,
        };
        cachedState = next;
        setState(next);
        await AsyncStorage.setItem(
          cacheKey,
          JSON.stringify({ challenges: next.challenges, assessments: next.assessments, agreementRules: next.agreementRules }),
        );
      } catch {
        // Offline: keep what came from the cache, just stop the loading state.
        setState((s) => ({ ...s, isLoading: false }));
      }
    })();
  }, [isAuthenticated, user?.id]);

  return state;
}
