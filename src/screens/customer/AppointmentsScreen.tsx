import * as React from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useScrollToTop } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import {
  BadgeCheck,
  Calendar,
  ChevronRight,
  Clock,
  MapPin,
  MessageSquare,
  Star,
  Ticket,
  Users,
} from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { SERIF_FONT, TYPE } from '../../config/theme';
import {
  BookingListSkeleton,
  BottomSheet,
  Card,
  Chip,
  EmptyState,
  FadeInView,
  FocusStatusBar,
  Money,
  OutlineButton,
  PrimaryButton,
  StatusPill,
  TextField,
} from '../../components/ui';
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
  isDark,
  onStudio,
  onAcceptProposed,
  onPay,
  onReview,
  onCancel,
}: {
  b: Booking;
  idx: number;
  tokens: ReturnType<typeof useTheme>['tokens'];
  isDark: boolean;
  onStudio: (artistId: string) => void;
  onAcceptProposed: (bookingId: string) => void;
  onPay: (b: Booking) => void;
  onReview: (b: Booking) => void;
  onCancel: (b: Booking) => void;
}) {
  const total = b.quotedTotal ?? b.subtotal;
  const depositDue = Math.max(0, b.depositAmount - b.paidTotal);
  const balanceDue = Math.max(0, total - b.paidTotal);
  const canPay =
    b.status === 'APPROVED_AWAITING_PAYMENT'
      ? depositDue > 0
      : b.status === 'CONFIRMED' && balanceDue > 0;
  const canCancel = ['PENDING_APPROVAL', 'APPROVED_AWAITING_PAYMENT', 'CONFIRMED'].includes(b.status);
  const parsedDate = new Date(`${b.date}T00:00:00`);
  const validDate = !Number.isNaN(parsedDate.getTime());
  const dayNum = validDate ? String(parsedDate.getDate()) : b.date.slice(-2);
  const monStr = validDate
    ? parsedDate.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()
    : 'DATE';

  return (
    <FadeInView delay={Math.min(idx * 45, 220)}>
      <Card
        tone="elevated"
        style={{
          marginBottom: 14,
          borderRadius: 24,
          borderWidth: 1,
          padding: 16,
          backgroundColor: tokens.card,
          borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.05)',
          shadowColor: '#0F0F14',
          shadowOpacity: 0.05,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 },
          elevation: 2,
        }}
      >
        <View style={styles.cardTopRow}>
          <LinearGradient
            colors={[tokens.cta1, tokens.cta3]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.dateBadge}
          >
            <Text style={styles.dateBadgeMon}>{monStr}</Text>
            <Text style={[styles.dateBadgeDay, TYPE.tabular]}>{dayNum}</Text>
          </LinearGradient>

          <View style={{ flex: 1, minWidth: 0 }}>
            <View style={styles.rowBetween}>
              <Text style={[styles.refTxt, { color: tokens.mutedFg }]} numberOfLines={1}>
                #{b.ref}
              </Text>
              <StatusPill status={b.status} />
            </View>
            <View style={styles.artistTitleRow}>
              <Text style={[styles.artistName, { color: tokens.fg }]} numberOfLines={1}>
                {b.artist?.businessName ?? 'Studio'}
              </Text>
              <BadgeCheck size={14} color="#E6B454" />
            </View>
            <View style={styles.metaLine}>
              <Clock size={11} color={tokens.accent} />
              <Text style={[styles.meta, { color: tokens.mutedFg }]} numberOfLines={1}>
                {fmtDate(b.date)} · {fmtTime(b.time)}
              </Text>
              <View style={[styles.modeChip, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' }]}>
                <MapPin size={9} color={tokens.primary} />
                <Text style={[styles.modeChipTxt, { color: tokens.primary }]}>
                  {b.mode === 'HOME' ? 'Home' : 'Studio'}
                </Text>
              </View>
            </View>
          </View>
        </View>

        <View
          style={[
            styles.svcStrip,
            { backgroundColor: isDark ? tokens.tintA : '#F8F4FF' },
          ]}
        >
          <Text style={[styles.svcList, { color: tokens.fg }]} numberOfLines={2}>
            {b.services.map((s) => s.name).join(' · ') || 'Beauty Ritual Session'}
          </Text>
        </View>

        <View style={[styles.dashedDivider, { borderBottomColor: tokens.border }]} />

        <View style={styles.amountRow}>
          <View style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
            <Text style={[styles.amountEyebrow, { color: tokens.mutedFg }]}>
              TOTAL · PAID
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 2 }}>
              <Money amount={total} style={{ fontSize: 16, color: tokens.primary, fontWeight: '800' }} />
              <Text style={{ fontSize: 12, color: tokens.mutedFg }}>·</Text>
              <Text style={{ fontSize: 12, color: tokens.mutedFg }}>
                Paid <Money amount={b.paidTotal} style={{ fontSize: 12, color: tokens.fg, fontWeight: '700' }} />
              </Text>
            </View>
          </View>
          {b.artistId ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => onStudio(b.artistId)}
              style={[
                styles.studioLinkPill,
                { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' },
              ]}
            >
              <Text style={[styles.studioLinkTxt, { color: tokens.primary }]}>Studio</Text>
              <ChevronRight size={13} color={tokens.primary} />
            </Pressable>
          ) : null}
        </View>

        {b.proposedDate && b.proposedTime && b.status === 'PENDING_APPROVAL' ? (
          <View
            style={[
              styles.propBox,
              {
                backgroundColor: isDark ? tokens.tintA : '#FFF7E6',
                borderColor: isDark ? tokens.border : 'rgba(230,180,84,0.4)',
              },
            ]}
          >
            <Text style={{ fontSize: 12.5, color: isDark ? '#FDE68A' : '#946810', fontWeight: '700', flex: 1 }}>
              Artist proposed {fmtDate(b.proposedDate)} at {fmtTime(b.proposedTime)}
            </Text>
            <PrimaryButton
              title="Accept"
              onPress={() => onAcceptProposed(b.id)}
              style={{ paddingHorizontal: 14, minHeight: 36 }}
            />
          </View>
        ) : null}

        {canPay || b.status === 'COMPLETED' || canCancel ? (
          <View style={styles.cardActions}>
            {canPay ? (
              <PrimaryButton
                title={b.status === 'APPROVED_AWAITING_PAYMENT' ? 'Pay Deposit' : 'Pay Balance'}
                icon="Lock"
                onPress={() => onPay(b)}
                style={{ flex: 1 }}
              />
            ) : null}
            {b.status === 'COMPLETED' ? (
              <OutlineButton
                title="Leave Review"
                tone="primary"
                onPress={() => onReview(b)}
                style={{ flex: 1 }}
              />
            ) : null}
            {canCancel ? (
              <OutlineButton
                title="Cancel"
                tone="danger"
                onPress={() => onCancel(b)}
                style={{ flex: 1 }}
              />
            ) : null}
          </View>
        ) : null}
      </Card>
    </FadeInView>
  );
});

export function AppointmentsScreen() {
  const { tokens, isDark } = useTheme();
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
    if (tab === 'AWAITING_PAYMENT') {
      return bookings.filter((b) => b.status === 'APPROVED_AWAITING_PAYMENT');
    }
    return bookings.filter((b) => b.status === tab);
  }, [bookings, tab]);

  const counts = React.useMemo(() => {
    const upcoming = bookings.filter((b) =>
      ['PENDING_APPROVAL', 'CONFIRMED', 'IN_PROGRESS'].includes(b.status),
    ).length;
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

  const shortcuts = [
    { key: 'groups', label: 'Groups', Icon: Users, bg: isDark ? tokens.tintA : '#EEE5FF', color: tokens.primary, onPress: () => navigation.navigate('GroupsList') },
    { key: 'consults', label: 'Consults', Icon: MessageSquare, bg: tokens.tintB, color: tokens.accent, onPress: () => navigation.navigate('ConsultationsList') },
    { key: 'queue', label: 'Live Queue', Icon: Ticket, bg: isDark ? 'rgba(230,180,84,0.18)' : '#FFF7E6', color: tokens.goldInk, onPress: () => navigation.navigate('QueueStatus') },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />

      <FlatList
        ref={listRef}
        style={{ flex: 1 }}
        data={filtered}
        keyExtractor={(b) => b.id}
        renderItem={({ item, index }) => (
          <AppointmentTicketCard
            b={item}
            idx={index}
            tokens={tokens}
            isDark={isDark}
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
        contentContainerStyle={{
          paddingTop: layout.headerTopPadding,
          paddingHorizontal: layout.horizontalPadding,
          paddingBottom: layout.bottomSafePadding + 28,
          maxWidth: layout.contentMaxWidth,
          width: '100%',
          alignSelf: 'center',
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={tokens.primary} />
        }
        ListHeaderComponent={
          <View style={styles.listHeader}>
            {/* Airy Title Header */}
            <View style={styles.headerTitleRow}>
              <View>
                <Text style={[styles.eyebrow, { color: tokens.accent }]}>YOUR SCHEDULE</Text>
                <Text style={[styles.title, { color: tokens.fg }]}>My Bookings</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Book new appointment"
                onPress={() => navigation.navigate('CustomerTabs', { screen: 'DiscoverTab' })}
                style={[styles.calBtn, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' }]}
              >
                <Calendar size={18} color={tokens.primary} />
              </Pressable>
            </View>

            {/* 3-Column Elevated KPI Strip */}
            <View style={styles.kpiRow}>
              <View
                style={[
                  styles.kpiTile,
                  {
                    backgroundColor: tokens.card,
                    borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.05)',
                  },
                ]}
              >
                <Text style={[styles.kpiNum, TYPE.tabular, { color: tokens.primary }]}>
                  {counts.upcoming}
                </Text>
                <Text style={[styles.kpiLbl, { color: tokens.mutedFg }]} numberOfLines={1}>
                  Upcoming
                </Text>
              </View>
              <View
                style={[
                  styles.kpiTile,
                  {
                    backgroundColor: tokens.card,
                    borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.05)',
                  },
                ]}
              >
                <Text style={[styles.kpiNum, TYPE.tabular, { color: tokens.accent }]}>
                  {counts.payDue}
                </Text>
                <Text style={[styles.kpiLbl, { color: tokens.mutedFg }]} numberOfLines={1}>
                  Action Due
                </Text>
              </View>
              <View
                style={[
                  styles.kpiTile,
                  {
                    backgroundColor: tokens.card,
                    borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.05)',
                  },
                ]}
              >
                <Text style={[styles.kpiNum, TYPE.tabular, { color: tokens.goldInk }]}>
                  {counts.done}
                </Text>
                <Text style={[styles.kpiLbl, { color: tokens.mutedFg }]} numberOfLines={1}>
                  Completed
                </Text>
              </View>
            </View>

            {/* Quick Shortcut Tiles */}
            <View style={styles.shortcutGrid}>
              {shortcuts.map((s) => {
                const IconComp = s.Icon;
                return (
                  <Pressable
                    key={s.key}
                    accessibilityRole="button"
                    onPress={s.onPress}
                    style={[
                      styles.shortcutTile,
                      {
                        backgroundColor: tokens.card,
                        borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.05)',
                      },
                    ]}
                  >
                    <View style={[styles.shortcutIconWell, { backgroundColor: s.bg }]}>
                      <IconComp size={15} color={s.color} />
                    </View>
                    <Text style={[styles.shortcutLbl, { color: tokens.fg }]} numberOfLines={1}>
                      {s.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {/* Status Filter Chips */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ flexGrow: 0, marginTop: 14, marginBottom: 16 }}
              contentContainerStyle={{ gap: 8, paddingRight: 8 }}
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
          </View>
        }
        ListEmptyComponent={
          refreshing ? (
            <BookingListSkeleton count={3} />
          ) : (
            <EmptyState
              icon="Calendar"
              title="No bookings in this view"
              body="Browse nearby verified studios and book your next appointment."
              actionLabel="Discover Studios"
              onAction={() => navigation.navigate('CustomerTabs', { screen: 'DiscoverTab' })}
            />
          )
        }
      />

      {payTarget ? (
        <PaymentModal
          visible={!!payTarget}
          onClose={() => setPayTarget(null)}
          title={
            payTarget.status === 'APPROVED_AWAITING_PAYMENT'
              ? 'Pay Booking Deposit'
              : 'Settle Balance'
          }
          subtitle={`${payTarget.ref} · ${payTarget.artist?.businessName ?? ''}`}
          amountDue={
            payTarget.status === 'APPROVED_AWAITING_PAYMENT'
              ? Math.max(0, payTarget.depositAmount - payTarget.paidTotal)
              : Math.max(0, (payTarget.quotedTotal ?? payTarget.subtotal) - payTarget.paidTotal)
          }
          onConfirm={(method, walletAmt) => payBooking(payTarget.id, method, walletAmt)}
        />
      ) : null}

      <BottomSheet
        visible={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        title="Cancel Booking"
      >
        <TextField
          label="Reason"
          value={cancelReason}
          onChangeText={setCancelReason}
          multiline
        />
        <PrimaryButton title="Confirm Cancellation" onPress={handleCancel} />
      </BottomSheet>

      <BottomSheet
        visible={!!reviewTarget}
        onClose={() => setReviewTarget(null)}
        title="Rate Your Visit"
      >
        <View style={styles.starsRow}>
          {[1, 2, 3, 4, 5].map((n) => (
            <Pressable
              key={n}
              accessibilityRole="button"
              onPress={() => setRating(n)}
              style={[
                styles.starPickPill,
                {
                  backgroundColor: rating === n ? tokens.primary : isDark ? tokens.tintA : '#EEE5FF',
                },
              ]}
            >
              <Star
                size={13}
                color={rating === n ? '#E6B454' : tokens.primary}
                fill={rating === n ? '#E6B454' : 'transparent'}
              />
              <Text style={{ fontSize: 13, fontWeight: '800', color: rating === n ? '#FFFFFF' : tokens.primary }}>
                {n}
              </Text>
            </Pressable>
          ))}
        </View>
        <TextField
          label="Comment"
          value={comment}
          onChangeText={setComment}
          multiline
          placeholder="How was the service?"
        />
        <PrimaryButton title="Submit Review" onPress={handleReview} />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  listHeader: { paddingBottom: 2 },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.4 },
  title: { fontFamily: SERIF_FONT, fontSize: 27, fontWeight: '700', letterSpacing: -0.4 },
  calBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  kpiTile: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    paddingVertical: 13,
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 2,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  kpiNum: { fontSize: 20, fontWeight: '800', includeFontPadding: false },
  kpiLbl: { fontSize: 11, fontWeight: '700', includeFontPadding: false },
  shortcutGrid: { flexDirection: 'row', gap: 9 },
  shortcutTile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    minHeight: 44,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 8,
  },
  shortcutIconWell: {
    width: 26,
    height: 26,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutLbl: { fontSize: 12, fontWeight: '700', includeFontPadding: false },
  cardTopRow: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  dateBadge: {
    width: 54,
    height: 62,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  dateBadgeMon: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    includeFontPadding: false,
  },
  dateBadgeDay: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
    includeFontPadding: false,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  refTxt: { fontSize: 10.5, fontWeight: '800', letterSpacing: 0.5, flexShrink: 1 },
  artistTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  artistName: { fontSize: 16, fontWeight: '800', flexShrink: 1 },
  metaLine: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' },
  meta: { fontSize: 11.5, fontWeight: '600' },
  modeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  modeChipTxt: { fontSize: 10, fontWeight: '800', includeFontPadding: false },
  svcStrip: { borderRadius: 14, paddingHorizontal: 12, paddingVertical: 9, marginTop: 13 },
  svcList: { fontSize: 13, fontWeight: '700', lineHeight: 18 },
  dashedDivider: { borderBottomWidth: 1, borderStyle: 'dashed', marginVertical: 12 },
  amountRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  amountEyebrow: { fontSize: 9.5, fontWeight: '800', letterSpacing: 0.8 },
  studioLinkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  studioLinkTxt: { fontSize: 12, fontWeight: '800', includeFontPadding: false },
  propBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 12,
  },
  cardActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  starsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  starPickPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
});
