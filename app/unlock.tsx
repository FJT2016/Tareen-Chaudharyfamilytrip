import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import Ionicons from "@react-native-vector-icons/ionicons";

import { API_URL, getToken, setToken } from "@/src/api";
import { IMAGES } from "@/src/data";
import { colors, fonts, spacing } from "@/src/theme";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"];

export default function PinScreen() {
  const insets = useSafeAreaInsets();
  const [checking, setChecking] = useState(true);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  useEffect(() => {
    (async () => {
      const t = await getToken();
      if (t) {
        try {
          const res = await fetch(`${API_URL}/auth/check`, { headers: { Authorization: `Bearer ${t}` } });
          if (res.ok) { router.replace("/(tabs)"); return; }
          await setToken(null);
        } catch {}
      }
      setChecking(false);
    })();
  }, []);

  const submit = async (value: string) => {
    setBusy(true);
    try {
      const res = await fetch(`${API_URL}/auth/pin`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin: value }),
      });
      if (!res.ok) throw new Error("bad");
      const { token } = await res.json();
      await setToken(token);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace("/(tabs)");
    } catch {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError("Incorrect PIN");
      setPin("");
      shake.value = withSequence(withTiming(-10, { duration: 50 }), withTiming(10, { duration: 50 }), withTiming(-6, { duration: 50 }), withTiming(0, { duration: 50 }));
    } finally {
      setBusy(false);
    }
  };

  const press = (k: string) => {
    if (busy || !k) return;
    Haptics.selectionAsync();
    setError("");
    if (k === "del") { setPin((p) => p.slice(0, -1)); return; }
    const next = (pin + k).slice(0, 4);
    setPin(next);
    if (next.length === 4) submit(next);
  };

  return (
    <View style={styles.root} testID="pin-screen">
      <Image source={{ uri: IMAGES.tiles }} style={StyleSheet.absoluteFill} contentFit="cover" />
      <LinearGradient colors={[colors.scrimClear, colors.scrim, colors.surfaceInverse]} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />
      <View style={[styles.top, { paddingTop: insets.top + spacing.xxl }]}>
        <Text style={styles.kicker}>8 – 13 MARCH · FAMILY OF 10</Text>
        <Text style={styles.title}>Morocco{"\n"}Family Trip</Text>
        <Text style={styles.sub}>Marrakech · Casablanca</Text>
      </View>
      {checking ? (
        <ActivityIndicator color={colors.brandSecondary} style={{ marginBottom: insets.bottom + 120 }} />
      ) : (
        <View style={[styles.bottom, { paddingBottom: insets.bottom + spacing.xl }]}>
          <Text style={styles.prompt}>Enter family PIN</Text>
          <Animated.View style={[styles.dots, shakeStyle]} testID="pin-dots">
            {[0, 1, 2, 3].map((i) => <View key={i} style={[styles.dot, i < pin.length && styles.dotOn]} />)}
          </Animated.View>
          <Text style={styles.error} testID="pin-error">{error}</Text>
          <View style={styles.pad}>
            {KEYS.map((k, i) => (
              <Pressable key={i} testID={k ? `pin-key-${k}` : undefined} onPress={() => press(k)} style={({ pressed }) => [styles.key, pressed && k ? { opacity: 0.5 } : null]}>
                {k === "del" ? <Ionicons name="backspace-outline" size={26} color={colors.onSurfaceInverse} /> : <Text style={styles.keyText}>{k}</Text>}
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surfaceInverse, justifyContent: "space-between" },
  top: { paddingHorizontal: spacing.xl, gap: spacing.sm },
  kicker: { color: colors.onSurfaceInverse, fontSize: 12, letterSpacing: 2, fontWeight: "700" },
  title: { color: colors.onSurfaceInverse, fontFamily: fonts.display, fontSize: 44, lineHeight: 50 },
  sub: { color: colors.brandTertiary, fontSize: 16 },
  bottom: { alignItems: "center", paddingHorizontal: spacing.xl },
  prompt: { color: colors.onSurfaceInverse, fontSize: 15, marginBottom: spacing.lg },
  dots: { flexDirection: "row", gap: spacing.lg },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5, borderColor: colors.onSurfaceInverse },
  dotOn: { backgroundColor: colors.brandSecondary, borderColor: colors.brandSecondary },
  error: { color: colors.brandSecondary, height: 22, marginTop: spacing.sm, fontWeight: "600" },
  pad: { flexDirection: "row", flexWrap: "wrap", width: 288, marginTop: spacing.sm },
  key: { width: 96, height: 68, alignItems: "center", justifyContent: "center" },
  keyText: { color: colors.onSurfaceInverse, fontSize: 30, fontFamily: fonts.display },
});
