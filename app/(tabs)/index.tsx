import { useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useToggle } from "@/src/hooks";
import Ionicons from "@react-native-vector-icons/ionicons";

import { api, Task } from "@/src/api";
import { AddSheet } from "@/src/add-sheet";
import { DAYS, TRIP_NOTE } from "@/src/data";
import { usesNativeTabs } from "@/src/navigation";
import { Button, Center, CheckRow } from "@/src/ui";
import { fonts, makeStyles, radius, spacing, useTheme } from "@/src/theme";

export default function TripScreen() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomChrome = usesNativeTabs ? insets.bottom : 0;
  const [day, setDay] = useState(0);
  const [adding, setAdding] = useState(false);
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["tasks", "day"], queryFn: () => api<Task[]>("/tasks?kind=day") });
  const toggle = useToggle("day");

  const items = (q.data ?? []).filter((t) => t.day === day);
  const done = (q.data ?? []).filter((t) => t.done).length;

  return (
    <View style={s.root}>
      <View style={[s.header, { paddingTop: insets.top + spacing.md }]}>
        <Text style={s.kicker}>MOROCCO · 8–13 MARCH</Text>
        <Text style={s.title} testID="trip-title">Itinerary</Text>
        <Text style={s.progress} testID="trip-progress">{done} of {q.data?.length ?? 0} done · Long-press an item to delete</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={s.chipRow} contentContainerStyle={s.chipContent}>
          {DAYS.map((d, i) => (
            <Pressable key={d.date} testID={`day-chip-${i}`} onPress={() => setDay(i)} style={[s.chip, day === i && s.chipOn]}>
              <Text style={[s.chipText, day === i && s.chipTextOn]}>Day {i + 1} · {d.date.split(" ").slice(1).join(" ")}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: bottomChrome + 96 }}
        refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={q.refetch} tintColor={colors.brandPrimary} />}
      >
        <View style={s.dayHead}>
          <Text style={s.dayDate} testID="day-date">{DAYS[day].date}</Text>
          <Text style={s.dayCity}>{DAYS[day].city}</Text>
          <View style={s.nightRow}>
            <Ionicons name="moon-outline" size={14} color={colors.brandPrimary} />
            <Text style={s.night}>{DAYS[day].night}</Text>
          </View>
        </View>
        {day <= 1 ? (
          <View style={s.notice} testID="ramadan-notice">
            <Ionicons name="information-circle" size={18} color={colors.warning} />
            <Text style={s.noticeText}>{TRIP_NOTE}</Text>
          </View>
        ) : null}
        {q.isLoading ? <Center><ActivityIndicator color={colors.brandPrimary} /></Center> : null}
        {q.isError ? (
          <Center>
            <Text style={s.night}>Could not load the itinerary.</Text>
            <Button label="Retry" variant="ghost" onPress={() => q.refetch()} testID="trip-retry" />
          </Center>
        ) : null}
        {!q.isLoading && !q.isError && items.length === 0 ? <Center><Text style={s.night}>No plans for this day yet</Text></Center> : null}
        {items.map((t) => (
          <CheckRow
            key={t.id}
            testID={`itinerary-item-${t.id}`}
            title={t.title}
            note={t.note}
            time={t.time}
            done={t.done}
            onToggle={() => toggle.mutate(t)}
            onLongPress={async () => { await api(`/tasks/${t.id}`, { method: "DELETE" }); qc.invalidateQueries({ queryKey: ["tasks", "day"] }); }}
          />
        ))}
      </ScrollView>
      <Pressable testID="add-itinerary-fab" onPress={() => setAdding(true)} style={[s.fab, { bottom: bottomChrome + 16 }]}>
        <Ionicons name="add" size={26} color={colors.onBrandPrimary} />
      </Pressable>
      <AddSheet
        visible={adding}
        testID="add-itinerary-sheet"
        title={`Add to Day ${day + 1}`}
        onClose={() => setAdding(false)}
        fields={[
          { key: "title", label: "WHAT", placeholder: "e.g. Hammam for the adults", required: true },
          { key: "time", label: "TIME", placeholder: "e.g. 16:00" },
          { key: "note", label: "NOTE", placeholder: "Optional details" },
        ]}
        onSubmit={async (v) => {
          await api("/tasks", { method: "POST", body: { kind: "day", day, title: v.title, time: v.time || null, note: v.note || null } });
          qc.invalidateQueries({ queryKey: ["tasks", "day"] });
        }}
      />
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.surface },
  header: { paddingHorizontal: spacing.xl, backgroundColor: c.surface, borderBottomWidth: 1, borderBottomColor: c.divider },
  kicker: { fontSize: 11, letterSpacing: 2, fontWeight: "700", color: c.brandPrimary },
  title: { fontFamily: fonts.display, fontSize: 34, color: c.onSurface, marginTop: spacing.xs },
  progress: { fontSize: 13, color: c.muted, marginTop: spacing.xs },
  chipRow: { height: 56, marginHorizontal: -spacing.xl, flexGrow: 0 },
  chipContent: { gap: spacing.sm, paddingHorizontal: spacing.xl, alignItems: "center" },
  chip: {
    height: 36, flexShrink: 0, paddingHorizontal: spacing.lg, borderRadius: radius.pill, borderWidth: 1,
    borderColor: c.border, backgroundColor: c.surfaceSecondary, justifyContent: "center",
  },
  chipOn: { backgroundColor: c.brandPrimary, borderColor: c.brandPrimary },
  chipText: { fontSize: 13, fontWeight: "600", color: c.onSurfaceTertiary },
  chipTextOn: { color: c.onBrandPrimary },
  dayHead: { paddingTop: spacing.xl, paddingBottom: spacing.md, gap: spacing.xs },
  dayDate: { fontFamily: fonts.display, fontSize: 26, color: c.onSurface },
  dayCity: { fontSize: 15, color: c.onSurfaceTertiary },
  nightRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  night: { fontSize: 13, color: c.muted },
  notice: {
    flexDirection: "row", gap: spacing.sm, padding: spacing.md, borderRadius: radius.md,
    backgroundColor: c.surfaceTertiary, marginBottom: spacing.sm,
  },
  noticeText: { flex: 1, fontSize: 12, color: c.onSurfaceTertiary, lineHeight: 17 },
  fab: {
    position: "absolute", right: spacing.xl, width: 56, height: 56, borderRadius: 28,
    backgroundColor: c.brandPrimary, alignItems: "center", justifyContent: "center",
  },
}));
