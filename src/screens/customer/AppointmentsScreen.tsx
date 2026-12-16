import * as React from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useScrollToTop } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Calendar, Clock, MapPin } from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { SERIF_FONT } from '../../config/theme';
import { Avatar, BookingListSkeleton, BottomSheet, Card, Chip, EmptyState, FadeInView, FocusStatusBar, Money, OutlineButton, PrimaryButton, ResponsiveContainer, StatusPill, TextField } from '../../components/ui';
import { PaymentModal } from '../../components/shared/PaymentModal';
import { CUSTOMER_TABS } from '../../config/constants';
import { useCustomerStore, useUiStore } from '../../store';
import { useResponsiveLayout } from '../../hooks';
import { fmtDate, fmtTime } from '../../services/format';
import type { CustomerStackParamList } from '../../types/navigation';
import type { Booking } from '../../types/veloria';

type Nav = NativeStackNavigationProp<CustomerStackParamList>;

const TABS = ['ALL', ...CUSTOMER_TABS];

const AppointmentTicketCard = React.memo(function AppointmentTicketCard({
  b,
  idx,
  tokens,
  onStudio,
  onAcceptProposed,
  onPay,
  onReview,
  onCancel,
}: {
  b: Booking;
  idx: number;
  tokens: ReturnType<typeof useTheme>['tokens'];
  onStudio: (artistId: string) => void;
  onAcceptProposed: (bookingId: string) => void;
  onPay: (b: Booking) => void;
  onReview: (b: Booking) => void;
  onCancel: (b: Booking) => void;
}) {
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
    <FadeInView delay={Math.min(idx * 45, 220)}>
      <Card tone="elevated" style={{ marginBottom: 14, borderRadius: 22, padding: 15 }}>
        <View style={styles.cardTopRow}>
          <View style={[styles.dateBadge, { backgroundColor: tokens.tintB, borderColor: tokens.border }]}>
            <View style={[styles.dateBadgeTop, { backgroundColor: tokens.accent }]}>
              <Text style={styles.dateBadgeMon}>{monStr}</Text>
            </View>
            <View style={styles.dateBadgeBottom}>
              <Text style={[styles.dateBadgeDay, { color: tokens.fg }]}>{dayNum}</Text>
            </View>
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
              <Clock size={11} color={tokens.accent} />
              <Text style={[styles.meta, { color: tokens.mutedFg }]} numberOfLines={1}>
                {fmtDate(b.date)} · {fmtTime(b.time)}
              </Text>
              <MapPin size={11} color={tokens.primary} />
              <Text style={[styles.meta, { color: tokens.mutedFg }]} numberOfLines={1}>
                {b.mode === 'HOME' ? 'Home' : 'Salon'}
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.svcStrip, { backgroundColor: tokens.tintA }]}>
          <Text style={[styles.svcList, { color: tokens.primary }]} numberOfLines={2}>
            {b.services.map((s) => s.name).join(' · ') || 'Beauty Ritual Session'}
          </Text>
        </View>

        <View style={[styles.amountRow, { borderTopColor: tokens.border }]}>
          <View style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
            <Text style={{ fontSize: 10.5, color: tokens.mutedFg, fontWeight: '700', letterSpacing: 0.4 }}>TOTAL · PAID</Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 2 }}>
              <Money amount={total} style={{ fontSize: 15.5, color: tokens.fg, fontWeight: '800' }} />
              <Text style={{ fontSize: 12, color: tokens.mutedFg }}>·</Text>
              <Text style={{ fontSize: 12, color: tokens.mutedFg }}>
                Paid <Money amount={b.paidTotal} style={{ fontSize: 12, color: tokens.fg }} />
              </Text>
            </View>
          </View>
          {b.artistId ? (
            <OutlineButton
              title="Studio"
              onPress={() => onStudio(b.artistId)}
              style={{ paddingVertical: 7, paddingHorizontal: 14, borderRadius: 999 }}
            />
          ) : null}
        </View>

        {b.proposedDate && b.proposedTime && b.status === 'PENDING_APPROVAL' ? (
          <View style={[styles.propBox, { backgroundColor: tokens.tintA, borderColor: tokens.border }]}>
            <Text style={{ fontSize: 12, color: tokens.primary, fontWeight: '700', flex: 1 }}>
              Artist proposed {fmtDate(b.proposedDate)} at {fmtTime(b.proposedTime)}
            </Text>
            <PrimaryButton title="Accept" onPress={() => onAcceptProposed(b.id)} style={{ paddingHorizontal: 12 }} />
          </View>
        ) : null}

        {canPay || b.status === 'COMPLETED' || canCancel ? (
          <View style={styles.cardActions}>
            {canPay ? (
              <PrimaryButton
                title={b.status === 'APPROVED_AWAITING_PAYMENT' ? 'Pay Deposit' : 'Pay Balance'}
                onPress={() => onPay(b)}
                style={{ flex: 1 }}
              />
            ) : null}
            {b.status === 'COMPLETED' ? (
              <OutlineButton title="Leave Review" tone="primary" onPress={() => onReview(b)} style={{ flex: 1 }} />
            ) : null}
            {canCancel ? (
              <OutlineButton title="Cancel" tone="danger" onPress={() => onCancel(b)} style={{ flex: 1 }} />
            ) : null}
          </View>
        ) : null}
      </Card>
    </FadeInView>
  );
});

export function AppointmentsScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const listRef = React.useRef<FlatList<Booking>>(null);
  useScrollToTop(listRef);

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

  const counts = React.useMemo(() => {
    const upcoming = bookings.filter((b) => ['PENDING_APPROVAL', 'CONFIRMED', 'IN_PROGRESS'].includes(b.status)).length;
    const payDue = bookings.filter((b) => b.status === 'APPROVED_AWAITING_PAYMENT').length;
    const done = bookings.filter((b) => b.status === 'COMPLETED').length;
    return { upcoming, payDue, done };
  }, [bookings]);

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
          <View style={styles.headerTitleRow}>
            <Text style={[styles.title, { color: tokens.fg }]}>My Bookings</Text>
            <View style={[styles.calPillIcon, { backgroundColor: tokens.tintA }]}>
              <Calendar size={17} color={tokens.primary} />
            </View>
          </View>
          <View style={styles.kpiRow}>
            <View style={[styles.kpiTile, { backgroundColor: tokens.tintA }]}>
              <Text style={[styles.summaryNum, { color: tokens.primary }]}>{counts.upcoming}</Text>
              <Text style={[styles.summaryLbl, { color: tokens.fg }]} numberOfLines={1}>Upcoming</Text>
            </View>
            <View style={[styles.kpiTile, { backgroundColor: tokens.tintB }]}>
              <Text style={[styles.summaryNum, { color: tokens.accent }]}>{counts.payDue}</Text>
              <Text style={[styles.summaryLbl, { color: tokens.fg }]} numberOfLines={1}>Action Due</Text>
            </View>
            <View style={[styles.kpiTile, { backgroundColor: tokens.tintC }]}>
              <Text style={[styles.summaryNum, { color: tokens.goldInk }]}>{counts.done}</Text>
              <Text style={[styles.summaryLbl, { color: tokens.fg }]} numberOfLines={1}>Completed</Text>
            </View>
          </View>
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

      <FlatList
        ref={listRef}
        data={filtered}
        keyExtractor={(b) => b.id}
        renderItem={({ item, index }) => (
          <AppointmentTicketCard
            b={item}
            idx={index}
            tokens={tokens}
            onStudio={(id) => navigation.navigate('ArtistDetail', { id })}
            onAcceptProposed={(id) => void acceptProposed(id)}
            onPay={setPayTarget}
            onReview={setReviewTarget}
            onCancel={setCancelTarget}
          />
        )}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={7}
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
        ListEmptyComponent={
          refreshing ? (
            <BookingListSkeleton count={3} />
          ) : (
            <EmptyState
              icon="Calendar"
              title="No bookings in this view"
              body="Browse nearby studios and book your next appointment."
            />
          )
        }
      />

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
            <Chip key={n} label={`${n}`} icon="Star" active={rating === n} onPress={() => setRating(n)} />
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
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  calPillIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: SERIF_FONT, fontSize: 27, fontWeight: '700', letterSpacing: -0.4 },
  kpiRow: { flexDirection: 'row', gap: 9 },
  kpiTile: { flex: 1, borderRadius: 16, paddingVertical: 10, paddingHorizontal: 8, alignItems: 'center', gap: 2 },
  summaryNum: { fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'], includeFontPadding: false },
  summaryLbl: { fontSize: 11, fontWeight: '700', includeFontPadding: false },
  shortcutRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 11 },
  scroll: { paddingVertical: 16 },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dateBadge: {
    width: 52,
    height: 60,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  dateBadgeTop: { paddingVertical: 3, alignItems: 'center', justifyContent: 'center' },
  dateBadgeBottom: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  dateBadgeMon: { color: '#FFFFFF', fontSize: 9.5, fontWeight: '800', letterSpacing: 0.7, includeFontPadding: false },
  dateBadgeDay: { fontSize: 19, fontWeight: '800', letterSpacing: -0.4, includeFontPadding: false },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  refTxt: { fontSize: 10, fontWeight: '800', letterSpacing: 0.6, flexShrink: 1 },
  artistName: { fontSize: 16, fontWeight: '800', marginTop: 3 },
  metaLine: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  meta: { fontSize: 11.5, fontWeight: '600' },
  svcStrip: { borderRadius: 12, paddingHorizontal: 11, paddingVertical: 8, marginTop: 12 },
  svcList: { fontSize: 13, fontWeight: '700', lineHeight: 18 },
  amountRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, marginTop: 12, paddingTop: 10 },
  propBox: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, marginTop: 10 },
  cardActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  starsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
});
