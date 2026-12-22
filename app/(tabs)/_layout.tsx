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
    const TabIcon = ({ color, size }: { color: string; size: number }) => (
      <Ionicons name={name} size={size} color={color} />
    );
    return TabIcon;
  };
  return (
    <Tabs
      screenListeners={{
        tabPress: () => {
          Haptics.selectionAsync();
        },
      }}
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brandPrimary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle:
          Platform.OS === "web"
            ? ({
                position: "fixed",
                bottom: 20,
                left: 16,
                right: 16,
                maxWidth: 440,
                marginLeft: "auto",
                marginRight: "auto",
                height: 66,
                borderRadius: 999,
                backgroundColor: "rgba(255, 255, 255, 0.68)",
                backdropFilter: "blur(24px) saturate(180%)",
                WebkitBackdropFilter: "blur(24px) saturate(180%)",
                borderTopWidth: 1,
                borderWidth: 1,
                borderColor: "rgba(255, 255, 255, 0.75)",
                boxShadow: "0 10px 30px rgba(0, 0, 0, 0.14), inset 0 1px 1px rgba(255, 255, 255, 0.9)",
                paddingBottom: 6,
                paddingTop: 6,
              } as any)
            : {
                backgroundColor: colors.surfaceSecondary,
                borderTopColor: colors.border,
              },
        tabBarItemStyle: { alignSelf: "center" },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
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
