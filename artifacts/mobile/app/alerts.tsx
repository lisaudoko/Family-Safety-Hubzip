import { router, type Href } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";

import { useAuth } from "@/context/AuthContext";
import { useColors } from "@/hooks/useColors";
import { Body, Button, Caption, Card, EmptyState, H1, LoadingSpinner } from "@/components/primitives";
import { spacing } from "@/constants/spacing";
import { apiGetAlerts, apiMarkAlertsRead, type ApiParentAlert } from "@/lib/apiClient";
import { formatRelativeTime } from "@/lib/formatRelativeTime";

// Parents' history of the alerts they also get as push notifications: Screen
// Time turned off, a device not checking in, learning milestones, the weekly
// summary and screen-view replies. Opening this screen marks them read.
export default function AlertsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<ApiParentAlert[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await apiGetAlerts();
      setAlerts(res.alerts);
      // Unread dots stay visible for this visit; the badge clears for next time.
      if (res.unreadCount > 0) void apiMarkAlertsRead().catch(() => undefined);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't load alerts.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (user?.role !== "parent") return null;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.lg, paddingBottom: insets.bottom + spacing.xxl }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          tintColor={colors.primary}
          onRefresh={async () => {
            setRefreshing(true);
            await load();
            setRefreshing(false);
          }}
        />
      }
    >
      <View style={styles.header}>
        <Button title="Back" variant="ghost" size="sm" fullWidth={false} icon="arrow-left" onPress={() => router.back()} />
      </View>
      <H1>Alerts</H1>

      {error ? (
        <Card variant="outline"><Body color={colors.destructive}>{error}</Body></Card>
      ) : alerts === null ? (
        <View style={styles.center}><LoadingSpinner /></View>
      ) : alerts.length === 0 ? (
        <EmptyState
          icon="bell"
          title="No alerts yet"
          subtitle="You'll see Screen Time changes, devices that stop checking in, finished courses and your weekly summary here."
        />
      ) : (
        alerts.map((a) => (
          <Card
            key={a.id}
            variant="outline"
            pressable={!!a.url}
            onPress={a.url ? () => router.push(a.url as Href) : undefined}
            style={styles.row}
          >
            <View style={[styles.dot, { backgroundColor: a.unread ? colors.primary : "transparent" }]} />
            <View style={{ flex: 1, gap: 2 }}>
              <Body color={colors.foreground}>{a.title}</Body>
              <Caption color={colors.mutedForeground}>{a.body}</Caption>
              <Caption color={colors.mutedForeground}>{formatRelativeTime(a.createdAt)}</Caption>
            </View>
            {a.url ? <Feather name="chevron-right" size={18} color={colors.mutedForeground} /> : null}
          </Card>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.xl, gap: spacing.md },
  header: { flexDirection: "row", justifyContent: "flex-start" },
  center: { paddingVertical: spacing.xxxl, alignItems: "center" },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
