import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { Audio } from "expo-audio";
import * as DocumentPicker from "expo-document-picker";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
  FadeIn,
  FadeInUp,
} from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { Button } from "@/components/Button";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows, Typography } from "@/constants/theme";
import { MeetingType, MEETING_TYPES } from "@/types/recording";
import { generateId, saveRecording } from "@/lib/storage";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { queryClient } from "@/lib/query-client";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function RecordScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const { theme } = useTheme();

  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [selectedMeetingType, setSelectedMeetingType] =
    useState<MeetingType>("general");
  const [permissionStatus, setPermissionStatus] = useState<string | null>(null);

  const recordingRef = useRef<Audio.Recording | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const recordScale = useSharedValue(1);
  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.5);

  useEffect(() => {
    checkPermission();
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isRecording) {
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.3, { duration: 800, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 800, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
      pulseOpacity.value = withRepeat(
        withSequence(
          withTiming(0.2, { duration: 800 }),
          withTiming(0.5, { duration: 800 })
        ),
        -1,
        false
      );
    } else {
      pulseScale.value = withTiming(1);
      pulseOpacity.value = withTiming(0);
    }
  }, [isRecording]);

  const recordAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: recordScale.value }],
  }));

  const pulseAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));

  const checkPermission = async () => {
    try {
      const { status } = await Audio.requestPermissionsAsync();
      setPermissionStatus(status);
    } catch (error) {
      console.error("Error checking permission:", error);
    }
  };

  const startRecording = async () => {
    try {
      if (permissionStatus !== "granted") {
        await checkPermission();
        if (permissionStatus !== "granted") {
          Alert.alert(
            "Permission Required",
            "Please grant microphone permission to record meetings."
          );
          return;
        }
      }

      await Audio.setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      const recording = new Audio.Recording();
      await recording.prepareToRecord(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      await recording.startAsync();
      recordingRef.current = recording;

      setIsRecording(true);
      setRecordingDuration(0);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

      timerRef.current = setInterval(() => {
        setRecordingDuration((prev) => prev + 1);
      }, 1000);
    } catch (error) {
      console.error("Error starting recording:", error);
      Alert.alert("Error", "Failed to start recording. Please try again.");
    }
  };

  const stopRecording = async () => {
    try {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }

      if (recordingRef.current) {
        await recordingRef.current.stopAndUnloadAsync();
        const uri = recordingRef.current.getURI();
        recordingRef.current = null;

        setIsRecording(false);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

        const newRecording = {
          id: generateId(),
          title: `${MEETING_TYPES.find((t) => t.value === selectedMeetingType)?.label} Meeting`,
          duration: recordingDuration,
          createdAt: new Date().toISOString(),
          meetingType: selectedMeetingType,
          audioUri: uri || undefined,
          isProcessing: true,
          processingProgress: 0,
        };

        await saveRecording(newRecording);
        queryClient.invalidateQueries({ queryKey: ["recordings"] });

        navigation.replace("Processing", { recordingId: newRecording.id });
      }
    } catch (error) {
      console.error("Error stopping recording:", error);
      Alert.alert("Error", "Failed to save recording. Please try again.");
    }
  };

  const handleRecordPress = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const handleRecordPressIn = () => {
    recordScale.value = withSpring(0.95, { damping: 15, stiffness: 200 });
  };

  const handleRecordPressOut = () => {
    recordScale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  const handleUpload = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["audio/*", "video/*"],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets?.[0]) {
        const file = result.assets[0];
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        const newRecording = {
          id: generateId(),
          title: file.name.replace(/\.[^/.]+$/, "") || "Uploaded Recording",
          duration: 0,
          createdAt: new Date().toISOString(),
          meetingType: selectedMeetingType,
          audioUri: file.uri,
          isProcessing: true,
          processingProgress: 0,
        };

        await saveRecording(newRecording);
        queryClient.invalidateQueries({ queryKey: ["recordings"] });

        navigation.replace("Processing", { recordingId: newRecording.id });
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      Alert.alert("Error", "Failed to upload file. Please try again.");
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
      <Animated.View
        entering={FadeIn.duration(400)}
        style={styles.content}
      >
        <View style={styles.timerContainer}>
          <ThemedText
            type="display"
            style={[styles.timer, { color: isRecording ? theme.accent : theme.text }]}
          >
            {formatDuration(recordingDuration)}
          </ThemedText>
          {isRecording ? (
            <View style={styles.recordingIndicator}>
              <View style={[styles.recordingDot, { backgroundColor: theme.error }]} />
              <ThemedText type="small" style={{ color: theme.error }}>
                Recording
              </ThemedText>
            </View>
          ) : (
            <ThemedText type="body" style={{ color: theme.textSecondary }}>
              Tap to start recording
            </ThemedText>
          )}
        </View>

        <View style={styles.recordButtonContainer}>
          <Animated.View
            style={[
              styles.pulse,
              { backgroundColor: theme.accent },
              pulseAnimatedStyle,
            ]}
          />
          <AnimatedPressable
            onPress={handleRecordPress}
            onPressIn={handleRecordPressIn}
            onPressOut={handleRecordPressOut}
            style={[
              styles.recordButton,
              {
                backgroundColor: isRecording ? theme.error : theme.accent,
              },
              Shadows.floating,
              recordAnimatedStyle,
            ]}
            testID="record-button"
          >
            {isRecording ? (
              <View style={styles.stopIcon} />
            ) : (
              <Feather name="mic" size={40} color="#FFFFFF" />
            )}
          </AnimatedPressable>
        </View>

        <Animated.View
          entering={FadeInUp.duration(400).delay(200)}
          style={styles.meetingTypeContainer}
        >
          <ThemedText type="small" style={[styles.label, { color: theme.textSecondary }]}>
            Meeting Type
          </ThemedText>
          <View style={styles.meetingTypeChips}>
            {MEETING_TYPES.map((type) => (
              <Pressable
                key={type.value}
                onPress={() => {
                  if (!isRecording) {
                    setSelectedMeetingType(type.value);
                    Haptics.selectionAsync();
                  }
                }}
                style={[
                  styles.meetingTypeChip,
                  {
                    backgroundColor:
                      selectedMeetingType === type.value
                        ? theme.accent
                        : theme.backgroundSecondary,
                    opacity: isRecording ? 0.5 : 1,
                  },
                ]}
                disabled={isRecording}
              >
                <ThemedText
                  type="small"
                  style={{
                    color:
                      selectedMeetingType === type.value
                        ? "#FFFFFF"
                        : theme.text,
                    fontWeight: "500",
                  }}
                >
                  {type.label}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </Animated.View>

        {!isRecording ? (
          <Animated.View
            entering={FadeInUp.duration(400).delay(300)}
            style={styles.uploadSection}
          >
            <View style={[styles.divider, { backgroundColor: theme.border }]}>
              <ThemedText
                type="caption"
                style={[styles.dividerText, { backgroundColor: theme.backgroundRoot, color: theme.textTertiary }]}
              >
                OR
              </ThemedText>
            </View>
            <Pressable
              onPress={handleUpload}
              style={[
                styles.uploadButton,
                { backgroundColor: theme.backgroundSecondary },
              ]}
              testID="upload-button"
            >
              <Feather name="upload" size={20} color={theme.text} />
              <ThemedText type="body">Upload audio or video file</ThemedText>
            </Pressable>
          </Animated.View>
        ) : null}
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
  timerContainer: {
    alignItems: "center",
    marginBottom: Spacing["4xl"],
  },
  timer: {
    fontSize: 64,
    lineHeight: 72,
    fontFamily: Typography.display.fontFamily,
    marginBottom: Spacing.sm,
  },
  recordingIndicator: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  recordingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  recordButtonContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing["4xl"],
  },
  pulse: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  recordButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  stopIcon: {
    width: 32,
    height: 32,
    borderRadius: 4,
    backgroundColor: "#FFFFFF",
  },
  meetingTypeContainer: {
    width: "100%",
    alignItems: "center",
  },
  label: {
    marginBottom: Spacing.md,
  },
  meetingTypeChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  meetingTypeChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  uploadSection: {
    width: "100%",
    marginTop: Spacing["3xl"],
  },
  divider: {
    height: 1,
    marginBottom: Spacing.xl,
    position: "relative",
    alignItems: "center",
  },
  dividerText: {
    position: "absolute",
    top: -8,
    paddingHorizontal: Spacing.lg,
  },
  uploadButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
  },
});
