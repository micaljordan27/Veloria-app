import * as React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, Moon, Smartphone, Sun } from 'lucide-react-native';
import { PALETTES } from '../../config/theme';
import { useTheme } from './ThemeProvider';
import type { ThemeMode } from '../../store/uiStore';

const MODES: { key: ThemeMode; label: string; Icon: React.ComponentType<{ size?: number; color?: string }> }[] = [
  { key: 'light', label: 'Light', Icon: Sun },
  { key: 'dark', label: 'Dark', Icon: Moon },
  { key: 'system', label: 'System', Icon: Smartphone },
];

export function AppearanceSection() {
  const { tokens, mode, palette, setMode, setPalette } = useTheme();

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: tokens.mutedFg }]}>Theme Mode</Text>
      <View style={styles.modeRow}>
        {MODES.map(({ key, label, Icon }) => {
          const active = mode === key;
          return (
            <Pressable
              key={key}
              onPress={() => setMode(key)}
              style={[
                styles.modeBtn,
                {
                  backgroundColor: active ? tokens.primary : tokens.card,
                  borderColor: active ? tokens.primary : tokens.border,
                },
              ]}
            >
              <Icon size={15} color={active ? tokens.primaryFg : tokens.fg} />
              <Text style={[styles.modeTxt, { color: active ? tokens.primaryFg : tokens.fg }]} numberOfLines={1}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.label, { color: tokens.mutedFg, marginTop: 16 }]}>Color Palette</Text>
      <View style={styles.grid}>
        {PALETTES.map((p) => {
          const selected = palette === p.id;
          return (
            <Pressable
              key={p.id}
              onPress={() => setPalette(p.id)}
              style={[
                styles.palCard,
                {
                  backgroundColor: tokens.card,
                  borderColor: selected ? tokens.primary : tokens.border,
                  borderWidth: selected ? 2 : 1,
                },
              ]}
            >
              <View style={styles.swatches}>
                <View style={[styles.swatch, { backgroundColor: p.light.primary }]} />
                <View style={[styles.swatch, { backgroundColor: p.light.accent }]} />
                <View style={[styles.swatch, { backgroundColor: p.light.deep }]} />
                {selected && (
                  <View style={[styles.checkBadge, { backgroundColor: tokens.primary }]}>
                    <Check size={11} color={tokens.primaryFg} />
                  </View>
                )}
              </View>
              <Text style={[styles.palName, { color: tokens.fg }]} numberOfLines={1}>
                {p.name}
              </Text>
              <Text style={[styles.palTag, { color: tokens.mutedFg }]} numberOfLines={1}>
                {p.tagline}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingVertical: 6 },
  label: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.7, marginBottom: 8 },
  modeRow: { flexDirection: 'row', gap: 8 },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  modeTxt: { fontSize: 13, fontWeight: '600', flexShrink: 1 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  palCard: {
    flexBasis: '47%',
    flexGrow: 1,
    minWidth: 0,
    padding: 12,
    borderRadius: 14,
  },
  swatches: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  swatch: { width: 18, height: 18, borderRadius: 9 },
  checkBadge: { marginLeft: 'auto', width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  palName: { fontSize: 13, fontWeight: '700' },
  palTag: { fontSize: 11, marginTop: 2 },
});
