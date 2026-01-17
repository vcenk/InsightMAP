import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import FrameworksScreen from "@/screens/FrameworksScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type FrameworksStackParamList = {
  Frameworks: undefined;
};

const Stack = createNativeStackNavigator<FrameworksStackParamList>();

export default function FrameworksStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Frameworks"
        component={FrameworksScreen}
        options={{
          headerTitle: "Frameworks",
        }}
      />
    </Stack.Navigator>
  );
}
