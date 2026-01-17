import React, { useMemo } from "react";
import { View, StyleSheet, ScrollView, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useRoute, RouteProp } from "@react-navigation/native";
import { useQuery } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import Svg, { Circle, Line, Rect, Text as SvgText, G } from "react-native-svg";

import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Shadows, Colors } from "@/constants/theme";
import { RootStackParamList } from "@/navigation/RootStackNavigator";
import { getRecording } from "@/lib/storage";
import { FRAMEWORK_TYPES, FrameworkNode } from "@/types/recording";

type DiagramViewerRouteProp = RouteProp<RootStackParamList, "DiagramViewer">;

export default function DiagramViewerScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const route = useRoute<DiagramViewerRouteProp>();
  const { theme } = useTheme();
  const { recordingId, frameworkId } = route.params;

  const { data: recording } = useQuery({
    queryKey: ["recording", recordingId],
    queryFn: () => getRecording(recordingId),
  });

  const framework = useMemo(
    () => recording?.frameworks?.find((f) => f.id === frameworkId),
    [recording, frameworkId]
  );

  const frameworkType = useMemo(
    () => FRAMEWORK_TYPES.find((t) => t.value === framework?.type),
    [framework?.type]
  );

  const handleExport = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const renderMindMap = (nodes: FrameworkNode[]) => {
    const centerX = 200;
    const centerY = 150;
    const rootNode = nodes.find((n) => !n.parentId);
    const childNodes = nodes.filter((n) => n.parentId === rootNode?.id);

    if (!rootNode) return null;

    const angleStep = (2 * Math.PI) / Math.max(childNodes.length, 1);
    const radius = 100;

    return (
      <Svg width={400} height={300} viewBox="0 0 400 300">
        {childNodes.map((child, index) => {
          const angle = angleStep * index - Math.PI / 2;
          const x = centerX + radius * Math.cos(angle);
          const y = centerY + radius * Math.sin(angle);
          return (
            <G key={child.id}>
              <Line
                x1={centerX}
                y1={centerY}
                x2={x}
                y2={y}
                stroke={theme.border}
                strokeWidth={2}
              />
              <Circle
                cx={x}
                cy={y}
                r={30}
                fill={theme.backgroundSecondary}
                stroke={theme.border}
                strokeWidth={1}
              />
              <SvgText
                x={x}
                y={y + 4}
                fontSize={10}
                fill={theme.text}
                textAnchor="middle"
              >
                {child.text.length > 10 ? child.text.slice(0, 10) + "..." : child.text}
              </SvgText>
            </G>
          );
        })}
        <Circle
          cx={centerX}
          cy={centerY}
          r={40}
          fill={Colors.light.accent}
          stroke={Colors.light.accent}
          strokeWidth={2}
        />
        <SvgText
          x={centerX}
          y={centerY + 4}
          fontSize={11}
          fill="#FFFFFF"
          textAnchor="middle"
          fontWeight="600"
        >
          {rootNode.text.length > 12 ? rootNode.text.slice(0, 12) + "..." : rootNode.text}
        </SvgText>
      </Svg>
    );
  };

  const renderFishbone = (nodes: FrameworkNode[]) => {
    const categories = ["People", "Process", "Technology", "Policy"];
    const width = 400;
    const height = 250;
    const spineY = height / 2;
    const headX = width - 40;
    const tailX = 40;

    return (
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        <Line
          x1={tailX}
          y1={spineY}
          x2={headX}
          y2={spineY}
          stroke={Colors.light.accent}
          strokeWidth={3}
        />
        <Circle
          cx={headX}
          cy={spineY}
          r={20}
          fill={Colors.light.accent}
        />
        <SvgText
          x={headX}
          y={spineY + 4}
          fontSize={8}
          fill="#FFFFFF"
          textAnchor="middle"
        >
          Problem
        </SvgText>
        {categories.map((cat, index) => {
          const x = tailX + ((headX - tailX) / (categories.length + 1)) * (index + 1);
          const isTop = index % 2 === 0;
          const y = isTop ? spineY - 60 : spineY + 60;
          return (
            <G key={cat}>
              <Line
                x1={x}
                y1={spineY}
                x2={x + (isTop ? 20 : -20)}
                y2={y}
                stroke={theme.border}
                strokeWidth={2}
              />
              <Rect
                x={x + (isTop ? 20 : -20) - 30}
                y={y - 12}
                width={60}
                height={24}
                rx={4}
                fill={theme.backgroundSecondary}
                stroke={theme.border}
                strokeWidth={1}
              />
              <SvgText
                x={x + (isTop ? 20 : -20)}
                y={y + 4}
                fontSize={9}
                fill={theme.text}
                textAnchor="middle"
              >
                {cat}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    );
  };

  const renderActionMap = (nodes: FrameworkNode[]) => {
    const width = 400;
    const height = 250;
    const boxWidth = 80;
    const boxHeight = 40;
    const startX = 40;
    const gap = (width - 2 * startX - boxWidth) / Math.max(nodes.length - 1, 1);

    return (
      <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        {nodes.slice(0, 4).map((node, index) => {
          const x = startX + gap * index;
          const y = height / 2 - boxHeight / 2;
          return (
            <G key={node.id}>
              {index > 0 ? (
                <Line
                  x1={x - gap + boxWidth}
                  y1={height / 2}
                  x2={x}
                  y2={height / 2}
                  stroke={theme.border}
                  strokeWidth={2}
                  markerEnd="url(#arrow)"
                />
              ) : null}
              <Rect
                x={x}
                y={y}
                width={boxWidth}
                height={boxHeight}
                rx={8}
                fill={index === 0 ? Colors.light.accent : theme.backgroundSecondary}
                stroke={index === 0 ? Colors.light.accent : theme.border}
                strokeWidth={1}
              />
              <SvgText
                x={x + boxWidth / 2}
                y={y + boxHeight / 2 + 4}
                fontSize={9}
                fill={index === 0 ? "#FFFFFF" : theme.text}
                textAnchor="middle"
              >
                {node.text.length > 10 ? node.text.slice(0, 10) + "..." : node.text}
              </SvgText>
            </G>
          );
        })}
      </Svg>
    );
  };

  if (!framework) {
    return (
      <View style={[styles.container, { backgroundColor: theme.backgroundRoot }]}>
        <View style={styles.loadingContainer}>
          <ThemedText type="body">Framework not found</ThemedText>
        </View>
      </View>
    );
  }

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
        <Animated.View entering={FadeIn.duration(300)}>
          <ThemedText type="h1" style={styles.title}>
            {frameworkType?.label}
          </ThemedText>
          <ThemedText
            type="body"
            style={[styles.description, { color: theme.textSecondary }]}
          >
            {frameworkType?.description}
          </ThemedText>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.duration(400).delay(100)}
          style={[
            styles.diagramCard,
            { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
          ]}
        >
          <View style={styles.diagramContainer}>
            {framework.type === "mindmap" && renderMindMap(framework.nodes)}
            {framework.type === "fishbone" && renderFishbone(framework.nodes)}
            {framework.type === "actionmap" && renderActionMap(framework.nodes)}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.duration(400).delay(200)}>
          <ThemedText type="h3" style={styles.sectionTitle}>
            Nodes ({framework.nodes.length})
          </ThemedText>
          {framework.nodes.map((node, index) => (
            <View
              key={node.id}
              style={[
                styles.nodeItem,
                { backgroundColor: theme.backgroundDefault, borderColor: theme.border },
              ]}
            >
              <View
                style={[
                  styles.nodeIndex,
                  { backgroundColor: node.parentId ? theme.backgroundSecondary : theme.accent },
                ]}
              >
                <ThemedText
                  type="caption"
                  style={{ color: node.parentId ? theme.text : "#FFFFFF", fontWeight: "600" }}
                >
                  {index + 1}
                </ThemedText>
              </View>
              <ThemedText type="body" style={styles.nodeText}>
                {node.text}
              </ThemedText>
              <Pressable hitSlop={12}>
                <Feather name="edit-2" size={16} color={theme.textTertiary} />
              </Pressable>
            </View>
          ))}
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
          <Feather name="download" size={20} color="#FFFFFF" />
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
  title: {
    marginBottom: Spacing.xs,
  },
  description: {
    marginBottom: Spacing.xl,
  },
  diagramCard: {
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.xl,
    alignItems: "center",
  },
  diagramContainer: {
    width: "100%",
    aspectRatio: 4 / 3,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionTitle: {
    marginBottom: Spacing.md,
  },
  nodeItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  nodeIndex: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginRight: Spacing.md,
  },
  nodeText: {
    flex: 1,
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
