import React from "react";
import { StyleSheet, View, Pressable } from "react-native";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { Recording, MEETING_TYPES } from "@/types/recording";
import { formatDuration, formatDate } from "@/lib/storage";

interface RecordingCardProps {
  recording: Recording;
  onPress: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function RecordingCard({ recording, onPress }: RecordingCardProps) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.98, { damping: 15, stiffness: 150 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const meetingTypeLabel = MEETING_TYPES.find(
    (t) => t.value === recording.meetingType
  )?.label || "General";

  const summaryPreview = recording.summaries?.[0]?.bullets?.[0]?.text;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.card,
        { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
        animatedStyle,
      ]}
      testID={`recording-card-${recording.id}`}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <ThemedText type="h3" numberOfLines={1} style={styles.title}>
            {recording.title}
          </ThemedText>
          {recording.isProcessing ? (
            <View style={[styles.badge, { backgroundColor: theme.accent + "20" }]}>
              <ThemedText
                type="caption"
                style={[styles.badgeText, { color: theme.accent }]}
              >
                Processing
              </ThemedText>
            </View>
          ) : null}
        </View>
        <View style={styles.meta}>
          <View style={styles.metaItem}>
            <Feather name="clock" size={12} color={theme.textSecondary} />
            <ThemedText
              type="caption"
              style={[styles.metaText, { color: theme.textSecondary }]}
            >
              {formatDuration(recording.duration)}
            </ThemedText>
          </View>
          <View style={styles.metaItem}>
            <Feather name="calendar" size={12} color={theme.textSecondary} />
            <ThemedText
              type="caption"
              style={[styles.metaText, { color: theme.textSecondary }]}
            >
              {formatDate(recording.createdAt)}
            </ThemedText>
          </View>
          <View
            style={[
              styles.typeTag,
              { backgroundColor: theme.primary + "15" },
            ]}
          >
            <ThemedText
              type="caption"
              style={[styles.typeTagText, { color: theme.primary }]}
            >
              {meetingTypeLabel}
            </ThemedText>
          </View>
        </View>
      </View>
      {summaryPreview ? (
        <ThemedText
          type="small"
          numberOfLines={2}
          style={[styles.preview, { color: theme.textSecondary }]}
        >
          {summaryPreview}
        </ThemedText>
      ) : null}
      <View style={styles.footer}>
        <View style={styles.stats}>
          {recording.summaries && recording.summaries.length > 0 ? (
            <View style={styles.stat}>
              <Feather name="file-text" size={14} color={theme.textTertiary} />
              <ThemedText
                type="caption"
                style={{ color: theme.textTertiary }}
              >
                {recording.summaries.length} summaries
              </ThemedText>
            </View>
          ) : null}
          {recording.frameworks && recording.frameworks.length > 0 ? (
            <View style={styles.stat}>
              <Feather name="git-branch" size={14} color={theme.textTertiary} />
              <ThemedText
                type="caption"
                style={{ color: theme.textTertiary }}
              >
                {recording.frameworks.length} diagrams
              </ThemedText>
            </View>
          ) : null}
        </View>
        <Feather name="chevron-right" size={20} color={theme.textTertiary} />
      </View>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  header: {
    marginBottom: Spacing.sm,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.xs,
  },
  title: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  badgeText: {
    fontFamily: Typography.small.fontFamily,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {},
  typeTag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  typeTagText: {
    fontWeight: "500",
  },
  preview: {
    marginBottom: Spacing.md,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stats: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.lg,
  },
  stat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
});
