import * as React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Location from 'expo-location';
import { Crosshair, MapPin, Plus, Search } from 'lucide-react-native';
import { BottomSheet, Chip } from '../ui';
import { useTheme } from '../theme/ThemeProvider';
import { useAuthStore, useCustomerStore, useUiStore } from '../../store';
import { getCountry } from '../../config/countries';
import { addressShortLine, addressTitle } from '../../services/format';
import { api } from '../../services/apiClient';
import type { DiscoverLocation } from '../../types/veloria';

export function LocationPickerSheet({
  visible,
  onClose,
  onAddAddress,
  onLocationChanged,
}: {
  visible: boolean;
  onClose: () => void;
  onAddAddress?: () => void;
  onLocationChanged?: () => void;
}) {
  const { tokens } = useTheme();
  const countryCode = useAuthStore((s) => s.countryCode);
  const cfg = getCountry(countryCode);

  const addresses = useCustomerStore((s) => s.addresses);
  const selectedAddressId = useCustomerStore((s) => s.selectedAddressId);
  const selectAddress = useCustomerStore((s) => s.selectAddress);
  const recentLocs = useCustomerStore((s) => s.recentLocs);
  const setDiscoverLoc = useCustomerStore((s) => s.setDiscoverLoc);

  const [query, setQuery] = React.useState('');
  const [searching, setSearching] = React.useState(false);
  const [results, setResults] = React.useState<DiscoverLocation[]>([]);
  const [gpsLoading, setGpsLoading] = React.useState(false);

  const useCurrentGps = async () => {
    setGpsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        useUiStore.getState().toast('Location permission is needed to detect your area', 'info');
        setGpsLoading(false);
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude: lat, longitude: lng } = pos.coords;
      let label = `${lat.toFixed(3)}, ${lng.toFixed(3)}`;
      let detectedCode: string | null = null;
      try {
        const rev = await api.get<{ label?: string; countryCode?: string }>(`/geocode?lat=${lat}&lng=${lng}`);
        if (rev.label) label = rev.label;
        if (rev.countryCode) detectedCode = rev.countryCode;
      } catch {
        /* fallback label */
      }
      selectAddress(null);
      setDiscoverLoc({ lat, lng, label, countryCode: detectedCode ?? countryCode });
      onLocationChanged?.();
      useUiStore.getState().toast(`Location set to ${label}`, 'success');
      onClose();
    } catch {
      useUiStore.getState().toast('Could not read GPS location', 'error');
    } finally {
      setGpsLoading(false);
    }
  };

  const runSearch = async (text: string) => {
    setQuery(text);
    const trimmed = text.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }
    setSearching(true);
    try {
      const data = await api.get<{ results?: DiscoverLocation[] }>(
        `/geocode?q=${encodeURIComponent(trimmed)}&country=${countryCode}`,
      );
      setResults(data.results ?? []);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const pickLoc = (loc: DiscoverLocation) => {
    selectAddress(null);
    setDiscoverLoc({ ...loc, countryCode: loc.countryCode ?? countryCode });
    onLocationChanged?.();
    onClose();
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Choose your location">
      <Pressable
        onPress={useCurrentGps}
        style={[styles.gpsRow, { backgroundColor: tokens.tintA, borderColor: tokens.border }]}
      >
        {gpsLoading ? (
          <ActivityIndicator size="small" color={tokens.primary} />
        ) : (
          <Crosshair size={18} color={tokens.primary} />
        )}
        <View style={{ flex: 1 }}>
          <Text style={[styles.gpsTitle, { color: tokens.primary }]}>Use current GPS location</Text>
          <Text style={[styles.gpsSub, { color: tokens.mutedFg }]}>Auto-detect nearest studios & travel fees</Text>
        </View>
      </Pressable>

      <View style={[styles.searchBox, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
        <Search size={16} color={tokens.mutedFg} />
        <TextInput
          value={query}
          onChangeText={runSearch}
          placeholder={`Search area or city in ${cfg.name}…`}
          placeholderTextColor={tokens.mutedFg}
          style={[styles.searchInput, { color: tokens.fg }]}
        />
        {searching && <ActivityIndicator size="small" color={tokens.primary} />}
      </View>

      {results.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionLbl, { color: tokens.mutedFg }]}>Search results</Text>
          {results.map((r, i) => (
            <Pressable
              key={`${r.label}-${i}`}
              onPress={() => pickLoc(r)}
              style={[styles.itemRow, { borderBottomColor: tokens.border }]}
            >
              <MapPin size={15} color={tokens.primary} />
              <Text style={[styles.itemTxt, { color: tokens.fg }]} numberOfLines={1}>
                {r.label}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {addresses.length > 0 && (
        <View style={styles.section}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionLbl, { color: tokens.mutedFg }]}>Saved addresses</Text>
            {onAddAddress && (
              <Pressable onPress={onAddAddress} style={styles.addLink}>
                <Plus size={14} color={tokens.primary} />
                <Text style={{ color: tokens.primary, fontSize: 12, fontWeight: '700' }}>Add</Text>
              </Pressable>
            )}
          </View>
          {addresses.map((a) => {
            const active = selectedAddressId === a.id;
            return (
              <Pressable
                key={a.id}
                onPress={() => {
                  selectAddress(a.id);
                  onLocationChanged?.();
                  onClose();
                }}
                style={[
                  styles.addrCard,
                  {
                    backgroundColor: active ? tokens.tintA : tokens.card,
                    borderColor: active ? tokens.primary : tokens.border,
                  },
                ]}
              >
                <Text style={[styles.addrTitle, { color: tokens.fg }]}>
                  {addressTitle(a)} {a.isDefault ? '· Default' : ''}
                </Text>
                <Text style={[styles.addrSub, { color: tokens.mutedFg }]} numberOfLines={1}>
                  {addressShortLine(a)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {recentLocs.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionLbl, { color: tokens.mutedFg }]}>Recent locations</Text>
          <View style={styles.chips}>
            {recentLocs.map((r, i) => (
              <Chip key={`${r.label}-${i}`} label={r.label} icon="MapPin" onPress={() => pickLoc(r)} />
            ))}
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={[styles.sectionLbl, { color: tokens.mutedFg }]}>Popular areas in {cfg.name}</Text>
        <View style={styles.chips}>
          {cfg.cities.slice(0, 8).map((c) => (
            <Chip
              key={c.label}
              label={c.label}
              onPress={() => pickLoc({ lat: c.lat, lng: c.lng, label: c.label, countryCode: cfg.code })}
            />
          ))}
        </View>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  gpsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  gpsTitle: { fontSize: 14, fontWeight: '700' },
  gpsSub: { fontSize: 12, marginTop: 2 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    marginBottom: 14,
  },
  searchInput: { flex: 1, fontSize: 14 },
  section: { marginBottom: 16 },
  sectionLbl: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  addLink: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, borderBottomWidth: 1 },
  itemTxt: { flex: 1, fontSize: 14 },
  addrCard: { padding: 11, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
  addrTitle: { fontSize: 13, fontWeight: '700' },
  addrSub: { fontSize: 12, marginTop: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
