import * as React from 'react';
import { useColorScheme } from 'react-native';
import { getPalette, PALETTES, type PaletteId, type ThemeTokens } from '../../config/theme';
import { useUiStore, type ThemeMode } from '../../store/uiStore';

interface ThemeContextValue {
  tokens: ThemeTokens;
  isDark: boolean;
  mode: ThemeMode;
  palette: PaletteId;
  setMode: (mode: ThemeMode) => void;
  setPalette: (palette: PaletteId) => void;
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const mode = useUiStore((s) => s.themeMode);
  const palette = useUiStore((s) => s.palette);
  const setMode = useUiStore((s) => s.setThemeMode);
  const setPalette = useUiStore((s) => s.setPalette);

  const isDark = mode === 'dark' || (mode === 'system' && systemScheme === 'dark');
  const meta = getPalette(palette) ?? PALETTES[0];
  const tokens = isDark ? meta.dark : meta.light;

  const value = React.useMemo<ThemeContextValue>(
    () => ({ tokens, isDark, mode, palette, setMode, setPalette }),
    [tokens, isDark, mode, palette, setMode, setPalette],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) {
    const fallback = PALETTES[0];
    return {
      tokens: fallback.light,
      isDark: false,
      mode: 'light',
      palette: 'veloria',
      setMode: () => undefined,
      setPalette: () => undefined,
    };
  }
  return ctx;
}
