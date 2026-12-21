// Design tokens (from /app/design_guidelines.json). Light theme only.
import { useMemo } from "react";
import { Appearance, Platform, StyleSheet, useColorScheme } from "react-native";

export type ColorScheme = "light" | "dark";

const light = {
  surface: "#F9F6F0",
  onSurface: "#2A2626",
  surfaceSecondary: "#FFFFFF",
  onSurfaceSecondary: "#2A2626",
  surfaceTertiary: "#F2EAE0",
  onSurfaceTertiary: "#4A4240",
  surfaceInverse: "#2A2626",
  onSurfaceInverse: "#F9F6F0",
  muted: "#7D7572",
  brand: "#A94429",
  onBrand: "#FFFFFF",
  brandPrimary: "#A94429",
  onBrandPrimary: "#FFFFFF",
  brandSecondary: "#D27E64",
  onBrandSecondary: "#2A2626",
  brandTertiary: "#EAD2C9",
  onBrandTertiary: "#A94429",
  success: "#4A6D50",
  onSuccess: "#FFFFFF",
  warning: "#C28F3D",
  onWarning: "#FFFFFF",
  error: "#9A3B3B",
  onError: "#FFFFFF",
  info: "#465B67",
  onInfo: "#FFFFFF",
  border: "#E5DDD5",
  borderStrong: "#CFC1B4",
  divider: "#E5DDD5",
  scrim: "rgba(42,38,38,0.92)",
  scrimClear: "rgba(42,38,38,0)",
};

export type ThemeColors = typeof light;
export const colors = light;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 };
export const radius = { sm: 0, md: 6, lg: 12, pill: 999 };
export const fonts = {
  display: Platform.select({ ios: "Georgia", android: "serif", default: "Georgia, serif" }) as string,
};

export const defaultScheme = "light" satisfies ColorScheme;
export const themes: { light: ThemeColors; dark?: ThemeColors } = { light };

export function setColorScheme(scheme: ColorScheme | null) {
  Appearance.setColorScheme?.(scheme ?? "unspecified");
}
setColorScheme?.(themes.dark ? null : defaultScheme);

export function useTheme(): { scheme: ColorScheme; colors: ThemeColors } {
  const system = useColorScheme();
  const scheme: ColorScheme = (system === "light" || system === "dark") && themes[system] ? system : defaultScheme;
  return { scheme, colors: themes[scheme] ?? themes.light };
}

export function makeStyles<T extends StyleSheet.NamedStyles<T> | StyleSheet.NamedStyles<any>>(
  factory: (colors: ThemeColors) => T & StyleSheet.NamedStyles<any>,
): () => T {
  return function useStyles(): T {
    const { colors } = useTheme();
    return useMemo(() => StyleSheet.create(factory(colors)), [colors]);
  };
}
