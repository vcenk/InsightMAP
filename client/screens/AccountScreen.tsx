import React from "react";
import { ScrollView, View, StyleSheet, Image, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows, Typography } from "@/constants/theme";

interface SettingsItemProps {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  onPress: () => void;
  destructive?: boolean;
}

function SettingsItem({ icon, label, onPress, destructive }: SettingsItemProps) {
  const { theme } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.settingsItem,
        { backgroundColor: pressed ? theme.backgroundSecondary : "transparent" },
      ]}
    >
      <View style={styles.settingsItemLeft}>
        <Feather
          name={icon}
          size={20}
          color={destructive ? theme.error : theme.textSecondary}
        />
        <ThemedText
          type="body"
          style={[
            styles.settingsItemLabel,
            { color: destructive ? theme.error : theme.text },
          ]}
        >
          {label}
        </ThemedText>
      </View>
      <Feather name="chevron-right" size={20} color={theme.textTertiary} />
    </Pressable>
  );
}

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { theme } = useTheme();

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
      <Animated.View
        entering={FadeInDown.duration(400)}
        style={[styles.profileCard, { backgroundColor: theme.backgroundDefault }]}
      >
        <Image
          source={require("../../assets/images/illustrations/default-avatar.png")}
          style={styles.avatar}
        />
        <View style={styles.profileInfo}>
          <ThemedText type="h2">Guest User</ThemedText>
          <View style={[styles.tierBadge, { backgroundColor: theme.accent + "20" }]}>
            <ThemedText type="caption" style={{ color: theme.accent, fontWeight: "600" }}>
              FREE TIER
            </ThemedText>
          </View>
        </View>
      </Animated.View>

      <Animated.View
        entering={FadeInDown.duration(400).delay(100)}
        style={[
          styles.upgradeCard,
          { backgroundColor: theme.primary },
          Shadows.medium,
        ]}
      >
        <View style={styles.upgradeContent}>
          <Feather name="zap" size={24} color={theme.accent} />
          <View style={styles.upgradeText}>
            <ThemedText type="h3" style={{ color: "#FFFFFF" }}>
              Upgrade to Pro
            </ThemedText>
            <ThemedText type="small" style={{ color: "rgba(255,255,255,0.7)" }}>
              Unlimited recordings, all frameworks, clean exports
            </ThemedText>
          </View>
        </View>
        <ThemedText type="h2" style={{ color: theme.accent }}>
          $19/mo
        </ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(200)}>
        <ThemedText
          type="small"
          style={[styles.sectionLabel, { color: theme.textSecondary }]}
        >
          SETTINGS
        </ThemedText>
        <View
          style={[
            styles.settingsSection,
            { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
          ]}
        >
          <SettingsItem icon="bell" label="Notifications" onPress={() => {}} />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <SettingsItem icon="shield" label="Privacy" onPress={() => {}} />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <SettingsItem icon="file-text" label="Terms of Service" onPress={() => {}} />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <SettingsItem icon="help-circle" label="Help & Support" onPress={() => {}} />
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(300)}>
        <ThemedText
          type="small"
          style={[styles.sectionLabel, { color: theme.textSecondary }]}
        >
          ACCOUNT
        </ThemedText>
        <View
          style={[
            styles.settingsSection,
            { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
          ]}
        >
          <SettingsItem icon="log-out" label="Sign Out" onPress={() => {}} />
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <SettingsItem
            icon="trash-2"
            label="Delete Account"
            onPress={() => {}}
            destructive
          />
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(400)}>
        <ThemedText
          type="caption"
          style={[styles.version, { color: theme.textTertiary }]}
        >
          InsightMap AI v1.0.0
        </ThemedText>
      </Animated.View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing.xl,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    marginRight: Spacing.lg,
  },
  profileInfo: {
    flex: 1,
  },
  tierBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.xs,
    marginTop: Spacing.xs,
  },
  upgradeCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.xl,
    borderRadius: BorderRadius.lg,
    marginBottom: Spacing["2xl"],
  },
  upgradeContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
    flex: 1,
  },
  upgradeText: {
    flex: 1,
  },
  sectionLabel: {
    marginBottom: Spacing.sm,
    marginLeft: Spacing.sm,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  settingsSection: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    marginBottom: Spacing.xl,
    overflow: "hidden",
  },
  settingsItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
  },
  settingsItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  settingsItemLabel: {},
  divider: {
    height: 1,
    marginLeft: Spacing.lg + 20 + Spacing.md,
  },
  version: {
    textAlign: "center",
    marginTop: Spacing.lg,
  },
});
