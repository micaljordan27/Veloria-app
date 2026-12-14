import * as React from 'react';
import { Image, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Calendar, Camera, Check, Clock, Home, Store } from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { Card, Chip, FadeInView, Money, OutlineButton, PressableScale, PrimaryButton, ResponsiveContainer, ScreenHeader, SkeletonCard, SkeletonList, StepProgressBar, StickyFooter, TextField } from '../../components/ui';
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
                      tone={active ? 'elevated' : 'subtle'}
                      onPress={() => toggleService(sv.id)}
                      style={{
                        marginBottom: 10,
                        borderColor: active ? tokens.primary : tokens.border,
                        borderWidth: active ? 1.5 : StyleSheet.hairlineWidth,
                        backgroundColor: active ? tokens.tintA : tokens.card,
                      }}
                    >
                      <View style={styles.rowBetween}>
                        <View style={{ flex: 1, minWidth: 0 }}>
                          <Text style={[styles.svcName, { color: tokens.fg }]} numberOfLines={2}>
                            {sv.name}
                          </Text>
                          <View style={styles.svcDurationRow}>
                            <Clock size={11} color={tokens.mutedFg} />
                            <Text style={{ fontSize: 12, color: tokens.mutedFg, fontWeight: '600' }}>
                              {sv.durationMin} min
                            </Text>
                          </View>
                        </View>
                        <View style={styles.priceCheck}>
                          <Money amount={sv.basePrice} style={{ fontSize: 16 }} />
                          <View
                            style={[
                              styles.checkBadge,
                              {
                                backgroundColor: active ? tokens.primary : 'transparent',
                                borderColor: active ? tokens.primary : tokens.border,
                              },
                            ]}
                          >
                            {active && <Check size={12} color={tokens.primaryFg} strokeWidth={3} />}
                          </View>
                        </View>
                      </View>
                    </Card>
                  );
                })}

                <Text style={[styles.secTitle, { color: tokens.fg, marginTop: 18 }]}>Where should it happen?</Text>
                <View style={[styles.modeRow, layout.isCompact && { flexWrap: 'wrap' }]}>
                  {detail.salonService && (
                    <PressableScale
                      onPress={() => setDraft({ mode: 'SALON' })}
                      style={[
                        styles.modeBtn,
                        {
                          backgroundColor: draft.mode === 'SALON' ? tokens.tintA : tokens.card,
                          borderColor: draft.mode === 'SALON' ? tokens.primary : tokens.border,
                        },
                      ]}
                    >
                      <View style={[styles.modeIconWell, { backgroundColor: draft.mode === 'SALON' ? tokens.primary : tokens.muted }]}>
                        <Store size={17} color={draft.mode === 'SALON' ? tokens.primaryFg : tokens.primary} />
                      </View>
                      <Text style={[styles.modeTxt, { color: tokens.fg }]} numberOfLines={1}>
                        At Salon
                      </Text>
                      <Text style={{ fontSize: 11, color: tokens.mutedFg }} numberOfLines={1}>
                        In-studio visit
                      </Text>
                    </PressableScale>
                  )}
                  {detail.homeService && (
                    <PressableScale
                      onPress={() => setDraft({ mode: 'HOME' })}
                      style={[
                        styles.modeBtn,
                        {
                          backgroundColor: draft.mode === 'HOME' ? tokens.tintA : tokens.card,
                          borderColor: draft.mode === 'HOME' ? tokens.primary : tokens.border,
                        },
                      ]}
                    >
                      <View style={[styles.modeIconWell, { backgroundColor: draft.mode === 'HOME' ? tokens.primary : tokens.muted }]}>
                        <Home size={17} color={draft.mode === 'HOME' ? tokens.primaryFg : tokens.primary} />
                      </View>
                      <Text style={[styles.modeTxt, { color: tokens.fg }]} numberOfLines={1}>
                        Home Visit
                      </Text>
                      <Text style={{ fontSize: 11, color: tokens.primary, fontWeight: '700' }} numberOfLines={1}>
                        +{money(detail.homeServiceCharge)} travel
                      </Text>
                    </PressableScale>
                  )}
                </View>

            {draft.mode === 'HOME' && (
              <Card tone="elevated" style={{ marginTop: 12 }}>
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
              <View style={{ marginTop: 18 }}>
                <Text style={[styles.secTitle, { color: tokens.fg }]}>Preferred Specialist</Text>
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
            <Text style={[styles.secTitle, { color: tokens.fg }]}>Select Date</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 20, marginHorizontal: -layout.horizontalPadding }}
              contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 8 }}
            >
              {dates.map((d) => {
                const active = selectedDate === d;
                const parsed = new Date(`${d}T00:00:00`);
                const valid = !Number.isNaN(parsed.getTime());
                const weekday = valid ? parsed.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase() : '';
                const dayNum = valid ? String(parsed.getDate()) : d.slice(-2);
                const monthTxt = valid ? parsed.toLocaleDateString('en-US', { month: 'short' }).toUpperCase() : '';
                return (
                  <PressableScale
                    key={d}
                    onPress={() => setDraft({ date: d, time: undefined })}
                    scaleTo={0.95}
                    style={[
                      styles.dateCard,
                      {
                        backgroundColor: active ? tokens.primary : tokens.card,
                        borderColor: active ? tokens.primary : tokens.border,
                      },
                    ]}
                  >
                    <Text style={[styles.dateWeek, { color: active ? 'rgba(255,255,255,0.75)' : tokens.mutedFg }]}>
                      {weekday}
                    </Text>
                    <Text style={[styles.dateDay, { color: active ? tokens.primaryFg : tokens.fg }]}>
                      {dayNum}
                    </Text>
                    <Text style={[styles.dateMonth, { color: active ? 'rgba(255,255,255,0.85)' : tokens.mutedFg }]}>
                      {monthTxt}
                    </Text>
                  </PressableScale>
                );
              })}
            </ScrollView>

            <View style={styles.slotHeaderRow}>
              <Text style={[styles.secTitle, { color: tokens.fg, marginBottom: 0 }]}>Available Slots</Text>
              <View style={[styles.durPill, { backgroundColor: tokens.tintA }]}>
                <Clock size={11} color={tokens.primary} />
                <Text style={{ fontSize: 11, fontWeight: '800', color: tokens.primary }}>{totalDuration} min</Text>
              </View>
            </View>
            {slots?.closed ? (
              <Card tone="subtle">
                <Text style={{ color: tokens.mutedFg }}>{slots.reason ?? 'Studio is closed on this day.'}</Text>
              </Card>
            ) : (
              <View style={styles.slotGrid}>
                {(slots?.slots ?? []).map((t) => {
                  const active = draft.time === t;
                  return (
                    <PressableScale
                      key={t}
                      onPress={() => setDraft({ time: t })}
                      style={[
                        styles.slotPill,
                        {
                          width: layout.isCompact ? '48%' : '31.5%',
                          backgroundColor: active ? tokens.primary : tokens.card,
                          borderColor: active ? tokens.primary : tokens.border,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 12, fontWeight: '800', color: active ? tokens.primaryFg : tokens.fg }}>
                        {fmtTime(t)}
                      </Text>
                    </PressableScale>
                  );
                })}
              </View>
            )}

            <TextField
              label="Notes or inspiration (optional)"
              value={draft.notes ?? ''}
              onChangeText={(v) => setDraft({ notes: v })}
              multiline
              placeholder="Share nail length, hair goals, or arrival notes…"
              containerStyle={{ marginTop: 20 }}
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
            <Card tone="elevated" style={{ borderRadius: 22 }}>
              <View style={styles.receiptHead}>
                <View style={[styles.receiptIcon, { backgroundColor: tokens.tintA }]}>
                  <Calendar size={18} color={tokens.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.secTitle, { color: tokens.fg, marginBottom: 2 }]}>{detail.businessName}</Text>
                  <Text style={{ fontSize: 12, color: tokens.mutedFg, fontWeight: '600' }}>
                    {fmtDate(selectedDate)} · {fmtTime(draft.time ?? '')} · {draft.mode === 'HOME' ? 'Home visit' : 'At salon'}
                  </Text>
                </View>
              </View>

              <View style={[styles.perforatedRule, { borderBottomColor: tokens.border }]} />

              {selectedServices.map((sv) => (
                <View key={sv.id} style={styles.sumRow}>
                  <Text style={{ color: tokens.fg, fontSize: 14, fontWeight: '600', flex: 1, minWidth: 0, paddingRight: 8 }} numberOfLines={1}>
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
                      <Text style={{ color: '#16A34A', fontSize: 13, fontWeight: '700' }}>Promo ({draft.coupon.code})</Text>
                      <Text style={{ color: '#16A34A', fontWeight: '800' }}>−{money(draft.coupon.discount)}</Text>
                    </View>
                  )}
                  <View style={[styles.sumTotal, { borderTopColor: tokens.border }]}>
                    <Text style={{ color: tokens.fg, fontSize: 16, fontWeight: '800' }}>Total Quote</Text>
                    <Money amount={Math.max(0, payQuote.total - (draft.coupon?.discount ?? 0))} style={{ fontSize: 20 }} />
                  </View>
                  <View style={[styles.policyPill, { backgroundColor: tokens.tintA }]}>
                    <Text style={{ fontSize: 12, color: tokens.primary, fontWeight: '700' }}>
                      {payQuote.policyLabel} · {payQuote.policyTiming}
                    </Text>
                  </View>
                </>
              )}
            </Card>

            <Card tone="subtle" style={{ marginTop: 14, borderRadius: 18 }}>
              <Text style={[styles.secTitle, { color: tokens.fg, fontSize: 14 }]}>Promo Code</Text>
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
  secTitle: { fontSize: 16, fontWeight: '800', marginBottom: 10, letterSpacing: -0.2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  svcName: { fontSize: 15, fontWeight: '800' },
  svcDurationRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  priceCheck: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkBadge: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  modeRow: { flexDirection: 'row', gap: 10 },
  modeBtn: { flex: 1, minWidth: 130, alignItems: 'flex-start', gap: 4, padding: 14, borderRadius: 18, borderWidth: 1.5 },
  modeIconWell: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  modeTxt: { fontSize: 14, fontWeight: '800' },
  dateCard: { width: 62, paddingVertical: 11, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center', gap: 2 },
  dateWeek: { fontSize: 10, fontWeight: '700', letterSpacing: 0.6 },
  dateDay: { fontSize: 19, fontWeight: '800' },
  dateMonth: { fontSize: 10, fontWeight: '700' },
  slotHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  durPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slotPill: { paddingVertical: 11, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  refImg: { width: 72, height: 72, borderRadius: 12 },
  receiptHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  receiptIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  perforatedRule: { borderBottomWidth: 1, borderStyle: 'dashed', marginVertical: 14 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  sumTotal: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, marginTop: 10, paddingTop: 12 },
  policyPill: { marginTop: 12, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10 },
  couponRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
});
