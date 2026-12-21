import { useState } from "react";
import { ActivityIndicator, Modal, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as DocumentPicker from "expo-document-picker";
import * as WebBrowser from "expo-web-browser";
import Ionicons from "@react-native-vector-icons/ionicons";

import { api, Task, Traveler, ticketUrl, uploadTicket } from "@/src/api";
import { LINKS, VISA_INFO } from "@/src/data";
import { usesNativeTabs } from "@/src/navigation";
import { Badge, Button, Center, CheckRow, SectionTitle } from "@/src/ui";
import { fonts, makeStyles, radius, spacing, useTheme } from "@/src/theme";
import { useToggle } from "@/src/hooks";

const GROUPS = ["Seniors", "Adults", "Teenagers", "Kids"];

export default function FamilyScreen() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomChrome = usesNativeTabs ? insets.bottom : 0;
  const qc = useQueryClient();
  const travelers = useQuery({ queryKey: ["travelers"], queryFn: () => api<Traveler[]>("/travelers") });
  const prep = useQuery({ queryKey: ["tasks", "prep"], queryFn: () => api<Task[]>("/tasks?kind=prep") });
  const pack = useQuery({ queryKey: ["tasks", "pack"], queryFn: () => api<Task[]>("/tasks?kind=pack") });
  const togglePrep = useToggle("prep");
  const togglePack = useToggle("pack");
  const [openId, setOpenId] = useState<string | null>(null);
  const open = travelers.data?.find((t) => t.id === openId) ?? null;

  const withTickets = travelers.data?.filter((t) => t.tickets.length > 0).length ?? 0;
  const refresh = () => { travelers.refetch(); prep.refetch(); pack.refetch(); };

  return (
    <View style={s.root}>
      <View style={[s.header, { paddingTop: insets.top + spacing.md }]}>
        <Text style={s.kicker}>10 TRAVELLERS · FROM DOHA</Text>
        <Text style={s.title}>Family & Docs</Text>
        <Text style={s.caption} testID="tickets-summary">{withTickets} of 10 e-tickets uploaded</Text>
      </View>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: spacing.xl, paddingBottom: bottomChrome + spacing.xl }}
        refreshControl={<RefreshControl refreshing={travelers.isRefetching} onRefresh={refresh} tintColor={colors.brandPrimary} />}
      >
        <View style={s.visaCard} testID="evisa-card">
          <Text style={s.visaTitle}>Morocco E-Visa Portal</Text>
          <Text style={s.visaText}>{VISA_INFO.IN.text}</Text>
          <Button label="Open official e-Visa portal" icon="open-outline" onPress={() => WebBrowser.openBrowserAsync(LINKS.evisa)} testID="open-evisa-portal" />
          <Text style={s.visaText}>{VISA_INFO.US.text}</Text>
          <Pressable onPress={() => WebBrowser.openBrowserAsync(LINKS.usTravel)} testID="open-us-travel-info">
            <Text style={s.link}>US State Dept · Morocco travel info</Text>
          </Pressable>
        </View>

        {travelers.isLoading ? <Center><ActivityIndicator color={colors.brandPrimary} /></Center> : null}
        {travelers.isError ? (
          <Center><Button label="Retry" variant="ghost" onPress={refresh} testID="family-retry" /></Center>
        ) : null}
        {GROUPS.map((g) => {
          const list = travelers.data?.filter((t) => t.group === g) ?? [];
          if (!list.length) return null;
          return (
            <View key={g}>
              <SectionTitle title={g} />
              {list.map((t) => (
                <Pressable key={t.id} testID={`traveler-row-${t.id}`} onPress={() => setOpenId(t.id)} style={({ pressed }) => [s.row, pressed && { opacity: 0.6 }]}>
                  <View style={{ flex: 1, gap: spacing.xs }}>
                    <Text style={s.name}>{t.name}</Text>
                    <Text style={s.meta}>{t.nationality === "US" ? "US passport" : "Indian passport"} · Age {t.age}</Text>
                    <Badge label={t.nationality === "US" ? "US · " + VISA_INFO.US.badge : "IN · " + VISA_INFO.IN.badge} tone={t.nationality === "US" ? "success" : "brand"} />
                  </View>
                  <View style={s.ticketPill}>
                    <Ionicons name={t.tickets.length ? "document-text" : "cloud-upload-outline"} size={18} color={t.tickets.length ? colors.success : colors.brandPrimary} />
                    <Text style={[s.ticketText, { color: t.tickets.length ? colors.success : colors.brandPrimary }]}>
                      {t.tickets.length ? `${t.tickets.length} ticket` : "Add ticket"}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </View>
          );
        })}

        <SectionTitle title="Before you go" caption="Visas, bookings and documents" testID="prep-section" />
        {prep.data?.map((t) => (
          <CheckRow key={t.id} testID={`prep-item-${t.id}`} title={t.title} done={t.done} onToggle={() => togglePrep.mutate(t)} />
        ))}

        <SectionTitle title="Packing list" caption="March: warm days, cool evenings" testID="pack-section" />
        {pack.data?.map((t) => (
          <CheckRow key={t.id} testID={`pack-item-${t.id}`} time={t.group} title={t.title} done={t.done} onToggle={() => togglePack.mutate(t)} />
        ))}
      </ScrollView>
      <TravelerSheet traveler={open} onClose={() => setOpenId(null)} onChanged={() => qc.invalidateQueries({ queryKey: ["travelers"] })} />
    </View>
  );
}

function TravelerSheet({ traveler, onClose, onChanged }: { traveler: Traveler | null; onClose: () => void; onChanged: () => void }) {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);

  const pick = async () => {
    if (!traveler) return;
    setMsg("");
    const res = await DocumentPicker.getDocumentAsync({ type: "application/pdf", copyToCacheDirectory: true });
    if (res.canceled || !res.assets?.[0]) return;
    const a = res.assets[0];
    if (a.size && a.size > 15 * 1024 * 1024) { setMsg("File is too large (max 15 MB)"); return; }
    setBusy(true);
    try {
      await uploadTicket(traveler.id, { uri: a.uri, name: a.name, mimeType: a.mimeType ?? "application/pdf" });
      setMsg("Ticket saved");
      onChanged();
    } catch (e: any) { setMsg(e.message); } finally { setBusy(false); }
  };

  const saveName = async () => {
    if (!traveler || !name.trim()) return;
    try { await api(`/travelers/${traveler.id}`, { method: "PATCH", body: { name: name.trim() } }); setEditing(false); onChanged(); } catch (e: any) { setMsg(e.message); }
  };

  return (
    <Modal visible={!!traveler} transparent animationType="slide" onRequestClose={onClose} onShow={() => { setMsg(""); setEditing(false); setName(traveler?.name ?? ""); }}>
      <Pressable style={s.backdrop} onPress={onClose} testID="traveler-sheet-backdrop" />
      {traveler ? (
        <View style={[s.sheet, { paddingBottom: insets.bottom + spacing.lg }]} testID="traveler-sheet">
          {editing ? (
            <View style={{ flexDirection: "row", gap: spacing.sm }}>
              <TextInput testID="traveler-name-input" style={s.input} value={name} onChangeText={setName} autoFocus onSubmitEditing={saveName} placeholderTextColor={colors.muted} />
              <Button label="Save" onPress={saveName} testID="traveler-name-save" />
            </View>
          ) : (
            <Pressable onPress={() => { setName(traveler.name); setEditing(true); }} style={s.nameRow} testID="traveler-edit-name">
              <Text style={s.sheetTitle}>{traveler.name}</Text>
              <Ionicons name="pencil" size={18} color={colors.muted} />
            </Pressable>
          )}
          <Text style={s.meta}>{traveler.group} · {traveler.nationality === "US" ? VISA_INFO.US.badge : VISA_INFO.IN.badge}</Text>
          <Text style={s.label}>E-TICKETS (PDF)</Text>
          {traveler.tickets.length === 0 ? <Text style={s.meta}>No ticket yet — add it when you have it.</Text> : null}
          {traveler.tickets.map((tk) => (
            <View key={tk.id} style={s.fileRow}>
              <Pressable testID={`open-ticket-${tk.id}`} style={s.fileOpen} onPress={async () => WebBrowser.openBrowserAsync(await ticketUrl(tk.storage_path))}>
                <Ionicons name="document-text" size={22} color={colors.brandPrimary} />
                <Text style={s.fileName} numberOfLines={1}>{tk.original_filename}</Text>
              </Pressable>
              <Pressable testID={`delete-ticket-${tk.id}`} hitSlop={12} onPress={async () => { await api(`/tickets/${tk.id}`, { method: "DELETE" }); onChanged(); }}>
                <Ionicons name="trash-outline" size={20} color={colors.error} />
              </Pressable>
            </View>
          ))}
          {msg ? <Text style={[s.meta, { color: msg === "Ticket saved" ? colors.success : colors.error }]} testID="ticket-message">{msg}</Text> : null}
          <Button label="Upload PDF ticket" icon="cloud-upload-outline" loading={busy} onPress={pick} testID="upload-ticket-button" />
          <Button label="Close" variant="ghost" onPress={onClose} testID="traveler-sheet-close" />
        </View>
      ) : null}
    </Modal>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.surface },
  header: { paddingHorizontal: spacing.xl, paddingBottom: spacing.md, borderBottomWidth: 1, borderBottomColor: c.divider },
  kicker: { fontSize: 11, letterSpacing: 2, fontWeight: "700", color: c.brandPrimary },
  title: { fontFamily: fonts.display, fontSize: 34, color: c.onSurface, marginTop: spacing.xs },
  caption: { fontSize: 13, color: c.muted, marginTop: spacing.xs },
  visaCard: {
    marginTop: spacing.xl, padding: spacing.lg, gap: spacing.md, borderRadius: radius.lg,
    backgroundColor: c.surfaceSecondary, borderWidth: 1, borderColor: c.border,
  },
  visaTitle: { fontFamily: fonts.display, fontSize: 20, color: c.onSurface },
  visaText: { fontSize: 13, color: c.onSurfaceTertiary, lineHeight: 19 },
  link: { fontSize: 13, color: c.brandPrimary, fontWeight: "700", textDecorationLine: "underline" },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.md, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: c.divider },
  name: { fontSize: 16, fontWeight: "700", color: c.onSurface },
  meta: { fontSize: 13, color: c.muted },
  ticketPill: { alignItems: "center", gap: 2, minWidth: 64 },
  ticketText: { fontSize: 11, fontWeight: "700" },
  backdrop: { flex: 1, backgroundColor: c.scrim, opacity: 0.6 },
  sheet: { backgroundColor: c.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: spacing.xl, gap: spacing.md },
  nameRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  sheetTitle: { fontFamily: fonts.display, fontSize: 26, color: c.onSurface },
  label: { fontSize: 12, fontWeight: "700", color: c.onSurfaceTertiary, letterSpacing: 0.5, marginTop: spacing.sm },
  input: { flex: 1, minHeight: 48, borderWidth: 1, borderColor: c.border, borderRadius: radius.md, backgroundColor: c.surfaceSecondary, paddingHorizontal: spacing.md, fontSize: 15, color: c.onSurface },
  fileRow: { flexDirection: "row", alignItems: "center", gap: spacing.md, padding: spacing.md, borderRadius: radius.md, backgroundColor: c.surfaceTertiary },
  fileOpen: { flex: 1, flexDirection: "row", alignItems: "center", gap: spacing.sm, minHeight: 32 },
  fileName: { flex: 1, fontSize: 14, color: c.onSurface, fontWeight: "600" },
}));
