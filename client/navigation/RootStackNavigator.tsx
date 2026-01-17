import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import MainTabNavigator from "@/navigation/MainTabNavigator";
import RecordScreen from "@/screens/RecordScreen";
import ProcessingScreen from "@/screens/ProcessingScreen";
import InsightDetailScreen from "@/screens/InsightDetailScreen";
import DiagramViewerScreen from "@/screens/DiagramViewerScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type RootStackParamList = {
  Main: { screen?: string } | undefined;
  Record: undefined;
  Processing: { recordingId: string };
  InsightDetail: { recordingId: string };
  DiagramViewer: { recordingId: string; frameworkId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Record"
        component={RecordScreen}
        options={{
          presentation: "modal",
          headerTitle: "New Recording",
        }}
      />
      <Stack.Screen
        name="Processing"
        component={ProcessingScreen}
        options={{
          presentation: "modal",
          headerTitle: "Processing",
          headerBackVisible: false,
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="InsightDetail"
        component={InsightDetailScreen}
        options={{
          headerTitle: "Insights",
        }}
      />
      <Stack.Screen
        name="DiagramViewer"
        component={DiagramViewerScreen}
        options={{
          headerTitle: "Diagram",
        }}
      />
    </Stack.Navigator>
  );
}
