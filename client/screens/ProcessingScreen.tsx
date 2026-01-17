import React, { useState, useEffect, useCallback } from "react";
import { View, StyleSheet } from "react-native";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
  FadeIn,
  FadeInUp,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Typography } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { getRecording, saveRecording } from "@/lib/storage";
import { queryClient } from "@/lib/query-client";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
type ProcessingRouteProp = RouteProp<RootStackParamList, "Processing">;

const PROCESSING_STEPS = [
  { label: "Transcribing audio", duration: 2000 },
  { label: "Analyzing content", duration: 1500 },
  { label: "Generating summary", duration: 2000 },
  { label: "Creating diagrams", duration: 1500 },
  { label: "Finalizing insights", duration: 1000 },
];

export default function ProcessingScreen() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ProcessingRouteProp>();
  const { theme } = useTheme();
  const { recordingId } = route.params;

  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 1500, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const spinnerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const simulateProcessing = useCallback(async () => {
    let totalProgress = 0;
    const stepWeight = 100 / PROCESSING_STEPS.length;

    for (let i = 0; i < PROCESSING_STEPS.length; i++) {
      setCurrentStep(i);
      const step = PROCESSING_STEPS[i];

      const startProgress = totalProgress;
      const endProgress = totalProgress + stepWeight;
      const steps = 20;
      const stepDuration = step.duration / steps;

      for (let j = 0; j <= steps; j++) {
        await new Promise((resolve) => setTimeout(resolve, stepDuration));
        const currentProgress = startProgress + (stepWeight * j) / steps;
        setProgress(Math.round(currentProgress));
      }

      totalProgress = endProgress;
    }

    const recording = await getRecording(recordingId);
    if (recording) {
      const updatedRecording = {
        ...recording,
        isProcessing: false,
        processingProgress: 100,
        transcript: "This is a sample transcript of the meeting. The team discussed project timelines, resource allocation, and key deliverables for Q1. Action items were assigned to various team members.",
        summaries: [
          {
            id: "summary-1",
            type: "executive" as const,
            length: "standard" as const,
            bullets: [
              { id: "b1", text: "Q1 project timeline confirmed with key milestones", timestamp: 120 },
              { id: "b2", text: "Resource allocation approved for development team", timestamp: 340 },
              { id: "b3", text: "Three critical deliverables identified for end of quarter", timestamp: 560 },
              { id: "b4", text: "Weekly sync meetings scheduled for progress tracking", timestamp: 780 },
              { id: "b5", text: "Risk assessment to be completed by next week", timestamp: 900 },
            ],
          },
        ],
        frameworks: [
          {
            id: "fw-1",
            type: "mindmap" as const,
            nodes: [
              { id: "n1", text: "Q1 Planning" },
              { id: "n2", text: "Timeline", parentId: "n1" },
              { id: "n3", text: "Resources", parentId: "n1" },
              { id: "n4", text: "Deliverables", parentId: "n1" },
              { id: "n5", text: "Risks", parentId: "n1" },
            ],
          },
        ],
      };

      await saveRecording(updatedRecording);
      queryClient.invalidateQueries({ queryKey: ["recordings"] });
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    navigation.replace("InsightDetail", { recordingId });
  }, [recordingId, navigation]);

  useEffect(() => {
    simulateProcessing();
  }, [simulateProcessing]);

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <Animated.View entering={FadeIn.duration(400)} style={styles.content}>
        <Animated.View style={[styles.spinner, spinnerStyle]}>
          <View
            style={[
              styles.spinnerCircle,
              {
                borderColor: theme.backgroundSecondary,
                borderTopColor: theme.accent,
              },
            ]}
          />
        </Animated.View>

        <View style={styles.progressContainer}>
          <View
            style={[
              styles.progressBar,
              { backgroundColor: theme.backgroundSecondary },
            ]}
          >
            <Animated.View
              style={[
                styles.progressFill,
                {
                  backgroundColor: theme.accent,
                  width: `${progress}%`,
                },
              ]}
            />
          </View>
          <ThemedText type="caption" style={{ color: theme.textSecondary }}>
            {progress}%
          </ThemedText>
        </View>

        <Animated.View entering={FadeInUp.duration(300)} key={currentStep}>
          <ThemedText type="h2" style={styles.stepLabel}>
            {PROCESSING_STEPS[currentStep]?.label || "Processing..."}
          </ThemedText>
        </Animated.View>

        <ThemedText
          type="small"
          style={[styles.subtitle, { color: theme.textSecondary }]}
        >
          Please wait while we analyze your recording
        </ThemedText>

        <View style={styles.steps}>
          {PROCESSING_STEPS.map((step, index) => (
            <View key={step.label} style={styles.stepRow}>
              <View
                style={[
                  styles.stepDot,
                  {
                    backgroundColor:
                      index < currentStep
                        ? theme.success
                        : index === currentStep
                        ? theme.accent
                        : theme.backgroundSecondary,
                  },
                ]}
              />
              <ThemedText
                type="small"
                style={{
                  color:
                    index <= currentStep
                      ? theme.text
                      : theme.textTertiary,
                }}
              >
                {step.label}
              </ThemedText>
            </View>
          ))}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xl,
  },
  spinner: {
    marginBottom: Spacing["3xl"],
  },
  spinnerCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
  },
  progressContainer: {
    width: "100%",
    maxWidth: 300,
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: Spacing["2xl"],
  },
  progressBar: {
    width: "100%",
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  stepLabel: {
    textAlign: "center",
    marginBottom: Spacing.sm,
    fontFamily: Typography.h1.fontFamily,
  },
  subtitle: {
    textAlign: "center",
    marginBottom: Spacing["3xl"],
  },
  steps: {
    gap: Spacing.md,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  stepDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
