import { Pressable, ScrollView, Text, View } from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as WebBrowser from "expo-web-browser";
import Ionicons from "@react-native-vector-icons/ionicons";

import { EMERGENCY, IMAGES, LINKS, TRANSFER_OPTIONS, TRANSFER_TIP, VILLA_CHECKLIST, VILLAS, MAD_TO_QAR, fmtMAD, fmtQAR } from "@/src/data";
import { usesNativeTabs } from "@/src/navigation";
import { SectionTitle } from "@/src/ui";
import { fonts, makeStyles, radius, spacing, useTheme } from "@/src/theme";

export default function StayScreen() {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const bottomChrome = usesNativeTabs ? insets.bottom : 0;
  const open = (url: string) => WebBrowser.openBrowserAsync(url);

  return (
    <View style={s.root}>
      <View style={[s.header, { paddingTop: insets.top + spacing.md }]}>
        <Text style={s.kicker}>STAY · TRANSFERS · SAFETY</Text>
        <Text style={s.title}>Stay & Travel</Text>
      </View>
      <ScrollView contentContainerStyle={{ paddingBottom: bottomChrome + spacing.xl }}>
        <Image source={{ uri: IMAGES.villa }} style={s.hero} contentFit="cover" transition={200} />
        <View style={s.pad}>
          <SectionTitle title="Villa with a pool in Marrakech" caption="8–12 March · 4 nights · 10 guests · 5+ bedrooms" testID="villa-section" />
          <View style={s.box}>
            <Text style={s.boxTitle}>What to look for</Text>
            {VILLA_CHECKLIST.map((c) => (
              <View key={c} style={s.bullet}>
                <Ionicons name="checkmark" size={16} color={colors.success} />
                <Text style={s.body}>{c}</Text>
              </View>
            ))}
          </View>
          {VILLAS.map((v, i) => (
            <View key={v.id} style={s.villa} testID={`villa-card-${v.id}`}>
              <Text style={s.rank}>{i === 0 ? "TOP PICK" : `OPTION ${i + 1}`}</Text>
              <Text style={s.villaTitle}>{v.title}</Text>
              <Text style={s.meta}>{v.area}</Text>
              {v.why.map((w) => <Text key={w} style={s.body}>· {w}</Text>)}
              <Text style={s.price}>{fmtMAD(v.priceMAD[0])}–{v.priceMAD[1].toLocaleString("en-US")} / night  <Text style={s.meta}>{fmtQAR(v.priceMAD[0])}–{Math.round(v.priceMAD[1] * MAD_TO_QAR).toLocaleString("en-US")}</Text></Text>
              <Pressable onPress={() => open(v.link)} style={s.linkRow} testID={`villa-link-${v.id}`}>
                <Text style={s.link}>{v.linkLabel}</Text>
                <Ionicons name="open-outline" size={14} color={colors.brandPrimary} />
              </Pressable>
            </View>
          ))}
          <Text style={s.disclaimer}>Prices are rough estimates for March. Check reviews, heated pool and cancellation terms before booking.</Text>
        </View>

        <Image source={{ uri: IMAGES.van }} style={[s.hero, { marginTop: spacing.xl }]} contentFit="cover" transition={200} />
        <View style={s.pad}>
          <SectionTitle title="Casablanca ↔ Marrakech" caption="Two Mercedes Vito vans · ~240 km · ~3 hrs each way" testID="transfer-section" />
          <View style={s.compare}>
            {TRANSFER_OPTIONS.map((o) => (
              <View key={o.id} style={s.option} testID={`transfer-option-${o.id}`}>
                <Text style={s.optTitle}>{o.title}</Text>
                <Text style={s.price}>{o.priceLine}</Text>
                <Text style={s.meta}>{o.total}</Text>
                <Text style={s.label}>GOOD</Text>
                {o.pros.map((p) => <Text key={p} style={s.small}>+ {p}</Text>)}
                <Text style={s.label}>WATCH OUT</Text>
                {o.cons.map((p) => <Text key={p} style={s.small}>– {p}</Text>)}
              </View>
            ))}
          </View>
          <View style={s.tip} testID="transfer-tip">
            <Ionicons name="star" size={16} color={colors.onSurfaceInverse} />
            <Text style={s.tipText}>{TRANSFER_TIP}</Text>
          </View>

          <SectionTitle title="Emergency & embassies" testID="emergency-section" />
          {EMERGENCY.map((e) => (
            <View key={e.label} style={s.line}>
              <Text style={s.body}>{e.label}</Text>
              <Text style={s.price}>{e.value}</Text>
            </View>
          ))}
          <Pressable onPress={() => open(LINKS.indiaEmbassy)} style={s.line} testID="india-embassy-link">
            <Text style={s.body}>Embassy of India, Rabat</Text>
            <Ionicons name="open-outline" size={16} color={colors.brandPrimary} />
          </Pressable>
          <Pressable onPress={() => open(LINKS.usConsulate)} style={s.line} testID="us-consulate-link">
            <Text style={s.body}>US Embassy & Consulate (Casablanca)</Text>
            <Ionicons name="open-outline" size={16} color={colors.brandPrimary} />
          </Pressable>
          <Pressable onPress={() => open(LINKS.majorelle)} style={s.line} testID="majorelle-link">
            <Text style={s.body}>Jardin Majorelle tickets</Text>
            <Ionicons name="open-outline" size={16} color={colors.brandPrimary} />
          </Pressable>
          <Pressable onPress={() => open(LINKS.hassan)} style={s.line} testID="hassan-link">
            <Text style={s.body}>Hassan II Mosque tours</Text>
            <Ionicons name="open-outline" size={16} color={colors.brandPrimary} />
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((c) => ({
  root: { flex: 1, backgroundColor: c.surface },
  header: { paddingHorizontal: spacing.xl, paddingBottom: spacing.md, borderBottomWidth: 1, borderBottomColor: c.divider },
  kicker: { fontSize: 11, letterSpacing: 2, fontWeight: "700", color: c.brandPrimary },
  title: { fontFamily: fonts.display, fontSize: 34, color: c.onSurface, marginTop: spacing.xs },
  hero: { width: "100%", height: 200, backgroundColor: c.surfaceTertiary },
  pad: { paddingHorizontal: spacing.xl },
  box: { padding: spacing.lg, borderRadius: radius.lg, backgroundColor: c.surfaceTertiary, gap: spacing.sm, marginTop: spacing.sm },
  boxTitle: { fontSize: 14, fontWeight: "700", color: c.onSurface },
  bullet: { flexDirection: "row", gap: spacing.sm, alignItems: "flex-start" },
  body: { flex: 1, fontSize: 14, color: c.onSurfaceSecondary, lineHeight: 20 },
  villa: { paddingVertical: spacing.lg, borderBottomWidth: 1, borderBottomColor: c.divider, gap: spacing.xs },
  rank: { fontSize: 11, letterSpacing: 1.5, fontWeight: "800", color: c.brandPrimary },
  villaTitle: { fontFamily: fonts.display, fontSize: 20, color: c.onSurface },
  meta: { fontSize: 13, color: c.muted, fontWeight: "400" },
  price: { fontSize: 15, fontWeight: "700", color: c.onSurface, marginTop: spacing.xs },
  linkRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs, minHeight: 44 },
  link: { fontSize: 14, color: c.brandPrimary, fontWeight: "700" },
  disclaimer: { fontSize: 12, color: c.muted, marginTop: spacing.md, lineHeight: 17 },
  compare: { flexDirection: "row", gap: spacing.md, marginTop: spacing.sm },
  option: { flex: 1, padding: spacing.md, borderRadius: radius.lg, borderWidth: 1, borderColor: c.border, backgroundColor: c.surfaceSecondary, gap: spacing.xs },
  optTitle: { fontFamily: fonts.display, fontSize: 17, color: c.onSurface },
  label: { fontSize: 10, letterSpacing: 1.2, fontWeight: "800", color: c.onSurfaceTertiary, marginTop: spacing.sm },
  small: { fontSize: 12, color: c.onSurfaceSecondary, lineHeight: 17 },
  tip: { flexDirection: "row", gap: spacing.sm, padding: spacing.lg, borderRadius: radius.lg, backgroundColor: c.surfaceInverse, marginTop: spacing.lg },
  tipText: { flex: 1, color: c.onSurfaceInverse, fontSize: 13, lineHeight: 19 },
  line: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.md, minHeight: 48, borderBottomWidth: 1, borderBottomColor: c.divider },
}));
