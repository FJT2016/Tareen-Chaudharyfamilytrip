import { useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { router } from "expo-router";
import Ionicons from "@react-native-vector-icons/ionicons";

import { api, Expense, setToken } from "@/src/api";
import { AddSheet } from "@/src/add-sheet";
import { MAD_TO_QAR, fmtMAD, fmtQAR } from "@/src/data";
import { usesNativeTabs } from "@/src/navigation";
import { Button, Center, SectionTitle } from "@/src/ui";
import { fonts, makeStyles, radius, spacing, useTheme } from "@/src/theme";

export default function BudgetScreen() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomChrome = usesNativeTabs ? insets.bottom : 0;
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["expenses"], queryFn: () => api<Expense[]>("/expenses") });
  const [adding, setAdding] = useState<null | "estimate" | "spent">(null);

  const est = q.data?.filter((e) => e.kind === "estimate") ?? [];
  const spent = q.data?.filter((e) => e.kind === "spent") ?? [];
  const sum = (l: Expense[]) => l.reduce((a, e) => a + e.amount_mad, 0);
  const remove = async (id: string) => { await api(`/expenses/${id}`, { method: "DELETE" }); qc.invalidateQueries({ queryKey: ["expenses"] }); };

  const Row = ({ e }: { e: Expense }) => (
    <View style={s.line} testID={`expense-row-${e.id}`}>
      <Text style={s.lineTitle}>{e.title}</Text>
      <View style={{ alignItems: "flex-end" }}>
        <Text style={s.amount}>{fmtMAD(e.amount_mad)}</Text>
        <Text style={s.qar}>{fmtQAR(e.amount_mad)}</Text>
      </View>
      <Pressable hitSlop={12} onPress={() => remove(e.id)} testID={`delete-expense-${e.id}`}>
        <Ionicons name="close" size={18} color={colors.muted} />
      </Pressable>
    </View>
  );

  return (
    <View style={s.root}>
      <View style={[s.header, { paddingTop: insets.top + spacing.md }]}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text style={s.kicker}>MAD · QAR (1 MAD ≈ {MAD_TO_QAR} QAR)</Text>
          <Pressable testID="lock-app-button" hitSlop={12} onPress={async () => { await setToken(null); qc.clear(); router.replace("/unlock"); }}>
            <Ionicons name="lock-closed-outline" size={20} color={colors.onSurface} />
          </Pressable>
        </View>
        <Text style={s.title}>Budget</Text>
      </View>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: bottomChrome + spacing.xl }}
        refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={q.refetch} tintColor={colors.brandPrimary} />}
      >
        <View style={s.totalBox}>
          <Text style={s.totalLabel}>ESTIMATED TRIP COST</Text>
          <Text style={s.total} testID="estimate-total">{fmtMAD(sum(est))}</Text>
          <Text style={s.totalQar}>{fmtQAR(sum(est))} · ≈ {fmtMAD(sum(est) / 10).replace("MAD ", "MAD ")} per person</Text>
          <View style={s.split}>
            <Text style={s.totalLabel}>SPENT SO FAR</Text>
            <Text style={s.spent} testID="spent-total">{fmtMAD(sum(spent))} <Text style={s.totalQar}>{fmtQAR(sum(spent))}</Text></Text>
          </View>
          <Text style={s.note}>Flights not included.</Text>
        </View>
        {q.isLoading ? <Center><ActivityIndicator color={colors.brandPrimary} /></Center> : null}
        {q.isError ? <Center><Button label="Retry" variant="ghost" onPress={() => q.refetch()} testID="budget-retry" /></Center> : null}

        <SectionTitle title="Spending" caption="Log what the family actually pays" testID="spent-section" />
        {spent.length === 0 && !q.isLoading ? <Text style={s.note}>No expenses logged yet</Text> : null}
        {spent.map((e) => <Row key={e.id} e={e} />)}
        <Button label="Log expense" icon="add" onPress={() => setAdding("spent")} testID="add-spent-button" style={{ marginTop: spacing.md }} />

        <SectionTitle title="Planned costs" caption="Rough estimates · edit as you book" testID="estimate-section" />
        {est.map((e) => <Row key={e.id} e={e} />)}
        <Button label="Add planned cost" variant="ghost" icon="add" onPress={() => setAdding("estimate")} testID="add-estimate-button" style={{ marginTop: spacing.md }} />
      </ScrollView>
      <AddSheet
        visible={!!adding}
        testID="add-expense-sheet"
        title={adding === "spent" ? "Log expense" : "Add planned cost"}
        onClose={() => setAdding(null)}
        fields={[
          { key: "title", label: "WHAT", placeholder: "e.g. Dinner at Jemaa el-Fnaa", required: true },
          { key: "amount", label: "AMOUNT (MAD)", placeholder: "e.g. 850", keyboard: "numeric", required: true },
        ]}
        onSubmit={async (v) => {
          const amount = parseFloat(v.amount.replace(",", "."));
          if (!(amount > 0)) throw new Error("Enter an amount above 0");
          await api("/expenses", { method: "POST", body: { title: v.title, amount_mad: amount, kind: adding } });
          qc.invalidateQueries({ queryKey: ["expenses"] });
        }}
      />
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.surface },
  header: { paddingHorizontal: spacing.xl, paddingBottom: spacing.md, borderBottomWidth: 1, borderBottomColor: c.divider },
  kicker: { fontSize: 11, letterSpacing: 2, fontWeight: "700", color: c.brandPrimary },
  title: { fontFamily: fonts.display, fontSize: 34, color: c.onSurface, marginTop: spacing.xs },
  totalBox: { marginTop: spacing.xl, padding: spacing.xl, borderRadius: radius.lg, backgroundColor: c.surfaceSecondary, borderWidth: 1, borderColor: c.border, gap: spacing.xs },
  totalLabel: { fontSize: 11, letterSpacing: 1.5, fontWeight: "800", color: c.onSurfaceTertiary },
  total: { fontFamily: fonts.display, fontSize: 38, color: c.onSurface },
  totalQar: { fontSize: 14, color: c.muted, fontWeight: "400" },
  split: { marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: c.divider, gap: spacing.xs },
  spent: { fontSize: 20, fontWeight: "700", color: c.brandPrimary },
  note: { fontSize: 12, color: c.muted, marginTop: spacing.xs },
  line: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: c.divider },
  lineTitle: { flex: 1, fontSize: 14, color: c.onSurface, lineHeight: 19 },
  amount: { fontSize: 14, fontWeight: "700", color: c.onSurface },
  qar: { fontSize: 11, color: c.muted },
}));
