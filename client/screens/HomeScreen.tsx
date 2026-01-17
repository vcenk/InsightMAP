import React, { useCallback } from "react";
import { FlatList, View, StyleSheet, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useQuery } from "@tanstack/react-query";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { RecordingCard } from "@/components/RecordingCard";
import { UsageCard } from "@/components/UsageCard";
import { EmptyState } from "@/components/EmptyState";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, Typography } from "@/constants/theme";
import { getRecordings } from "@/lib/storage";
import { Recording } from "@/types/recording";
import { RootStackParamList } from "@/navigation/RootStackNavigator";

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();
  const navigation = useNavigation<NavigationProp>();

  const { data: recordings = [], isLoading, refetch } = useQuery({
    queryKey: ["recordings"],
    queryFn: getRecordings,
  });

  const recentRecordings = recordings.slice(0, 5);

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

  const ListHeaderComponent = useCallback(
    () => (
      <View>
        <UsageCard usedMinutes={12} totalMinutes={60} tier="free" />
        {recentRecordings.length > 0 ? (
          <View style={styles.sectionHeader}>
            <ThemedText type="h2" style={styles.sectionTitle}>
              Recent Recordings
            </ThemedText>
            <ThemedText
              type="link"
              onPress={() => navigation.navigate("Main", { screen: "LibraryTab" })}
              style={{ color: theme.accent }}
            >
              See all
            </ThemedText>
          </View>
        ) : null}
      </View>
    ),
    [recentRecordings.length, navigation, theme.accent]
  );

  const ListEmptyComponent = useCallback(
    () => (
      <EmptyState
        image={require("../../assets/images/illustrations/onboarding-record.png")}
        title="Ready to capture insights"
        description="Record your first meeting to transform conversations into clear decisions and visual frameworks."
        actionLabel="Start Recording"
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
        paddingBottom: tabBarHeight + Spacing.xl + 80,
        paddingHorizontal: Spacing.lg,
        flexGrow: 1,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
      data={recentRecordings}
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
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontFamily: Typography.h1.fontFamily,
  },
});
