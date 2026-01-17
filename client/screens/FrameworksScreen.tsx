import React, { useCallback } from "react";
import { ScrollView, View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { FrameworkCard } from "@/components/FrameworkCard";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, Typography } from "@/constants/theme";
import { FRAMEWORK_TYPES } from "@/types/recording";

export default function FrameworksScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();

  const handleFrameworkPress = useCallback((type: string) => {
  }, []);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.backgroundRoot }}
      contentContainerStyle={{
        paddingTop: headerHeight + Spacing.xl,
        paddingBottom: tabBarHeight + Spacing.xl,
        paddingHorizontal: Spacing.lg,
      }}
      scrollIndicatorInsets={{ bottom: insets.bottom }}
    >
      <Animated.View entering={FadeInDown.duration(400)}>
        <ThemedText type="body" style={[styles.intro, { color: theme.textSecondary }]}>
          Decision frameworks help you visualize and analyze the insights from
          your meetings. Select a framework to learn more.
        </ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(100)}>
        <ThemedText type="h2" style={styles.sectionTitle}>
          Available Frameworks
        </ThemedText>
      </Animated.View>

      <View style={styles.grid}>
        {FRAMEWORK_TYPES.map((framework, index) => (
          <Animated.View
            key={framework.value}
            entering={FadeInDown.duration(300).delay(150 + index * 50)}
            style={styles.gridItem}
          >
            <FrameworkCard
              label={framework.label}
              description={framework.description}
              image={framework.image}
              onPress={() => handleFrameworkPress(framework.value)}
            />
          </Animated.View>
        ))}
      </View>

      <Animated.View entering={FadeInDown.duration(400).delay(300)}>
        <ThemedText type="h2" style={styles.sectionTitle}>
          Coming Soon
        </ThemedText>
      </Animated.View>

      <View style={styles.grid}>
        {[
          { label: "SWOT Analysis", description: "Strengths, weaknesses, opportunities, threats" },
          { label: "Decision Tree", description: "Map decisions and their outcomes" },
          { label: "Risk Matrix", description: "Probability vs. impact assessment" },
        ].map((framework, index) => (
          <Animated.View
            key={framework.label}
            entering={FadeInDown.duration(300).delay(350 + index * 50)}
            style={styles.gridItem}
          >
            <FrameworkCard
              label={framework.label}
              description={framework.description}
              image={require("../../assets/images/illustrations/framework-mindmap.png")}
              isPro
              onPress={() => {}}
            />
          </Animated.View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  intro: {
    marginBottom: Spacing["2xl"],
  },
  sectionTitle: {
    marginBottom: Spacing.lg,
    fontFamily: Typography.h1.fontFamily,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
    marginBottom: Spacing["2xl"],
  },
  gridItem: {
    width: "48%",
    minWidth: 150,
  },
});
