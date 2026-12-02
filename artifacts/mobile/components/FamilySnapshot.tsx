import { router, type Href } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";

import { useFamily } from "@/context/FamilyContext";
import { useColors } from "@/hooks/useColors";
import { Avatar, Badge, Body, Caption, Card, SectionHeader } from "@/components/primitives";
import { spacing } from "@/constants/spacing";
import {
  apiGetActiveScreenShares,
  apiGetDevices,
  type ApiDevice,
  type ApiScreenShareRequest,
} from "@/lib/apiClient";
import { formatRelativeTime } from "@/lib/formatRelativeTime";

const SYNC_RANK: Record<ApiDevice["syncStatus"], number> = { online: 0, recent: 1, stale: 2 };

// Parent Home: each child at a glance. Read-only; tapping a row opens the
// child's page (devices, rules, learning progress, screen view request).
export function FamilySnapshot({ refreshSignal = 0 }: { refreshSignal?: number }) {
  const colors = useColors();
  const { family } = useFamily();
  const [devices, setDevices] = useState<ApiDevice[] | null>(null);
  const [shares, setShares] = useState<ApiScreenShareRequest[]>([]);
  const [offline, setOffline] = useState(false);

  const load = useCallback(async () => {
    try {
      const [d, s] = await Promise.all([
        apiGetDevices(),
        apiGetActiveScreenShares().catch(() => ({ requests: [] as ApiScreenShareRequest[] })),
      ]);
      setDevices(d.devices);
      setShares(s.requests);
      setOffline(false);
    } catch {
      setOffline(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, refreshSignal]);

  const children = family?.children ?? [];
  if (children.length === 0) return null;

  return (
    <View style={styles.section}>
      <SectionHeader title="Your Family Right Now" />
      {children.map((child) => {
        const mine = (devices ?? []).filter((d) => d.ownerId === child.id);
        const best = [...mine].sort((a, b) => SYNC_RANK[a.syncStatus] - SYNC_RANK[b.syncStatus])[0];
        const screenTime = mine.map((d) => d.permissionStatus?.screen_time).find((v) => v !== undefined);
        const share = shares.find((r) => r.childId === child.id);

        let line = "No device linked yet";
        let lineColor = colors.mutedForeground;
        if (devices === null) line = offline ? "Couldn't load. Pull to refresh." : "Loading…";
        else if (best) {
          line =
            best.syncStatus === "online"
              ? `${best.name} · Online now`
              : `${best.name} · Last seen ${formatRelativeTime(best.lastSyncedAt)}`;
          lineColor = best.syncStatus === "stale" ? colors.destructive : colors.mutedForeground;
        }

        return (
          <Card
            key={child.id}
            variant="outline"
            pressable
            onPress={() => router.push({ pathname: "/child/[id]", params: { id: child.id } })}
            style={styles.row}
          >
            <Avatar initial={child.name[0] ?? "?"} />
            <View style={styles.main}>
              <Body color={colors.foreground}>{child.name}</Body>
              <Caption color={lineColor}>{line}</Caption>
              <View style={styles.chips}>
                {screenTime === "approved" && <Badge label="Screen Time on" tone={colors.success} variant="soft" />}
                {screenTime !== undefined && screenTime !== "approved" && (
                  <Badge label="Screen Time off" tone={colors.warning} variant="soft" icon="alert-triangle" />
                )}
                {share && (
                  <TouchableOpacity onPress={() => router.push(`/screen-share/${share.id}` as Href)}>
                    <Badge
                      label={share.status === "accepted" ? "Screen view live" : "Screen view requested"}
                      tone={colors.primary}
                      variant="soft"
                      icon="monitor"
                    />
                  </TouchableOpacity>
                )}
              </View>
            </View>
            <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
          </Card>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  main: { flex: 1, gap: 2 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs, marginTop: spacing.xs },
});
