import { useEffect, useState } from "react";
import { apiGetChildProgress, ApiChildProgress } from "@/lib/apiClient";

export function useChildProgress(childId?: string) {
  const [progress, setProgress] = useState<ApiChildProgress["progress"]>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadProgress() {
    if (!childId) return;

    setLoading(true);
    setError(null);
    try {
      const res = await apiGetChildProgress(childId);
      setProgress(res.progress);
    } catch (e) {
      // Offline or server error: keep whatever was shown before.
      setError(e instanceof Error ? e.message : "Couldn't load progress.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProgress();
  }, [childId]);

  return {
    progress,
    loading,
    error,
    refresh: loadProgress,
  };
}
