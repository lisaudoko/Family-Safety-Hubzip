import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { apiGetAlerts } from "@/lib/apiClient";

/** Parents: number of unread alerts, refreshed whenever the screen gains focus. */
export function useAlertsUnread(enabled: boolean): number {
  const [count, setCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      if (!enabled) return;
      let cancelled = false;
      apiGetAlerts()
        .then((res) => {
          if (!cancelled) setCount(res.unreadCount);
        })
        .catch(() => {
          // offline: keep the last known count
        });
      return () => {
        cancelled = true;
      };
    }, [enabled]),
  );

  return count;
}
