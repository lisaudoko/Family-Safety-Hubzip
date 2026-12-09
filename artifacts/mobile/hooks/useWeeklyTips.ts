import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { apiGetTips, type ApiWeeklyTip } from "@/lib/apiClient";
import { type WeeklyTip } from "@/data/types";

const CACHE_KEY = "@dv_tips_cache";

interface TipsState {
  tips: WeeklyTip[];
  isLoading: boolean;
}

function toTips(apiTips: ApiWeeklyTip[]): WeeklyTip[] {
  return apiTips as unknown as WeeklyTip[];
}

let cachedState: TipsState | null = null;

export function useWeeklyTips(): TipsState {
  const { user, isAuthenticated } = useAuth();
  const [state, setState] = useState<TipsState>(
    cachedState ?? { tips: [], isLoading: true },
  );
  // Reload whenever the signed-in user changes. These hooks are also used by
  // providers that mount before sign-in, so "load once" would leave them empty.
  const loadedForRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    const key = isAuthenticated && user?.id ? user.id : null;
    if (loadedForRef.current === key) return;
    loadedForRef.current = key;

    (async () => {
      // Offline-only accounts have no server to ask until they sync.
      if (!isAuthenticated || !user?.id || user.id.startsWith("local_")) {
        const next = { tips: [], isLoading: false };
        setState(next);
        return;
      }

      setState((s) => ({ ...s, isLoading: true }));
      try {
        const cached = await AsyncStorage.getItem(CACHE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached) as { tips: WeeklyTip[] };
          const next = { tips: parsed.tips, isLoading: true };
          cachedState = next;
          setState(next);
        }
      } catch {
        // ignore corrupt cache
      }

      try {
        const { tips: apiTips } = await apiGetTips();
        const tips = toTips(apiTips);
        const next = { tips, isLoading: false };
        cachedState = next;
        setState(next);
        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({ tips }));
      } catch {
        // Network failure: keep whatever we loaded from cache, just stop
        // showing a loading state.
        setState(s => ({ ...s, isLoading: false }));
      }
    })();
  }, [isAuthenticated, user?.id]);

  return state;
}
