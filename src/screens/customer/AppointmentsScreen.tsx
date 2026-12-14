import * as React from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useScrollToTop } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Clock, MapPin } from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { Avatar, BottomSheet, Card, Chip, EmptyState, FocusStatusBar, Money, OutlineButton, PrimaryButton, ResponsiveContainer, StatusPill, TextField } from '../../components/ui';
import { PaymentModal } from '../../components/shared/PaymentModal';
import { CUSTOMER_TABS } from '../../config/constants';
import { useCustomerStore, useUiStore } from '../../store';
import { useResponsiveLayout } from '../../hooks';
import { fmtDate, fmtTime } from '../../services/format';
import type { CustomerStackParamList } from '../../types/navigation';
import type { Booking } from '../../types/veloria';

type Nav = NativeStackNavigationProp<CustomerStackParamList>;

const TABS = ['ALL', ...CUSTOMER_TABS];

export function AppointmentsScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const scrollRef = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scrollRef);

  const bookings = useCustomerStore((s) => s.bookings);
  const tab = useCustomerStore((s) => s.bookingsTab);
  const setTab = useCustomerStore((s) => s.setBookingsTab);
  const loadBookings = useCustomerStore((s) => s.loadBookings);
  const payBooking = useCustomerStore((s) => s.payBooking);
  const cancelBooking = useCustomerStore((s) => s.cancelBooking);
  const acceptProposed = useCustomerStore((s) => s.acceptProposed);
  const submitReview = useCustomerStore((s) => s.submitReview);

  const [refreshing, setRefreshing] = React.useState(false);
  const [payTarget, setPayTarget] = React.useState<Booking | null>(null);
  const [cancelTarget, setCancelTarget] = React.useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = React.useState('Schedule changed');
  const [reviewTarget, setReviewTarget] = React.useState<Booking | null>(null);
  const [rating, setRating] = React.useState(5);
  const [comment, setComment] = React.useState('');

  React.useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadBookings();
    setRefreshing(false);
  };

  const filtered = React.useMemo(() => {
    if (tab === 'ALL') return bookings;
    if (tab === 'AWAITING_PAYMENT') return bookings.filter((b) => b.status === 'APPROVED_AWAITING_PAYMENT');
    return bookings.filter((b) => b.status === tab);
  }, [bookings, tab]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    try {
      await cancelBooking(cancelTarget.id, cancelReason.trim() || 'Cancelled by customer');
      setCancelTarget(null);
      useUiStore.getState().toast('Booking cancelled', 'info');
    } catch (e) {
      useUiStore.getState().toast(e instanceof Error ? e.message : 'Cancel failed', 'error');
    }
  };

  const handleReview = async () => {
    if (!reviewTarget) return;
    try {
      await submitReview(reviewTarget.id, rating, comment.trim() || 'Great experience!');
      setReviewTarget(null);
      setComment('');
      useUiStore.getState().toast('Review published', 'success');
    } catch (e) {
      useUiStore.getState().toast(e instanceof Error ? e.message : 'Review failed', 'error');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <FocusStatusBar style="auto" />
      <View
        style={[
          styles.header,
          {
            borderBottomColor: tokens.border,
            paddingTop: layout.headerTopPadding,
            paddingHorizontal: layout.horizontalPadding,
          },
        ]}
      >
        <ResponsiveContainer>
          <Text style={[styles.title, { color: tokens.fg }]}>Appointments</Text>
          <View style={styles.shortcutRow}>
            <Chip label="Groups" icon="Users" onPress={() => navigation.navigate('GroupsList')} />
            <Chip label="Consultations" icon="MessageSquare" onPress={() => navigation.navigate('ConsultationsList')} />
            <Chip label="Walk-In Queue" icon="Ticket" onPress={() => navigation.navigate('QueueStatus')} />
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginTop: 10, marginHorizontal: -layout.horizontalPadding }}
            contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 7 }}
          >
            {TABS.map((k) => (
              <Chip
                key={k}
                label={k.replaceAll('_', ' ')}
                active={tab === k}
                onPress={() => setTab(k)}
              />
            ))}
          </ScrollView>
        </ResponsiveContainer>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.scroll,
          {
            paddingHorizontal: layout.horizontalPadding,
            paddingBottom: layout.bottomSafePadding + 20,
            maxWidth: layout.contentMaxWidth,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={tokens.primary} />}
      >
        {filtered.length === 0 ? (
          <EmptyState
            icon="Calendar"
            title="No bookings in this view"
            body="Browse nearby studios and book your next appointment."
          />
        ) : (
          filtered.map((b) => {
            const total = b.quotedTotal ?? b.subtotal;
            const depositDue = Math.max(0, b.depositAmount - b.paidTotal);
            const balanceDue = Math.max(0, total - b.paidTotal);
            const canPay = b.status === 'APPROVED_AWAITING_PAYMENT' ? depositDue > 0 : b.status === 'CONFIRMED' && balanceDue > 0;
            const canCancel = ['PENDING_APPROVAL', 'APPROVED_AWAITING_PAYMENT', 'CONFIRMED'].includes(b.status);
            const parsedDate = new Date(`${b.date}T00:00:00`);
            const validDate = !Number.isNaN(parsedDate.getTime());
            const dayNum = validDate ? String(parsedDate.getDate()) : b.date.slice(-2);
            const monStr = validDate ? parsedDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase() : 'DATE';

            return (
              <Card key={b.id} tone="elevated" style={{ marginBottom: 14, borderRadius: 20 }}>
                <View style={styles.cardTopRow}>
                  <View style={[styles.dateBadge, { backgroundColor: tokens.tintA, borderColor: tokens.border }]}>
                    <Text style={[styles.dateBadgeMon, { color: tokens.primary }]}>{monStr}</Text>
                    <Text style={[styles.dateBadgeDay, { color: tokens.fg }]}>{dayNum}</Text>
                  </View>

                  <View style={{ flex: 1, minWidth: 0 }}>
                    <View style={styles.rowBetween}>
                      <Text style={[styles.refTxt, { color: tokens.mutedFg }]}>{b.ref}</Text>
                      <StatusPill status={b.status} />
                    </View>
                    <Text style={[styles.artistName, { color: tokens.fg }]} numberOfLines={1}>
                      {b.artist?.businessName ?? 'Studio'}
                    </Text>
                    <View style={styles.metaLine}>
                      <Clock size={11} color={tokens.mutedFg} />
                      <Text style={[styles.meta, { color: tokens.mutedFg }]} numberOfLines={1}>
                        {fmtDate(b.date)} · {fmtTime(b.time)}
                      </Text>
                      <MapPin size={11} color={tokens.mutedFg} />
                      <Text style={[styles.meta, { color: tokens.mutedFg }]} numberOfLines={1}>
                        {b.mode === 'HOME' ? 'Home' : 'Salon'}
                      </Text>
                    </View>
                  </View>
                </View>

                <Text style={[styles.svcList, { color: tokens.fg }]} numberOfLines={2}>
                  {b.services.map((s) => s.name).join(' · ')}
                </Text>

                <View style={[styles.amountRow, { borderTopColor: tokens.border }]}>
                  <View style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
                    <Text style={{ fontSize: 11, color: tokens.mutedFg, fontWeight: '600' }}>TOTAL · PAID</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 2 }}>
                      <Money amount={total} style={{ fontSize: 15 }} />
                      <Text style={{ fontSize: 12, color: tokens.mutedFg }}>·</Text>
                      <Text style={{ fontSize: 12, color: tokens.mutedFg }}>
                        Paid <Money amount={b.paidTotal} style={{ fontSize: 12, color: tokens.fg }} />
                      </Text>
                    </View>
                  </View>
                  {b.artistId ? (
                    <OutlineButton
                      title="Studio"
                      onPress={() => navigation.navigate('ArtistDetail', { id: b.artistId })}
                      style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: 10 }}
                    />
                  ) : null}
                </View>

                {b.proposedDate && b.proposedTime && b.status === 'PENDING_APPROVAL' && (
                  <View style={[styles.propBox, { backgroundColor: tokens.tintA, borderColor: tokens.border }]}>
                    <Text style={{ fontSize: 12, color: tokens.primary, fontWeight: '700', flex: 1 }}>
                      Artist proposed {fmtDate(b.proposedDate)} at {fmtTime(b.proposedTime)}
                    </Text>
                    <PrimaryButton title="Accept" onPress={() => void acceptProposed(b.id)} style={{ paddingHorizontal: 12 }} />
                  </View>
                )}

                {(canPay || b.status === 'COMPLETED' || canCancel) && (
                  <View style={styles.cardActions}>
                    {canPay && (
                      <PrimaryButton
                        title={b.status === 'APPROVED_AWAITING_PAYMENT' ? 'Pay Deposit' : 'Pay Balance'}
                        onPress={() => setPayTarget(b)}
                        style={{ flex: 1 }}
                      />
                    )}
                    {b.status === 'COMPLETED' && (
                      <OutlineButton title="Leave Review" tone="primary" onPress={() => setReviewTarget(b)} style={{ flex: 1 }} />
                    )}
                    {canCancel && (
                      <OutlineButton title="Cancel" tone="danger" onPress={() => setCancelTarget(b)} style={{ flex: 1 }} />
                    )}
                  </View>
                )}
              </Card>
            );
          })
        )}
      </ScrollView>

      {payTarget && (
        <PaymentModal
          visible={!!payTarget}
          onClose={() => setPayTarget(null)}
          title={payTarget.status === 'APPROVED_AWAITING_PAYMENT' ? 'Pay Booking Deposit' : 'Settle Balance'}
          subtitle={`${payTarget.ref} · ${payTarget.artist?.businessName ?? ''}`}
          amountDue={
            payTarget.status === 'APPROVED_AWAITING_PAYMENT'
              ? Math.max(0, payTarget.depositAmount - payTarget.paidTotal)
              : Math.max(0, (payTarget.quotedTotal ?? payTarget.subtotal) - payTarget.paidTotal)
          }
          onConfirm={(method, walletAmt) => payBooking(payTarget.id, method, walletAmt)}
        />
      )}

      <BottomSheet visible={!!cancelTarget} onClose={() => setCancelTarget(null)} title="Cancel Booking">
        <TextField label="Reason" value={cancelReason} onChangeText={setCancelReason} multiline />
        <PrimaryButton title="Confirm Cancellation" onPress={handleCancel} />
      </BottomSheet>

      <BottomSheet visible={!!reviewTarget} onClose={() => setReviewTarget(null)} title="Rate Your Visit">
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Chip key={n} label={`${n} ★`} active={rating === n} onPress={() => setRating(n)} />
          ))}
        </View>
        <TextField label="Comment" value={comment} onChangeText={setComment} multiline placeholder="How was the service?" />
        <PrimaryButton title="Submit Review" onPress={handleReview} />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingBottom: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -0.4 },
  shortcutRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  scroll: { paddingVertical: 16 },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dateBadge: {
    width: 52,
    height: 58,
    borderRadius: 15,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  dateBadgeMon: { fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  dateBadgeDay: { fontSize: 20, fontWeight: '800', letterSpacing: -0.4 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  refTxt: { fontSize: 10, fontWeight: '800', letterSpacing: 0.6, flexShrink: 1 },
  artistName: { fontSize: 16, fontWeight: '800', marginTop: 3 },
  metaLine: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  meta: { fontSize: 11, fontWeight: '600' },
  svcList: { fontSize: 13, fontWeight: '600', marginTop: 10, lineHeight: 18 },
  amountRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, marginTop: 12, paddingTop: 10 },
  propBox: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, marginTop: 10 },
  cardActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  starsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
});
