import * as React from 'react';
import { Image, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Camera, Check, Home, Store } from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { Card, Chip, FadeInView, Money, OutlineButton, PrimaryButton, ResponsiveContainer, ScreenHeader, SkeletonCard, SkeletonList, StepProgressBar, StickyFooter, TextField } from '../../components/ui';
import { AddressSheet } from '../../components/shared/AddressSheet';
import { PaymentModal } from '../../components/shared/PaymentModal';
import { useCustomerStore, useUiStore } from '../../store';
import { KEYBOARD_BEHAVIOR, useHardwareBack, useImageUpload, useResponsiveLayout } from '../../hooks';
import { addDaysStr, fmtDate, fmtTime, money, todayStr } from '../../services/format';
import type { CustomerStackParamList } from '../../types/navigation';
import type { Booking } from '../../types/veloria';

type Nav = NativeStackNavigationProp<CustomerStackParamList>;
type Rt = RouteProp<CustomerStackParamList, 'BookingWizard'>;

export function BookingWizardScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Rt>();

  const detail = useCustomerStore((s) => s.artistDetail);
  const loadArtist = useCustomerStore((s) => s.loadArtist);
  const draft = useCustomerStore((s) => s.draft);
  const setDraft = useCustomerStore((s) => s.setDraft);
  const slots = useCustomerStore((s) => s.slots);
  const loadSlots = useCustomerStore((s) => s.loadSlots);
  const payQuote = useCustomerStore((s) => s.payQuote);
  const loadPayQuote = useCustomerStore((s) => s.loadPayQuote);
  const applyCoupon = useCustomerStore((s) => s.applyCoupon);
  const clearCoupon = useCustomerStore((s) => s.clearCoupon);
  const createBooking = useCustomerStore((s) => s.createBooking);
  const payBooking = useCustomerStore((s) => s.payBooking);
  const addresses = useCustomerStore((s) => s.addresses);
  const selectedAddressId = useCustomerStore((s) => s.selectedAddressId);

  const { pickAndUpload, uploading } = useImageUpload('portfolio');

  const [step, setStep] = React.useState(0);
  const [couponInput, setCouponInput] = React.useState('');
  const [addrOpen, setAddrOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [createdBooking, setCreatedBooking] = React.useState<Booking | null>(null);
  const [payOpen, setPayOpen] = React.useState(false);

  useHardwareBack(
    React.useCallback(() => {
      if (step > 0) {
        setStep((s) => Math.max(0, s - 1));
        return true;
      }
      return false;
    }, [step]),
    step > 0,
  );

  const selectedDate = draft.date ?? todayStr();
  const dates = React.useMemo(() => Array.from({ length: 14 }, (_, i) => addDaysStr(todayStr(), i)), []);

  React.useEffect(() => {
    if (!detail || detail.id !== params.artistId) {
      void loadArtist(params.artistId);
    }
  }, [params.artistId, detail, loadArtist]);

  React.useEffect(() => {
    if (!draft.date) setDraft({ date: todayStr() });
  }, [draft.date, setDraft]);

  const selectedServices = React.useMemo(
    () => (detail?.services ?? []).filter((sv) => draft.serviceIds.includes(sv.id)),
    [detail, draft.serviceIds],
  );

  const totalDuration = selectedServices.reduce((sum, s) => sum + s.durationMin, 0) || 60;
  const localSubtotal = selectedServices.reduce((sum, s) => sum + s.basePrice, 0);

  React.useEffect(() => {
    if (step === 1 && detail) {
      void loadSlots(detail.id, selectedDate, totalDuration, draft.staffId);
    }
    if (step === 2 && detail && draft.serviceIds.length > 0) {
      void loadPayQuote(detail.id, draft.serviceIds, draft.mode);
    }
  }, [step, detail, selectedDate, totalDuration, draft.staffId, draft.serviceIds, draft.mode, loadSlots, loadPayQuote]);

  React.useEffect(() => {
    if (draft.mode === 'HOME' && !draft.addressNote && addresses.length > 0) {
      const def = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0];
      setDraft({
        addressNote: [def.line1, def.area, def.city].filter(Boolean).join(', '),
        addressLat: def.lat ?? undefined,
        addressLng: def.lng ?? undefined,
      });
    }
  }, [draft.mode, draft.addressNote, addresses, selectedAddressId, setDraft]);

  const toggleService = (id: string) => {
    const next = draft.serviceIds.includes(id)
      ? draft.serviceIds.filter((x) => x !== id)
      : [...draft.serviceIds, id];
    setDraft({ serviceIds: next });
  };

  const handleUploadRef = async () => {
    const url = await pickAndUpload();
    if (url) setDraft({ refImages: [...draft.refImages, url] });
  };

  const handleApplyCoupon = async () => {
    try {
      await applyCoupon(couponInput, localSubtotal);
      useUiStore.getState().toast('Promo applied', 'success');
    } catch (e) {
      useUiStore.getState().toast(e instanceof Error ? e.message : 'Invalid coupon', 'error');
    }
  };

  const handleSubmitBooking = async () => {
    setSubmitting(true);
    try {
      const bk = await createBooking();
      setCreatedBooking(bk);
      if (bk.status === 'APPROVED_AWAITING_PAYMENT' && bk.depositAmount > bk.paidTotal) {
        setPayOpen(true);
      } else {
        useUiStore.getState().toast(`Booking ${bk.ref} submitted!`, 'success');
        navigation.navigate('CustomerTabs', { screen: 'AppointmentsTab' });
      }
    } catch (e) {
      useUiStore.getState().toast(e instanceof Error ? e.message : 'Booking failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!detail) {
    return (
      <View style={{ flex: 1, backgroundColor: tokens.bg }}>
        <ScreenHeader title="Book Appointment" onBack={() => navigation.goBack()} />
        <View style={{ paddingHorizontal: layout.horizontalPadding, paddingTop: 16 }}>
          <ResponsiveContainer maxWidth={layout.formMaxWidth}>
            <SkeletonCard />
            <SkeletonList count={3} />
          </ResponsiveContainer>
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader
        title="Book Appointment"
        subtitle={`Step ${step + 1} of 3 · ${detail.businessName}`}
        onBack={() => (step > 0 ? setStep(step - 1) : navigation.goBack())}
      />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={KEYBOARD_BEHAVIOR}>
        <ScrollView
          contentContainerStyle={{
            paddingVertical: 16,
            paddingHorizontal: layout.horizontalPadding,
            paddingBottom: layout.stickySpacerHeight,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ResponsiveContainer maxWidth={layout.formMaxWidth}>
            <StepProgressBar
              total={3}
              current={step}
              labels={['Select Services', 'Date & Time Slot', 'Review & Confirm']}
              style={{ marginBottom: 16 }}
            />
            {step === 0 && (
              <FadeInView key="wiz-0">
                <Text style={[styles.secTitle, { color: tokens.fg }]}>Select Services</Text>
                {detail.services.map((sv) => {
                  const active = draft.serviceIds.includes(sv.id);
                  return (
                    <Card
                      key={sv.id}
                      onPress={() => toggleService(sv.id)}
                      style={{
                        marginBottom: 10,
                        borderColor: active ? tokens.primary : tokens.border,
                        borderWidth: active ? 2 : 1,
                        backgroundColor: active ? tokens.tintA : tokens.card,
                      }}
                    >
                      <View style={styles.rowBetween}>
                        <View style={{ flex: 1, minWidth: 0 }}>
                          <Text style={[styles.svcName, { color: tokens.fg }]} numberOfLines={2}>
                            {sv.name}
                          </Text>
                          <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }}>{sv.durationMin} min</Text>
                        </View>
                        <View style={styles.priceCheck}>
                          <Money amount={sv.basePrice} />
                          {active && <Check size={16} color={tokens.primary} />}
                        </View>
                      </View>
                    </Card>
                  );
                })}

                <Text style={[styles.secTitle, { color: tokens.fg, marginTop: 14 }]}>Where should it happen?</Text>
                <View style={[styles.modeRow, layout.isCompact && { flexWrap: 'wrap' }]}>
                  {detail.salonService && (
                    <Pressable
                      onPress={() => setDraft({ mode: 'SALON' })}
                      style={[
                        styles.modeBtn,
                        { backgroundColor: draft.mode === 'SALON' ? tokens.tintA : tokens.card, borderColor: draft.mode === 'SALON' ? tokens.primary : tokens.border },
                      ]}
                    >
                      <Store size={16} color={draft.mode === 'SALON' ? tokens.primary : tokens.mutedFg} />
                      <Text style={[styles.modeTxt, { color: tokens.fg }]} numberOfLines={1}>
                        At Salon
                      </Text>
                    </Pressable>
                  )}
                  {detail.homeService && (
                    <Pressable
                      onPress={() => setDraft({ mode: 'HOME' })}
                      style={[
                        styles.modeBtn,
                        { backgroundColor: draft.mode === 'HOME' ? tokens.tintA : tokens.card, borderColor: draft.mode === 'HOME' ? tokens.primary : tokens.border },
                      ]}
                    >
                      <Home size={16} color={draft.mode === 'HOME' ? tokens.primary : tokens.mutedFg} />
                      <Text style={[styles.modeTxt, { color: tokens.fg }]} numberOfLines={1}>
                        Home Visit (+{money(detail.homeServiceCharge)})
                      </Text>
                    </Pressable>
                  )}
                </View>

            {draft.mode === 'HOME' && (
              <Card style={{ marginTop: 10 }}>
                <TextField
                  label="Doorstep Address"
                  value={draft.addressNote ?? ''}
                  onChangeText={(v) => setDraft({ addressNote: v })}
                  placeholder="Flat, building, area…"
                />
                <OutlineButton title="Pick Saved Address" icon="MapPin" onPress={() => setAddrOpen(true)} />
              </Card>
            )}

            {detail.staff.length > 0 && (
              <View style={{ marginTop: 16 }}>
                <Text style={[styles.secTitle, { color: tokens.fg }]}>Preferred Stylist</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ marginHorizontal: -layout.horizontalPadding }}
                  contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 8 }}
                >
                  <Chip label="Any available" active={!draft.staffId} onPress={() => setDraft({ staffId: null })} />
                  {detail.staff.map((st) => (
                    <Chip
                      key={st.id}
                      label={st.name}
                      active={draft.staffId === st.id}
                      onPress={() => setDraft({ staffId: st.id })}
                    />
                  ))}
                </ScrollView>
              </View>
            )}
          </FadeInView>
        )}

        {step === 1 && (
          <FadeInView key="wiz-1">
            <Text style={[styles.secTitle, { color: tokens.fg }]}>Pick a Date</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 16, marginHorizontal: -layout.horizontalPadding }}
              contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 8 }}
            >
              {dates.map((d) => (
                <Chip
                  key={d}
                  label={fmtDate(d)}
                  active={selectedDate === d}
                  onPress={() => setDraft({ date: d, time: undefined })}
                />
              ))}
            </ScrollView>

            <Text style={[styles.secTitle, { color: tokens.fg }]}>Available Time Slots ({totalDuration} min)</Text>
            {slots?.closed ? (
              <Card>
                <Text style={{ color: tokens.mutedFg }}>{slots.reason ?? 'Studio is closed on this day.'}</Text>
              </Card>
            ) : (
              <View style={styles.slotGrid}>
                {(slots?.slots ?? []).map((t) => (
                  <Chip
                    key={t}
                    label={fmtTime(t)}
                    active={draft.time === t}
                    onPress={() => setDraft({ time: t })}
                  />
                ))}
              </View>
            )}

            <TextField
              label="Notes or inspiration (optional)"
              value={draft.notes ?? ''}
              onChangeText={(v) => setDraft({ notes: v })}
              multiline
              placeholder="Share nail length, hair goals, or arrival notes…"
              containerStyle={{ marginTop: 18 }}
            />

            <View style={{ marginTop: 4 }}>
              <OutlineButton
                title={uploading ? 'Uploading photo…' : 'Attach Inspiration Photo'}
                icon="Camera"
                onPress={handleUploadRef}
              />
              {draft.refImages.length > 0 && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ marginTop: 10, marginHorizontal: -layout.horizontalPadding }}
                  contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 8 }}
                >
                  {draft.refImages.map((img, i) => (
                    <Image key={i} source={{ uri: img }} style={styles.refImg} />
                  ))}
                </ScrollView>
              )}
            </View>
          </FadeInView>
        )}

        {step === 2 && (
          <FadeInView key="wiz-2">
            <Card>
              <Text style={[styles.secTitle, { color: tokens.fg }]}>Booking Summary</Text>
              <Text style={{ fontSize: 13, color: tokens.mutedFg, marginBottom: 10 }}>
                {fmtDate(selectedDate)} at {fmtTime(draft.time ?? '')} · {draft.mode === 'HOME' ? 'Home visit' : 'At salon'}
              </Text>
              {selectedServices.map((sv) => (
                <View key={sv.id} style={styles.sumRow}>
                  <Text style={{ color: tokens.fg, fontSize: 14, flex: 1, minWidth: 0, paddingRight: 8 }} numberOfLines={1}>
                    {sv.name}
                  </Text>
                  <Money amount={sv.basePrice} />
                </View>
              ))}
              {payQuote && (
                <>
                  {payQuote.homeCharge > 0 && (
                    <View style={styles.sumRow}>
                      <Text style={{ color: tokens.mutedFg, fontSize: 13 }}>Home travel fee</Text>
                      <Money amount={payQuote.homeCharge} />
                    </View>
                  )}
                  {payQuote.taxAmount > 0 && (
                    <View style={styles.sumRow}>
                      <Text style={{ color: tokens.mutedFg, fontSize: 13 }}>{payQuote.taxLabel ?? 'Tax'}</Text>
                      <Money amount={payQuote.taxAmount} />
                    </View>
                  )}
                  {draft.coupon && (
                    <View style={styles.sumRow}>
                      <Text style={{ color: '#16A34A', fontSize: 13 }}>Promo ({draft.coupon.code})</Text>
                      <Text style={{ color: '#16A34A', fontWeight: '700' }}>−{money(draft.coupon.discount)}</Text>
                    </View>
                  )}
                  <View style={[styles.sumTotal, { borderTopColor: tokens.border }]}>
                    <Text style={{ color: tokens.fg, fontSize: 16, fontWeight: '800' }}>Total Quote</Text>
                    <Money amount={Math.max(0, payQuote.total - (draft.coupon?.discount ?? 0))} style={{ fontSize: 18 }} />
                  </View>
                  <Text style={{ fontSize: 12, color: tokens.primary, marginTop: 8, fontWeight: '600' }}>
                    {payQuote.policyLabel} · {payQuote.policyTiming}
                  </Text>
                </>
              )}
            </Card>

            <Card style={{ marginTop: 12 }}>
              <Text style={[styles.secTitle, { color: tokens.fg }]}>Promo Code</Text>
              <View style={styles.couponRow}>
                <TextField
                  value={couponInput}
                  onChangeText={setCouponInput}
                  placeholder="Enter coupon code"
                  autoCapitalize="characters"
                  containerStyle={{ flex: 1, marginBottom: 0 }}
                />
                {draft.coupon ? (
                  <OutlineButton title="Remove" onPress={clearCoupon} />
                ) : (
                  <OutlineButton title="Apply" tone="primary" onPress={handleApplyCoupon} />
                )}
              </View>
            </Card>
          </FadeInView>
        )}
          </ResponsiveContainer>
        </ScrollView>
      </KeyboardAvoidingView>

      <StickyFooter maxWidth={layout.formMaxWidth}>
        {step < 2 ? (
          <PrimaryButton
            title={step === 0 ? `Next: Pick Time (${draft.serviceIds.length})` : 'Next: Review Quote'}
            disabled={(step === 0 && draft.serviceIds.length === 0) || (step === 1 && !draft.time)}
            onPress={() => setStep(step + 1)}
          />
        ) : (
          <PrimaryButton
            title="Confirm & Request Booking"
            onPress={handleSubmitBooking}
            loading={submitting}
          />
        )}
      </StickyFooter>

      <AddressSheet
        visible={addrOpen}
        onClose={() => setAddrOpen(false)}
        onSelected={(a) =>
          setDraft({
            addressNote: [a.line1, a.area, a.city].filter(Boolean).join(', '),
            addressLat: a.lat ?? undefined,
            addressLng: a.lng ?? undefined,
          })
        }
      />

      {createdBooking && (
        <PaymentModal
          visible={payOpen}
          onClose={() => {
            setPayOpen(false);
            navigation.navigate('CustomerTabs', { screen: 'AppointmentsTab' });
          }}
          title="Pay Booking Deposit"
          subtitle={`${createdBooking.ref} · ${detail.businessName}`}
          amountDue={Math.max(0, createdBooking.depositAmount - createdBooking.paidTotal)}
          onConfirm={(method, walletAmt) => payBooking(createdBooking.id, method, walletAmt)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  secTitle: { fontSize: 16, fontWeight: '800', marginBottom: 10 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  svcName: { fontSize: 15, fontWeight: '800' },
  priceCheck: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  modeRow: { flexDirection: 'row', gap: 10 },
  modeBtn: { flex: 1, minWidth: 130, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 13, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1 },
  modeTxt: { fontSize: 13, fontWeight: '700', flexShrink: 1 },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  refImg: { width: 72, height: 72, borderRadius: 10 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  sumTotal: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, marginTop: 8, paddingTop: 10 },
  couponRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
});
