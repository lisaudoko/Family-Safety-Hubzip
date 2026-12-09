import { router } from "expo-router";
import { useEffect } from "react";

/**
 * Render this instead of calling router.back() while rendering (a side effect
 * during render warns and can fire twice). Leaves the screen once mounted; if
 * there's nothing to go back to (e.g. a deep link), goes Home.
 */
export function GoBack() {
  useEffect(() => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)");
  }, []);
  return null;
}
