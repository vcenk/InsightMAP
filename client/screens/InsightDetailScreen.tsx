import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows, Typography } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { getRecording, formatDuration, formatDate } from "@/lib/storage";
import { MEETING_TYPES, SUMMARY_TYPES, FRAMEWORK_TYPES } from "@/types/recording";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type InsightDetailRouteProp = RouteProp<RootStackParamList, "InsightDetail">;

type TabType = "transcript" | "summaries" | "diagrams";

export default function InsightDetailScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<InsightDetailRouteProp>();
  const { theme } = useTheme();
  const { recordingId } = route.params;

  const [activeTab, setActiveTab] = useState<TabType>("summaries");

  const { data: recording, isLoading } = useQuery({
    queryKey: ["recording", recordingId],
    queryFn: () => getRecording(recordingId),
  });

  const meetingTypeLabel = useMemo(
    () =>
      MEETING_TYPES.find((t) => t.value === recording?.meetingType)?.label ||
      "General",
    [recording?.meetingType]
  );

  const handleTabChange = useCallback((tab: TabType) => {
    setActiveTab(tab);
    Haptics.selectionAsync();
  }, []);

  const handleExport = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, []);

  if (isLoading || !recording) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <View style={styles.loadingContainer}>
          <ThemedText type="body">Loading...</ThemedText>
        </View>
      </View>
    );
  }

  const tabs: { key: TabType; label: string; icon: keyof typeof Feather.glyphMap }[] = [
    { key: "transcript", label: "Transcript", icon: "file-text" },
    { key: "summaries", label: "Summaries", icon: "list" },
    { key: "diagrams", label: "Diagrams", icon: "git-branch" },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{
          paddingTop: headerHeight + Spacing.xl,
          paddingBottom: insets.bottom + Spacing.xl + 80,
          paddingHorizontal: Spacing.lg,
        }}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
      >
        <Animated.View
          entering={FadeIn.duration(300)}
          style={[
            styles.metadataCard,
            { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
          ]}
        >
          <View style={styles.metadataHeader}>
            <ThemedText type="h1" style={styles.title}>
              {recording.title}
            </ThemedText>
            <Pressable
              onPress={() => {}}
              hitSlop={12}
              style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
            >
              <Feather name="edit-2" size={18} color={theme.textSecondary} />
            </Pressable>
          </View>
          <View style={styles.metadataRow}>
            <View style={styles.metaItem}>
              <Feather name="clock" size={14} color={theme.textSecondary} />
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {formatDuration(recording.duration)}
              </ThemedText>
            </View>
            <View style={styles.metaItem}>
              <Feather name="calendar" size={14} color={theme.textSecondary} />
              <ThemedText type="small" style={{ color: theme.textSecondary }}>
                {formatDate(recording.createdAt)}
              </ThemedText>
            </View>
            <View style={[styles.typeTag, { backgroundColor: theme.primary + "15" }]}>
              <ThemedText
                type="caption"
                style={{ color: theme.primary, fontWeight: "500" }}
              >
                {meetingTypeLabel}
              </ThemedText>
            </View>
          </View>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.duration(300).delay(100)}
          style={styles.tabContainer}
        >
          <View
            style={[
              styles.tabBar,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            {tabs.map((tab) => (
              <Pressable
                key={tab.key}
                onPress={() => handleTabChange(tab.key)}
                style={[
                  styles.tab,
                  activeTab === tab.key && {
                    backgroundColor: theme.backgroundDefault,
                  },
                ]}
              >
                <Feather
                  name={tab.icon}
                  size={16}
                  color={activeTab === tab.key ? theme.accent : theme.textSecondary}
                />
                <ThemedText
                  type="small"
                  style={{
                    color: activeTab === tab.key ? theme.text : theme.textSecondary,
                    fontWeight: activeTab === tab.key ? "600" : "400",
                  }}
                >
                  {tab.label}
                </ThemedText>
              </Pressable>
            ))}
          </View>

          <View style={styles.tabContent}>
            {activeTab === "transcript" ? (
              <Animated.View entering={FadeIn.duration(200)}>
                <View
                  style={[
                    styles.transcriptCard,
                    { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
                  ]}
                >
                  <ThemedText type="body" style={styles.transcriptText}>
                    {recording.transcript || "No transcript available yet."}
                  </ThemedText>
                </View>
              </Animated.View>
            ) : null}

            {activeTab === "summaries" ? (
              <Animated.View entering={FadeIn.duration(200)}>
                {recording.summaries && recording.summaries.length > 0 ? (
                  recording.summaries.map((summary) => {
                    const summaryType = SUMMARY_TYPES.find(
                      (t) => t.value === summary.type
                    );
                    return (
                      <View
                        key={summary.id}
                        style={[
                          styles.summaryCard,
                          { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
                        ]}
                      >
                        <View style={styles.summaryHeader}>
                          <View>
                            <ThemedText type="h3">{summaryType?.label} Summary</ThemedText>
                            <ThemedText
                              type="caption"
                              style={{ color: theme.textSecondary }}
                            >
                              {summaryType?.description}
                            </ThemedText>
                          </View>
                          <Pressable
                            onPress={() => {}}
                            hitSlop={12}
                            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
                          >
                            <Feather name="edit-2" size={16} color={theme.textSecondary} />
                          </Pressable>
                        </View>
                        <View style={styles.bulletList}>
                          {summary.bullets.map((bullet) => (
                            <View key={bullet.id} style={styles.bulletItem}>
                              <View
                                style={[
                                  styles.bulletDot,
                                  { backgroundColor: theme.accent },
                                ]}
                              />
                              <ThemedText type="body" style={styles.bulletText}>
                                {bullet.text}
                              </ThemedText>
                            </View>
                          ))}
                        </View>
                      </View>
                    );
                  })
                ) : (
                  <View
                    style={[
                      styles.emptyCard,
                      { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
                    ]}
                  >
                    <Feather name="file-text" size={32} color={theme.textTertiary} />
                    <ThemedText
                      type="body"
                      style={{ color: theme.textSecondary, textAlign: "center" }}
                    >
                      No summaries generated yet
                    </ThemedText>
                  </View>
                )}
              </Animated.View>
            ) : null}

            {activeTab === "diagrams" ? (
              <Animated.View entering={FadeIn.duration(200)}>
                {recording.frameworks && recording.frameworks.length > 0 ? (
                  recording.frameworks.map((framework) => {
                    const frameworkType = FRAMEWORK_TYPES.find(
                      (t) => t.value === framework.type
                    );
                    return (
                      <Pressable
                        key={framework.id}
                        onPress={() => navigation.navigate("DiagramViewer", { recordingId, frameworkId: framework.id })}
                        style={[
                          styles.frameworkCard,
                          { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
                        ]}
                      >
                        <View style={styles.frameworkPreview}>
                          {frameworkType?.image ? (
                            <Animated.Image
                              source={frameworkType.image}
                              style={styles.frameworkImage}
                              resizeMode="cover"
                            />
                          ) : null}
                        </View>
                        <View style={styles.frameworkInfo}>
                          <ThemedText type="h3">{frameworkType?.label}</ThemedText>
                          <ThemedText
                            type="small"
                            style={{ color: theme.textSecondary }}
                          >
                            {framework.nodes.length} nodes
                          </ThemedText>
                        </View>
                        <Feather name="chevron-right" size={20} color={theme.textTertiary} />
                      </Pressable>
                    );
                  })
                ) : (
                  <View
                    style={[
                      styles.emptyCard,
                      { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
                    ]}
                  >
                    <Feather name="git-branch" size={32} color={theme.textTertiary} />
                    <ThemedText
                      type="body"
                      style={{ color: theme.textSecondary, textAlign: "center" }}
                    >
                      No diagrams generated yet
                    </ThemedText>
                  </View>
                )}
              </Animated.View>
            ) : null}
          </View>
        </Animated.View>
      </ScrollView>

      <View
        style={[
          styles.exportButton,
          { bottom: insets.bottom + Spacing.lg },
        ]}
      >
        <Pressable
          onPress={handleExport}
          style={[
            styles.exportButtonInner,
            { backgroundColor: theme.accent },
            Shadows.floating,
          ]}
        >
          <Feather name="share" size={20} color="#FFFFFF" />
          <ThemedText type="body" style={{ color: "#FFFFFF", fontWeight: "600" }}>
            Export
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollView: {
    flex: 1,
  },
  metadataCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginBottom: Spacing.xl,
  },
  metadataHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  title: {
    flex: 1,
    marginRight: Spacing.md,
    fontFamily: Typography.h1.fontFamily,
  },
  metadataRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.lg,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  typeTag: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
  },
  tabContainer: {
    flex: 1,
  },
  tabBar: {
    flexDirection: "row",
    padding: 4,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.lg,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
  },
  tabContent: {
    flex: 1,
  },
  transcriptCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
  transcriptText: {
    lineHeight: 24,
  },
  summaryCard: {
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: Spacing.lg,
  },
  bulletList: {
    gap: Spacing.md,
  },
  bulletItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.md,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 8,
  },
  bulletText: {
    flex: 1,
  },
  frameworkCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  frameworkPreview: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
    marginRight: Spacing.md,
  },
  frameworkImage: {
    width: "100%",
    height: "100%",
  },
  frameworkInfo: {
    flex: 1,
  },
  emptyCard: {
    padding: Spacing["3xl"],
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    alignItems: "center",
    gap: Spacing.md,
  },
  exportButton: {
    position: "absolute",
    right: Spacing.lg,
  },
  exportButtonInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
  },
});
