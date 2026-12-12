import * as React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Check, MapPin, Trash2 } from 'lucide-react-native';
import { BottomSheet, Chip, OutlineButton, PrimaryButton, TextField } from '../ui';
import { useTheme } from '../theme/ThemeProvider';
import { useAuthStore, useCustomerStore, useUiStore } from '../../store';
import { getCountry, isValidPostcode, normalizePostcode } from '../../config/countries';
import { addressShortLine, addressTitle } from '../../services/format';
import type { AddressLabel, CustomerAddress } from '../../types/veloria';

const LABELS: { key: AddressLabel; title: string }[] = [
  { key: 'HOME', title: 'Home' },
  { key: 'WORK', title: 'Work' },
  { key: 'OTHER', title: 'Other' },
  { key: 'CUSTOM', title: 'Custom' },
];

export function AddressSheet({
  visible,
  onClose,
  onSelected,
}: {
  visible: boolean;
  onClose: () => void;
  onSelected?: (a: CustomerAddress) => void;
}) {
  const { tokens } = useTheme();
  const countryCode = useAuthStore((s) => s.countryCode);
  const cfg = getCountry(countryCode);
  const user = useAuthStore((s) => s.user);

  const addresses = useCustomerStore((s) => s.addresses);
  const selectedId = useCustomerStore((s) => s.selectedAddressId);
  const selectAddress = useCustomerStore((s) => s.selectAddress);
  const saveAddress = useCustomerStore((s) => s.saveAddress);
  const deleteAddress = useCustomerStore((s) => s.deleteAddress);

  const [editing, setEditing] = React.useState(false);
  const [editId, setEditId] = React.useState<string | undefined>();
  const [label, setLabel] = React.useState<AddressLabel>('HOME');
  const [customLabel, setCustomLabel] = React.useState('');
  const [recipientName, setRecipientName] = React.useState(user?.name ?? '');
  const [phone, setPhone] = React.useState(user?.phone ?? '');
  const [line1, setLine1] = React.useState('');
  const [area, setArea] = React.useState('');
  const [city, setCity] = React.useState(cfg.defaultCity.split(',').pop()?.trim() || cfg.defaultCity);
  const [postcode, setPostcode] = React.useState('');
  const [landmark, setLandmark] = React.useState('');
  const [saving, setSaving] = React.useState(false);

  const startNew = () => {
    setEditId(undefined);
    setLabel('HOME');
    setCustomLabel('');
    setRecipientName(user?.name ?? '');
    setPhone(user?.phone ?? '');
    setLine1('');
    setArea('');
    setCity(cfg.defaultCity.split(',').pop()?.trim() || cfg.defaultCity);
    setPostcode('');
    setLandmark('');
    setEditing(true);
  };

  const startEdit = (a: CustomerAddress) => {
    setEditId(a.id);
    setLabel(a.label);
    setCustomLabel(a.customLabel ?? '');
    setRecipientName(a.recipientName);
    setPhone(a.phone ?? '');
    setLine1(a.line1);
    setArea(a.area);
    setCity(a.city);
    setPostcode(a.postcode ?? '');
    setLandmark(a.landmark ?? '');
    setEditing(true);
  };

  const handleSave = async () => {
    if (!line1.trim() || !area.trim()) {
      useUiStore.getState().toast('Please enter street/flat and area', 'error');
      return;
    }
    if (cfg.address.showPostcode && postcode.trim() && !isValidPostcode(postcode, cfg)) {
      useUiStore.getState().toast(`Invalid ${cfg.address.postcodeHint ?? 'postcode'}`, 'error');
      return;
    }
    setSaving(true);
    try {
      const originCity = cfg.cities[0];
      const saved = await saveAddress({
        id: editId,
        label,
        customLabel: label === 'CUSTOM' ? customLabel.trim() || 'Other' : null,
        type: label === 'WORK' ? 'WORK' : label === 'HOME' ? 'HOME' : 'OTHER',
        recipientName: recipientName.trim() || user?.name || 'Guest',
        phone: phone.trim() || null,
        line1: line1.trim(),
        area: area.trim(),
        city: city.trim(),
        country: cfg.code,
        postcode: postcode.trim() ? normalizePostcode(postcode, cfg) : null,
        landmark: landmark.trim() || null,
        lat: originCity?.lat ?? null,
        lng: originCity?.lng ?? null,
        isDefault: addresses.length === 0,
      });
      setEditing(false);
      onSelected?.(saved);
      useUiStore.getState().toast('Address saved', 'success');
    } catch (e) {
      useUiStore.getState().toast(e instanceof Error ? e.message : 'Could not save address', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title={editing ? 'Address Details' : 'Saved Addresses'}>
      {editing ? (
        <View>
          <View style={styles.chipRow}>
            {LABELS.map((l) => (
              <Chip key={l.key} label={l.title} active={label === l.key} onPress={() => setLabel(l.key)} />
            ))}
          </View>
          {label === 'CUSTOM' && (
            <TextField label="Custom label" value={customLabel} onChangeText={setCustomLabel} placeholder="e.g. Mom's house" />
          )}
          <TextField label="Recipient name" value={recipientName} onChangeText={setRecipientName} placeholder="Full name" />
          <TextField label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder={cfg.phone.example} />
          <TextField
            label={cfg.address.fields[0]?.label ?? 'Flat / House / Building'}
            value={line1}
            onChangeText={setLine1}
            placeholder={cfg.address.fields[0]?.placeholder ?? 'House / Flat number'}
          />
          <TextField
            label={cfg.address.fields[1]?.label ?? 'Area / Locality'}
            value={area}
            onChangeText={setArea}
            placeholder={cfg.address.fields[1]?.placeholder ?? 'Neighborhood'}
          />
          <TextField label="City" value={city} onChangeText={setCity} placeholder="City" />
          {cfg.address.showPostcode && (
            <TextField
              label={cfg.address.fields[2]?.label ?? 'Postcode'}
              value={postcode}
              onChangeText={setPostcode}
              placeholder={cfg.address.fields[2]?.placeholder ?? ''}
            />
          )}
          <TextField label="Landmark (optional)" value={landmark} onChangeText={setLandmark} placeholder="Near gate / metro" />
          <View style={styles.actionsRow}>
            <OutlineButton title="Cancel" onPress={() => setEditing(false)} style={{ flex: 1 }} />
            <PrimaryButton title="Save Address" onPress={handleSave} loading={saving} style={{ flex: 1 }} />
          </View>
        </View>
      ) : (
        <View>
          {addresses.map((a) => {
            const active = selectedId === a.id;
            return (
              <Pressable
                key={a.id}
                onPress={() => {
                  selectAddress(a.id);
                  onSelected?.(a);
                  onClose();
                }}
                style={[
                  styles.card,
                  { backgroundColor: active ? tokens.tintA : tokens.card, borderColor: active ? tokens.primary : tokens.border },
                ]}
              >
                <View style={styles.rowTop}>
                  <MapPin size={15} color={tokens.primary} />
                  <Text style={[styles.title, { color: tokens.fg }]}>{addressTitle(a)}</Text>
                  {a.isDefault && <Text style={[styles.badge, { color: tokens.primary }]}>Default</Text>}
                  {active && <Check size={15} color={tokens.primary} />}
                </View>
                <Text style={[styles.sub, { color: tokens.mutedFg }]}>{addressShortLine(a)}</Text>
                <View style={styles.cardFooter}>
                  <Pressable onPress={() => startEdit(a)}>
                    <Text style={{ color: tokens.primary, fontSize: 12, fontWeight: '700' }}>Edit</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => {
                      void deleteAddress(a.id);
                    }}
                  >
                    <Trash2 size={14} color="#DC2626" />
                  </Pressable>
                </View>
              </Pressable>
            );
          })}
          <PrimaryButton title="Add New Address" icon="Plus" onPress={startNew} style={{ marginTop: 6 }} />
        </View>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  actionsRow: { flexDirection: 'row', gap: 10, marginTop: 6, marginBottom: 12 },
  card: { padding: 13, borderRadius: 14, borderWidth: 1, marginBottom: 10 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { fontSize: 14, fontWeight: '700', flex: 1 },
  badge: { fontSize: 11, fontWeight: '700' },
  sub: { fontSize: 12, marginTop: 4 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
});
