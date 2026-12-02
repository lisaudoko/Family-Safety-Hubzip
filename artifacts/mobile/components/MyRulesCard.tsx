import { router, type Href } from "expo-router";
import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { Feather } from "@expo/vector-icons";

import { Body, BodyStrong, Caption, Card } from "@/components/primitives";
import { useColors } from "@/hooks/useColors";
import { spacing } from "@/constants/spacing";
import { apiGetDevicePolicy, type EffectivePolicy } from "@/lib/apiClient";
import { getOrCreateDeviceId } from "@/lib/deviceSync";
import { useFamily } from "@/context/FamilyContext";

function formatTime(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  if (h === undefined || m === undefined || Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** The rules a parent set, in plain words, for the child. Read-only. */
export function describePolicy(policy: EffectivePolicy): string[] {
  const lines: string[] = [];
  const limit = policy.screenTimeLimitMinutes.value;
  if (limit) {
    const h = Math.floor(limit / 60);
    const m = limit % 60;
    lines.push(`Screen time: up to ${[h ? `${h} hr` : "", m ? `${m} min` : ""].filter(Boolean).join(" ")} a day`);
  }
  if (policy.bedtimeStart.value && policy.bedtimeEnd.value) {
    lines.push(`Bedtime: ${formatTime(policy.bedtimeStart.value)} to ${formatTime(policy.bedtimeEnd.value)}`);
  }
  if (policy.blockNewAppInstalls.value) lines.push("New apps can't be installed without a parent");
  if (policy.blockSafari.value) lines.push("The web browser is turned off");
  if (policy.blockExplicitContent.value) lines.push("Adult websites are blocked");
  if (policy.requireParentApproval.value) lines.push("Some things need a parent's OK");
  return lines;
}

// Child Home: what applies on this device and the family agreement status.
export function MyRulesCard() {
  const colors = useColors();
  const { agreement } = useFamily();
  const [lines, setLines] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const deviceId = await getOrCreateDeviceId();
        const { policy } = await apiGetDevicePolicy(deviceId);
        if (!cancelled) setLines(describePolicy(policy));
      } catch {
        // A device that hasn't synced yet has no policy to show.
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Card variant="outline" style={{ gap: spacing.sm }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
        <Feather name="list" size={18} color={colors.primary} />
        <BodyStrong color={colors.foreground}>My rules</BodyStrong>
      </View>
      {lines === null ? (
        <Caption color={colors.mutedForeground}>
          {failed ? "Your rules will show up here once this device has connected." : "Loading…"}
        </Caption>
      ) : lines.length === 0 ? (
        <Caption color={colors.mutedForeground}>Your parents haven&apos;t set any device limits yet.</Caption>
      ) : (
        lines.map((l) => (
          <View key={l} style={{ flexDirection: "row", gap: spacing.sm }}>
            <Feather name="check" size={14} color={colors.success} style={{ marginTop: 3 }} />
            <Body color={colors.foreground} style={{ flex: 1 }}>{l}</Body>
          </View>
        ))
      )}
      {agreement && (
        <Caption
          color={colors.primary}
          onPress={() => router.push("/agreement" as Href)}
          style={{ marginTop: spacing.xs }}
        >
          Read our family agreement →
        </Caption>
      )}
    </Card>
  );
}
