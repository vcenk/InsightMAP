import React from "react";
import { StyleSheet, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows } from "@/constants/theme";

interface UsageCardProps {
  usedMinutes: number;
  totalMinutes: number;
  tier: "free" | "pro";
}

export function UsageCard({ usedMinutes, totalMinutes, tier }: UsageCardProps) {
  const { theme } = useTheme();
  const progress = Math.min(usedMinutes / totalMinutes, 1);

  return (
    <Animated.View
      entering={FadeInDown.duration(400).delay(100)}
      style={[
        styles.card,
        { backgroundColor: theme.primary },
        Shadows.medium,
      ]}
    >
      <View style={styles.header}>
        <View style={styles.tierBadge}>
          <ThemedText type="caption" style={styles.tierText}>
            {tier === "pro" ? "PRO" : "FREE"}
          </ThemedText>
        </View>
        <ThemedText type="small" style={styles.subtitle}>
          Recording Minutes
        </ThemedText>
      </View>
      <View style={styles.usage}>
        <ThemedText type="display" style={styles.usageNumber}>
          {totalMinutes - usedMinutes}
        </ThemedText>
        <ThemedText type="body" style={styles.usageLabel}>
          minutes remaining
        </ThemedText>
      </View>
      <View style={styles.progressContainer}>
        <View style={styles.progressBackground}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${progress * 100}%`,
                backgroundColor:
                  progress > 0.8 ? theme.error : theme.accent,
              },
            ]}
          />
        </View>
        <ThemedText type="caption" style={styles.progressText}>
          {usedMinutes} of {totalMinutes} min used
        </ThemedText>
      </View>
      {tier === "free" ? (
        <View style={styles.upgradeRow}>
          <Feather name="zap" size={14} color={theme.accent} />
          <ThemedText type="small" style={[styles.upgradeText, { color: theme.accent }]}>
            Upgrade to Pro for unlimited
          </ThemedText>
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  tierBadge: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  tierText: {
    color: "#FFFFFF",
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  subtitle: {
    color: "rgba(255,255,255,0.7)",
  },
  usage: {
    marginBottom: Spacing.lg,
  },
  usageNumber: {
    color: "#FFFFFF",
    fontSize: 48,
    lineHeight: 56,
  },
  usageLabel: {
    color: "rgba(255,255,255,0.8)",
  },
  progressContainer: {
    marginBottom: Spacing.md,
  },
  progressBackground: {
    height: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 3,
    marginBottom: Spacing.xs,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  progressText: {
    color: "rgba(255,255,255,0.6)",
  },
  upgradeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.xs,
  },
  upgradeText: {
    fontWeight: "500",
  },
});
