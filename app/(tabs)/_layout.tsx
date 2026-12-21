import { useEffect, useState } from "react";
import { Platform, View } from "react-native";
import { Tabs, router } from "expo-router";
import { getToken } from "@/src/api";
import { NativeTabs } from "expo-router/unstable-native-tabs";
import Ionicons from "@react-native-vector-icons/ionicons";
import * as Haptics from "expo-haptics";

import { usesNativeTabs } from "@/src/navigation";
import { colors } from "@/src/theme";

export default function TabsLayout() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    getToken().then((t) => (t ? setReady(true) : router.replace("/unlock")));
  }, []);
  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.surfaceInverse }} />;
  if (usesNativeTabs) {
    return (
      <NativeTabs tintColor={colors.brandPrimary}>
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Icon sf="map.fill" />
          <NativeTabs.Trigger.Label>Trip</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="family">
          <NativeTabs.Trigger.Icon sf="person.3.fill" />
          <NativeTabs.Trigger.Label>Family</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="plan">
          <NativeTabs.Trigger.Icon sf="house.fill" />
          <NativeTabs.Trigger.Label>Stay</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="budget">
          <NativeTabs.Trigger.Icon sf="banknote.fill" />
          <NativeTabs.Trigger.Label>Budget</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      </NativeTabs>
    );
  }
  const icon = (name: any) => {
    const TabIcon = ({ color, size }: { color: string; size: number }) => <Ionicons name={name} size={size} color={color} />;
    return TabIcon;
  };
  return (
    <Tabs
      screenListeners={{ tabPress: () => { Haptics.selectionAsync(); } }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brandPrimary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.surfaceSecondary, borderTopColor: colors.border, ...(Platform.OS === "web" ? { height: 64 } : {}) },
        tabBarItemStyle: { alignSelf: "center" },
        sceneStyle: { backgroundColor: colors.surface },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Trip", tabBarIcon: icon("map"), tabBarButtonTestID: "tab-trip" }} />
      <Tabs.Screen name="family" options={{ title: "Family", tabBarIcon: icon("people"), tabBarButtonTestID: "tab-family" }} />
      <Tabs.Screen name="plan" options={{ title: "Stay", tabBarIcon: icon("home"), tabBarButtonTestID: "tab-stay" }} />
      <Tabs.Screen name="budget" options={{ title: "Budget", tabBarIcon: icon("wallet"), tabBarButtonTestID: "tab-budget" }} />
    </Tabs>
  );
}
