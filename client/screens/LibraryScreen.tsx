import React, { useCallback, useState } from "react";
import {
  FlatList,
  View,
  StyleSheet,
  RefreshControl,
  Pressable,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { RecordingCard } from "@/components/RecordingCard";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius } from "@/constants/theme";
import { getRecordings } from "@/lib/storage";
import { Recording, MeetingType, MEETING_TYPES } from "@/types/recording";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();
  const [selectedFilter, setSelectedFilter] = useState<MeetingType | "all">(
    "all"
  );

  const { data: recordings = [], isLoading, refetch } = useQuery({
    queryKey: ["recordings"],
    queryFn: getRecordings,
  });

  const filteredRecordings =
    selectedFilter === "all"
      ? recordings
      : recordings.filter((r) => r.meetingType === selectedFilter);

  const handleRecordingPress = useCallback(
    (recording: Recording) => {
      navigation.navigate("InsightDetail", { recordingId: recording.id });
    },
    [navigation]
  );

  const handleStartRecording = useCallback(() => {
    navigation.navigate("Record");
  }, [navigation]);

  const renderItem = useCallback(
    ({ item, index }: { item: Recording; index: number }) => (
      <Animated.View entering={FadeInDown.duration(300).delay(index * 50)}>
        <RecordingCard
          recording={item}
          onPress={() => handleRecordingPress(item)}
        />
      </Animated.View>
    ),
    [handleRecordingPress]
  );

  const FilterChips = () => (
    <View style={styles.filterContainer}>
      <Pressable
        onPress={() => setSelectedFilter("all")}
        style={[
          styles.filterChip,
          {
            backgroundColor:
              selectedFilter === "all"
                ? theme.accent
                : theme.backgroundSecondary,
          },
        ]}
      >
        <ThemedText
          type="small"
          style={{
            color: selectedFilter === "all" ? "#FFFFFF" : theme.text,
            fontWeight: "500",
          }}
        >
          All
        </ThemedText>
      </Pressable>
      {MEETING_TYPES.map((type) => (
        <Pressable
          key={type.value}
          onPress={() => setSelectedFilter(type.value)}
          style={[
            styles.filterChip,
            {
              backgroundColor:
                selectedFilter === type.value
                  ? theme.accent
                  : theme.backgroundSecondary,
            },
          ]}
        >
          <ThemedText
            type="small"
            style={{
              color: selectedFilter === type.value ? "#FFFFFF" : theme.text,
              fontWeight: "500",
            }}
          >
            {type.label}
          </ThemedText>
        </Pressable>
      ))}
    </View>
  );

  const ListHeaderComponent = useCallback(
    () => (
      <View style={styles.header}>
        <FilterChips />
        {filteredRecordings.length > 0 ? (
          <ThemedText
            type="small"
            style={[styles.countText, { color: theme.textSecondary }]}
          >
            {filteredRecordings.length} recording
            {filteredRecordings.length !== 1 ? "s" : ""}
          </ThemedText>
        ) : null}
      </View>
    ),
    [filteredRecordings.length, selectedFilter, theme]
  );

  const ListEmptyComponent = useCallback(
    () => (
      <EmptyState
        image={require("../../assets/images/illustrations/empty-library.png")}
        title="No recordings yet"
        description="Your recorded meetings and their insights will appear here."
        actionLabel="Record your first meeting"
        onAction={handleStartRecording}
      />
    ),
    [handleStartRecording]
  );

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
        flexGrow: 1,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      data={filteredRecordings}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={ListEmptyComponent}
      refreshControl={
        <RefreshControl refreshing={isLoading} onRefresh={refetch} />
      }
    />
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: Spacing.lg,
  },
  filterContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  countText: {
    marginTop: Spacing.xs,
  },
});
