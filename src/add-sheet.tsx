import { useEffect, useState } from "react";
import { Modal, Pressable, Text, TextInput, View } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/src/ui";
import { fonts, makeStyles, radius, spacing, useTheme } from "@/src/theme";

export type Field = { key: string; label: string; placeholder?: string; keyboard?: "default" | "numeric"; required?: boolean };

export function AddSheet({ visible, title, fields, onClose, onSubmit, testID }: {
  visible: boolean; title: string; fields: Field[]; onClose: () => void;
  onSubmit: (values: Record<string, string>) => Promise<void>; testID: string;
}) {
  const s = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [values, setValues] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { if (visible) { setValues({}); setError(""); } }, [visible]);

  const save = async () => {
    const missing = fields.find((f) => f.required && !values[f.key]?.trim());
    if (missing) { setError(`${missing.label} is required`); return; }
    setBusy(true);
    try { await onSubmit(values); onClose(); } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <Pressable style={s.backdrop} onPress={onClose} testID={`${testID}-backdrop`} />
        <View style={[s.sheet, { paddingBottom: insets.bottom + spacing.lg }]} testID={testID}>
          <Text style={s.title}>{title}</Text>
          {fields.map((f) => (
            <View key={f.key} style={{ gap: spacing.xs }}>
              <Text style={s.label}>{f.label}</Text>
              <TextInput
                testID={`${testID}-input-${f.key}`}
                style={s.input}
                placeholder={f.placeholder}
                placeholderTextColor={colors.muted}
                keyboardType={f.keyboard === "numeric" ? "decimal-pad" : "default"}
                value={values[f.key] ?? ""}
                onChangeText={(t) => setValues((v) => ({ ...v, [f.key]: t }))}
              />
            </View>
          ))}
          {error ? <Text style={s.error} testID={`${testID}-error`}>{error}</Text> : null}
          <Button label="Save" onPress={save} loading={busy} testID={`${testID}-save`} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const useStyles = makeStyles((c) => ({
  backdrop: { flex: 1, backgroundColor: c.scrim, opacity: 0.6 },
  sheet: {
    backgroundColor: c.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg,
    padding: spacing.xl, gap: spacing.lg,
  },
  title: { fontFamily: fonts.display, fontSize: 22, color: c.onSurface },
  label: { fontSize: 12, fontWeight: "700", color: c.onSurfaceTertiary, letterSpacing: 0.5 },
  input: {
    minHeight: 48, borderWidth: 1, borderColor: c.border, borderRadius: radius.md,
    backgroundColor: c.surfaceSecondary, paddingHorizontal: spacing.md, fontSize: 15, color: c.onSurface,
  },
  error: { color: c.error, fontWeight: "600" },
}));
