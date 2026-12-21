import { ReactNode } from "react";
import { ActivityIndicator, Pressable, Text, View, ViewStyle } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import * as Haptics from "expo-haptics";
import { fonts, makeStyles, radius, spacing, useTheme } from "@/src/theme";

export function SectionTitle({ title, caption, testID }: { title: string; caption?: string; testID?: string }) {
  const s = useStyles();
  return (
    <View style={s.sectionHead} testID={testID}>
      <Text style={s.sectionTitle}>{title}</Text>
      {caption ? <Text style={s.caption}>{caption}</Text> : null}
    </View>
  );
}

export function CheckRow({
  title, note, time, done, onToggle, onLongPress, testID,
}: { title: string; note?: string | null; time?: string | null; done: boolean; onToggle: () => void; onLongPress?: () => void; testID: string }) {
  const s = useStyles();
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      onPress={() => { Haptics.selectionAsync(); onToggle(); }}
      onLongPress={onLongPress}
      style={({ pressed }) => [s.checkRow, pressed && { opacity: 0.6 }]}
    >
      {time ? <Text style={s.time}>{time}</Text> : null}
      <View style={{ flex: 1 }}>
        <Text style={[s.checkTitle, done && s.doneText]}>{title}</Text>
        {note ? <Text style={s.note}>{note}</Text> : null}
      </View>
      <Ionicons name={done ? "checkbox" : "square-outline"} size={24} color={done ? colors.success : colors.borderStrong} />
    </Pressable>
  );
}

export function Button({ label, onPress, variant = "primary", icon, loading, testID, style }: {
  label: string; onPress: () => void; variant?: "primary" | "ghost"; icon?: any; loading?: boolean; testID: string; style?: ViewStyle;
}) {
  const s = useStyles();
  const { colors } = useTheme();
  const fg = variant === "primary" ? colors.onBrandPrimary : colors.brandPrimary;
  return (
    <Pressable
      testID={testID}
      disabled={loading}
      onPress={onPress}
      style={({ pressed }) => [s.btn, variant === "primary" ? s.btnPrimary : s.btnGhost, pressed && { opacity: 0.75 }, style]}
    >
      {loading ? <ActivityIndicator color={fg} /> : (
        <>
          {icon ? <Ionicons name={icon} size={18} color={fg} /> : null}
          <Text style={[s.btnText, { color: fg }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

export function Badge({ label, tone = "brand", testID }: { label: string; tone?: "brand" | "success" | "warning"; testID?: string }) {
  const s = useStyles();
  const { colors } = useTheme();
  const bg = tone === "brand" ? colors.brandTertiary : tone === "success" ? colors.success : colors.warning;
  const fg = tone === "brand" ? colors.onBrandTertiary : tone === "success" ? colors.onSuccess : colors.onWarning;
  return (
    <View style={[s.badge, { backgroundColor: bg }]} testID={testID}>
      <Text style={[s.badgeText, { color: fg }]}>{label}</Text>
    </View>
  );
}

export function Center({ children }: { children: ReactNode }) {
  return <View style={{ padding: spacing.xxl, alignItems: "center", gap: spacing.md }}>{children}</View>;
}

export const useStyles = makeStyles((c) => ({
  sectionHead: { paddingTop: spacing.xl, paddingBottom: spacing.sm, gap: spacing.xs },
  sectionTitle: { fontFamily: fonts.display, fontSize: 22, color: c.onSurface },
  caption: { fontSize: 13, color: c.muted, lineHeight: 18 },
  checkRow: {
    flexDirection: "row", alignItems: "flex-start", gap: spacing.md, paddingVertical: spacing.md,
    borderBottomWidth: 1, borderBottomColor: c.divider, minHeight: 48,
  },
  time: { width: 72, fontSize: 12, fontWeight: "600", color: c.brandPrimary, paddingTop: 2 },
  checkTitle: { fontSize: 15, color: c.onSurface, fontWeight: "600", lineHeight: 20 },
  doneText: { textDecorationLine: "line-through", color: c.muted },
  note: { fontSize: 13, color: c.onSurfaceTertiary, marginTop: 2, lineHeight: 18 },
  btn: {
    minHeight: 48, borderRadius: radius.md, flexDirection: "row", alignItems: "center",
    justifyContent: "center", gap: spacing.sm, paddingHorizontal: spacing.lg,
  },
  btnPrimary: { backgroundColor: c.brandPrimary },
  btnGhost: { borderWidth: 1, borderColor: c.brandPrimary, backgroundColor: c.surfaceSecondary },
  btnText: { fontSize: 15, fontWeight: "700" },
  badge: { alignSelf: "flex-start", paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.pill },
  badgeText: { fontSize: 11, fontWeight: "700" },
}));
