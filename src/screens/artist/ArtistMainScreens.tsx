import * as React from 'react';
import { Image, KeyboardAvoidingView, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, useScrollToTop, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Bell, Calendar, ChevronLeft, ChevronRight, Clock, Plus, Scissors, Ticket, Wallet } from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { SERIF_FONT } from '../../config/theme';
import {
  Avatar,
  BookingListSkeleton,
  BottomSheet,
  Card,
  Chip,
  DashboardSkeleton,
  EmptyState,
  FadeInView,
  FocusStatusBar,
  GradCard,
  Money,
  OutlineButton,
  PressableScale,
  PrimaryButton,
  PulseDot,
  ResponsiveContainer,
  ScreenHeader,
  StatusPill,
  StepProgressBar,
  TextField,
} from '../../components/ui';
import { ARTIST_TABS, ONSITE_METHODS, QUEUE_STATUS_HEX } from '../../config/constants';
import { useArtistStore, useAuthStore, useUiStore } from '../../store';
import { KEYBOARD_BEHAVIOR, useResponsiveLayout } from '../../hooks';
import { fmtDate, fmtTime, money, todayStr } from '../../services/format';
import { useT } from '../../services/i18n';
import type { ArtistStackParamList, ArtistTabParamList } from '../../types/navigation';

type StackNav = NativeStackNavigationProp<ArtistStackParamList>;
type TabNav = BottomTabNavigationProp<ArtistTabParamList>;

export function DashboardScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const stackNav = useNavigation<StackNav>();
  const tabNav = useNavigation<TabNav>();
  const scrollRef = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scrollRef);
  const t = useT();

  const session = useAuthStore((s) => s.artistSession);
  const dashboard = useArtistStore((s) => s.dashboard);
  const loadDashboard = useArtistStore((s) => s.loadDashboard);
  const loadBookings = useArtistStore((s) => s.loadBookings);
  const loadNotifications = useArtistStore((s) => s.loadNotifications);
  const loadQueue = useArtistStore((s) => s.loadQueue);
  const bookingAction = useArtistStore((s) => s.bookingAction);
  const unread = useArtistStore((s) => s.unread);

  const [refreshing, setRefreshing] = React.useState(false);

  const loadAll = React.useCallback(async () => {
    await Promise.all([loadDashboard(), loadBookings(), loadNotifications(), loadQueue({ silent: true })]);
  }, [loadDashboard, loadBookings, loadNotifications, loadQueue]);

  React.useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAll();
    setRefreshing(false);
  };

  const stats = dashboard?.stats;

  return (
    <ScrollView
      ref={scrollRef}
      style={{ flex: 1, backgroundColor: tokens.bg }}
      contentContainerStyle={{
        paddingTop: layout.screenTopPadding,
        paddingHorizontal: layout.horizontalPadding,
        paddingBottom: layout.bottomSafePadding + 20,
      }}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={tokens.primary} />}
    >
      <FocusStatusBar style="auto" />
      <ResponsiveContainer>
        <View style={styles.dashHeader}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[styles.dashBrand, { color: tokens.primary }]}>VELORIA PRO</Text>
            <Text style={[styles.dashTitle, { color: tokens.fg }]} numberOfLines={1}>
              {dashboard?.artist.businessName ?? session?.businessName ?? 'Studio'}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Studio notifications"
            onPress={() => stackNav.navigate('Notifications', { tab: 'alerts' })}
            style={[styles.bellBtn, { backgroundColor: tokens.card, borderColor: tokens.border }]}
          >
            <Bell size={18} color={tokens.fg} />
            {unread > 0 && (
              <View style={[styles.badge, { backgroundColor: tokens.accent }]}>
                <Text style={styles.badgeTxt}>{unread > 9 ? '9+' : unread}</Text>
              </View>
            )}
          </Pressable>
        </View>

        {!dashboard ? (
          <DashboardSkeleton />
        ) : (
        <>
        <GradCard style={{ marginBottom: 16, borderRadius: 22, padding: 18 }}>
          <View style={styles.heroBannerRow}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <PulseDot color="#22C55E" size={7} />
                <Text style={{ color: '#FFE8F1', fontSize: 10.5, fontWeight: '800', letterSpacing: 1.1 }}>STUDIO AT YOUR FINGERTIPS</Text>
              </View>
              <Money amount={stats?.todayEarnings ?? 0} style={{ color: '#FFFFFF', fontSize: 30, marginTop: 2 }} />
              <Text style={{ color: 'rgba(255,255,255,0.84)', fontSize: 12, marginTop: 3 }}>
                Today Earnings · {session?.status ?? 'PENDING'}
              </Text>
            </View>
            <View style={styles.heroLogoOrb}>
              <Image source={require('../../../assets/logo-mark.png')} style={{ width: 46, height: 46 }} resizeMode="contain" />
            </View>
          </View>
        </GradCard>

        <View style={styles.kpiGrid}>
          {[
            { label: 'Appointments', val: String(stats?.todayCount ?? 0), sub: 'Today', Icon: Calendar, tint: tokens.tintA, color: tokens.primary },
            { label: 'Requests', val: String(stats?.newRequests ?? 0), sub: t('New requests'), Icon: Clock, tint: tokens.tintB, color: tokens.accent },
            { label: 'Month Revenue', val: money(stats?.monthRevenue ?? 0), sub: 'This month', Icon: Wallet, tint: tokens.tintC, color: tokens.goldInk },
            { label: 'Walk-In Queue', val: String(stats?.queueWaiting ?? 0), sub: t('In queue'), Icon: Ticket, tint: tokens.tintA, color: tokens.primary },
          ].map((k) => {
            const IconComp = k.Icon;
            return (
              <View key={k.label} style={[styles.kpiCardTile, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
                <View style={styles.kpiCardTop}>
                  <View style={[styles.kpiTileIcon, { backgroundColor: k.tint }]}>
                    <IconComp size={16} color={k.color} />
                  </View>
                  <Text style={[styles.kpiTileSub, { color: tokens.mutedFg }]} numberOfLines={1}>{k.sub}</Text>
                </View>
                <Text style={[styles.kpiTileVal, { color: tokens.fg }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
                  {k.val}
                </Text>
                <Text style={[styles.kpiTileLbl, { color: tokens.mutedFg }]} numberOfLines={1}>{k.label}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.artistDockRow}>
          {[
            { key: 'new', label: 'New Booking', Icon: Plus, tint: tokens.tintB, color: tokens.accent, onPress: () => stackNav.navigate('ManualBooking') },
            { key: 'queue', label: 'Queue', Icon: Ticket, tint: tokens.tintA, color: tokens.primary, onPress: () => tabNav.navigate('QueueTab') },
            { key: 'services', label: 'Services', Icon: Scissors, tint: tokens.tintB, color: tokens.accent, onPress: () => stackNav.navigate('ServicesManager') },
            { key: 'earnings', label: 'Earnings', Icon: Wallet, tint: tokens.tintA, color: tokens.primary, onPress: () => stackNav.navigate('Earnings') },
          ].map((a) => {
            const IconComp = a.Icon;
            return (
              <PressableScale key={a.key} onPress={a.onPress} scaleTo={0.96} style={styles.artistDockItem}>
                <View style={[styles.artistDockCircle, { backgroundColor: a.tint, borderColor: tokens.border }]}>
                  <IconComp size={20} color={a.color} />
                </View>
                <Text style={[styles.artistDockLbl, { color: tokens.fg }]} numberOfLines={1}>{a.label}</Text>
              </PressableScale>
            );
          })}
        </View>
        </>
        )}

      {(dashboard?.requests?.length ?? 0) > 0 && (
        <View style={{ marginTop: 22 }}>
          <View style={styles.rowBetween}>
            <Text style={[styles.secTitle, { color: tokens.fg }]}>Priority Requests ({dashboard!.requests.length})</Text>
            <Pressable onPress={() => tabNav.navigate('BookingsTab', { tab: 'NEW_REQUESTS' })}>
              <Text style={{ color: tokens.primary, fontWeight: '700', fontSize: 12 }}>See all</Text>
            </Pressable>
          </View>
          {dashboard!.requests.slice(0, 4).map((b) => (
            <Card key={b.id} tone="elevated" onPress={() => stackNav.navigate('BookingDetail', { id: b.id })} style={{ marginBottom: 10, borderRadius: 20 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
                <Avatar name={b.customerName} size={42} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <View style={styles.rowBetween}>
                    <Text style={{ fontWeight: '800', fontSize: 15, color: tokens.fg, flex: 1, minWidth: 0 }} numberOfLines={1}>
                      {b.customerName}
                    </Text>
                    <Money amount={b.quotedTotal ?? b.subtotal} style={{ fontSize: 15 }} />
                  </View>
                  <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }} numberOfLines={1}>
                    {fmtDate(b.date)} · {fmtTime(b.time)} · {b.services.map((s) => s.name).join(', ')}
                  </Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                <PrimaryButton title="Approve" onPress={() => void bookingAction(b.id, 'approve')} style={{ flex: 1 }} />
                <OutlineButton title="Decline" tone="danger" onPress={() => void bookingAction(b.id, 'reject')} style={{ flex: 1 }} />
              </View>
            </Card>
          ))}
        </View>
      )}

      <View style={{ marginTop: 22 }}>
        <Text style={[styles.secTitle, { color: tokens.fg }]}>Today's Agenda ({dashboard?.today.length ?? 0})</Text>
        {(dashboard?.today.length ?? 0) === 0 ? (
          <EmptyState icon="Calendar" title="Clear schedule today" body="Create a walk-in booking or open your queue console." />
        ) : (
          <View style={styles.timelineWrap}>
            {dashboard!.today.map((b, idx, arr) => (
              <View key={b.id} style={styles.timelineRow}>
                <View style={styles.timelineRail}>
                  <View style={[styles.timelineDot, { backgroundColor: b.status === 'IN_PROGRESS' ? tokens.accent : tokens.primary }]} />
                  {idx < arr.length - 1 && <View style={[styles.timelineLine, { backgroundColor: tokens.border }]} />}
                </View>
                <Card
                  tone="elevated"
                  onPress={() => stackNav.navigate('BookingDetail', { id: b.id })}
                  style={{ flex: 1, marginBottom: 10, borderRadius: 18 }}
                >
                  <View style={styles.rowBetween}>
                    <View style={[styles.timePill, { backgroundColor: tokens.tintA }]}>
                      <Clock size={11} color={tokens.primary} />
                      <Text style={{ fontWeight: '800', fontSize: 11, color: tokens.primary, fontVariant: ['tabular-nums'] }}>
                        {fmtTime(b.time)}
                      </Text>
                    </View>
                    <StatusPill status={b.status} />
                  </View>
                  <Text style={{ fontSize: 15, fontWeight: '800', color: tokens.fg, marginTop: 8 }}>{b.customerName}</Text>
                  <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }} numberOfLines={1}>
                    {b.services.map((s) => s.name).join(' · ')}
                  </Text>
                </Card>
              </View>
            ))}
          </View>
        )}
      </View>
      </ResponsiveContainer>
    </ScrollView>
  );
}

export function ArtistBookingsScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<StackNav>();
  const scrollRef = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scrollRef);
  const bookings = useArtistStore((s) => s.bookings);
  const tab = useArtistStore((s) => s.bookingsTab);
  const setTab = useArtistStore((s) => s.setBookingsTab);
  const loadBookings = useArtistStore((s) => s.loadBookings);
  const bookingAction = useArtistStore((s) => s.bookingAction);

  const [refreshing, setRefreshing] = React.useState(false);

  React.useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const filtered = React.useMemo(() => {
    if (tab === 'NEW_REQUESTS') return bookings.filter((b) => b.status === 'PENDING_APPROVAL');
    if (tab === 'AWAITING_PAYMENT') return bookings.filter((b) => b.status === 'APPROVED_AWAITING_PAYMENT');
    return bookings.filter((b) => b.status === tab);
  }, [bookings, tab]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <FocusStatusBar style="auto" />
      <View
        style={[
          styles.tabHeader,
          {
            borderBottomColor: tokens.border,
            paddingTop: layout.headerTopPadding,
            paddingHorizontal: layout.horizontalPadding,
          },
        ]}
      >
        <ResponsiveContainer>
          <View style={styles.rowBetween}>
            <Text style={[styles.pageTitle, { color: tokens.fg, flex: 1, minWidth: 0 }]} numberOfLines={1}>
              Bookings
            </Text>
            <PrimaryButton
              title="New"
              icon="Plus"
              onPress={() => navigation.navigate('ManualBooking')}
              style={{ paddingVertical: 4 }}
            />
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginTop: 10, marginHorizontal: -layout.horizontalPadding }}
            contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 7 }}
          >
            {ARTIST_TABS.map((k) => (
              <Chip key={k} label={k.replaceAll('_', ' ')} active={tab === k} onPress={() => setTab(k)} />
            ))}
          </ScrollView>
        </ResponsiveContainer>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{
          paddingHorizontal: layout.horizontalPadding,
          paddingVertical: 16,
          paddingBottom: layout.bottomSafePadding + 20,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => {
              setRefreshing(true);
              await loadBookings();
              setRefreshing(false);
            }}
          />
        }
      >
        <ResponsiveContainer>
          {refreshing && filtered.length === 0 ? (
            <BookingListSkeleton count={3} />
          ) : filtered.length === 0 ? (
            <EmptyState icon="Calendar" title="No bookings in this tab" body="Switch status tabs or add a manual booking." />
          ) : (
            filtered.map((b) => (
              <Card key={b.id} tone="elevated" onPress={() => navigation.navigate('BookingDetail', { id: b.id })} style={{ marginBottom: 12, borderRadius: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
                  <Avatar name={b.customerName} size={44} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <View style={styles.rowBetween}>
                      <Text style={{ fontSize: 10, fontWeight: '800', letterSpacing: 0.7, color: tokens.mutedFg, flex: 1, minWidth: 0 }} numberOfLines={1}>
                        {b.ref}
                      </Text>
                      <StatusPill status={b.status} />
                    </View>
                    <Text style={{ fontSize: 16, fontWeight: '800', color: tokens.fg, marginTop: 2 }}>{b.customerName}</Text>
                    <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }}>
                      {fmtDate(b.date)} · {fmtTime(b.time)} · {b.mode === 'HOME' ? 'Home visit' : 'At salon'}
                    </Text>
                  </View>
                </View>

                <View style={[styles.svcBanner, { backgroundColor: tokens.muted }]}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: tokens.fg }} numberOfLines={2}>
                    {b.services.map((s) => s.name).join(' · ')}
                  </Text>
                </View>

                {(b.status === 'PENDING_APPROVAL' || b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS') && (
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                    {b.status === 'PENDING_APPROVAL' && (
                      <>
                        <PrimaryButton title="Approve" onPress={() => void bookingAction(b.id, 'approve')} style={{ flex: 1 }} />
                        <OutlineButton title="Reject" tone="danger" onPress={() => void bookingAction(b.id, 'reject')} style={{ flex: 1 }} />
                      </>
                    )}
                    {b.status === 'CONFIRMED' && (
                      <PrimaryButton title="Start Service" onPress={() => void bookingAction(b.id, 'start')} style={{ flex: 1 }} />
                    )}
                    {b.status === 'IN_PROGRESS' && (
                      <PrimaryButton title="Mark Completed" onPress={() => void bookingAction(b.id, 'complete')} style={{ flex: 1 }} />
                    )}
                  </View>
                )}
              </Card>
            ))
          )}
        </ResponsiveContainer>
      </ScrollView>
    </View>
  );
}

export function BookingDetailScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<StackNav>();
  const { params } = useRoute<RouteProp<ArtistStackParamList, 'BookingDetail'>>();
  const bookings = useArtistStore((s) => s.bookings);
  const bookingAction = useArtistStore((s) => s.bookingAction);
  const recordPayment = useArtistStore((s) => s.recordPayment);

  const b = bookings.find((x) => x.id === params.id);
  const [payOpen, setPayOpen] = React.useState(false);
  const [method, setMethod] = React.useState<'cash' | 'upi' | 'card' | 'netbanking' | 'wallet'>('upi');
  const [amount, setAmount] = React.useState('');
  const [propOpen, setPropOpen] = React.useState(false);
  const [propDate, setPropDate] = React.useState(b?.date ?? todayStr());
  const [propTime, setPropTime] = React.useState(b?.time ?? '12:00');

  if (!b) {
    return (
      <View style={{ flex: 1, backgroundColor: tokens.bg }}>
        <ScreenHeader title="Booking" onBack={() => navigation.goBack()} />
        <EmptyState title="Booking not found" body="Pull to refresh bookings and try again." />
      </View>
    );
  }

  const total = b.quotedTotal ?? b.subtotal;
  const due = Math.max(0, total - b.paidTotal);
  const stageSteps = ['PENDING_APPROVAL', 'APPROVED_AWAITING_PAYMENT', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED'];
  const stageIdx = stageSteps.indexOf(b.status);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title={b.ref} subtitle={b.customerName} onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: layout.horizontalPadding,
          paddingVertical: 16,
          paddingBottom: layout.bottomSafePadding + 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer>
          <Card tone="elevated" style={{ marginBottom: 14, borderRadius: 22 }}>
            <View style={styles.rowBetween}>
              <StatusPill status={b.status} />
              <Money amount={total} style={{ fontSize: 20 }} />
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 }}>
              <Avatar name={b.customerName} size={46} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ fontSize: 16, fontWeight: '800', color: tokens.fg }}>{b.customerName}</Text>
                <Text style={{ fontSize: 12.5, color: tokens.mutedFg, marginTop: 1 }}>{b.customerPhone}</Text>
              </View>
            </View>
            <Text style={{ fontSize: 13, fontWeight: '600', color: tokens.fg, marginTop: 12 }}>
              {fmtDate(b.date)} · {fmtTime(b.time)} ({b.durationMin} min) · {b.mode === 'HOME' ? 'Home visit' : 'At salon'}
            </Text>
            {b.addressNote ? <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 4 }}>{b.addressNote}</Text> : null}
            {b.notes ? (
              <View style={[styles.svcBanner, { backgroundColor: tokens.tintA }]}>
                <Text style={{ fontSize: 12, color: tokens.goldInk, fontWeight: '600' }}>Note: {b.notes}</Text>
              </View>
            ) : null}
            {stageIdx >= 0 && (
              <StepProgressBar
                total={5}
                current={stageIdx}
                labels={['Requested', 'Deposit', 'Confirmed', 'In Chair', 'Done']}
                style={{ marginTop: 16 }}
              />
            )}
          </Card>

        <Card tone="elevated" style={{ marginBottom: 16, borderRadius: 20 }}>
          <Text style={[styles.secTitle, { color: tokens.fg }]}>Services & Receipt</Text>
          {b.services.map((s, i) => (
            <View key={i} style={[styles.rowBetween, { paddingVertical: 5 }]}>
              <Text style={{ color: tokens.fg, fontSize: 13.5, fontWeight: '600', flex: 1, minWidth: 0 }} numberOfLines={1}>
                {s.name}
              </Text>
              <Money amount={s.price} />
            </View>
          ))}
          <View style={[styles.rowBetween, { borderTopWidth: 1, borderStyle: 'dashed', borderTopColor: tokens.border, marginTop: 10, paddingTop: 12 }]}>
            <Text style={{ color: tokens.mutedFg, flex: 1, minWidth: 0, fontWeight: '600' }}>Paid / Balance Due</Text>
            <Text style={{ fontWeight: '800', color: tokens.fg, fontSize: 15 }}>
              {money(b.paidTotal)} / {money(due)}
            </Text>
          </View>
          {due > 0 && (
            <OutlineButton
              title="Record On-Site Payment"
              tone="primary"
              onPress={() => {
                setAmount(String(due));
                setPayOpen(true);
              }}
              style={{ marginTop: 10 }}
            />
          )}
        </Card>

        <View style={{ gap: 10 }}>
          {b.status === 'PENDING_APPROVAL' && (
            <>
              <PrimaryButton title="Approve Request" onPress={() => void bookingAction(b.id, 'approve')} />
              <OutlineButton title="Propose New Time" onPress={() => setPropOpen(true)} />
              <OutlineButton title="Decline Request" tone="danger" onPress={() => void bookingAction(b.id, 'reject')} />
            </>
          )}
          {b.status === 'CONFIRMED' && (
            <>
              <PrimaryButton title="Mark Arrived" onPress={() => void bookingAction(b.id, 'arrive')} />
              <PrimaryButton title="Start Appointment" onPress={() => void bookingAction(b.id, 'start')} />
              <OutlineButton title="No-Show" tone="danger" onPress={() => void bookingAction(b.id, 'no_show')} />
            </>
          )}
          {b.status === 'IN_PROGRESS' && (
            <PrimaryButton title="Complete Appointment" onPress={() => void bookingAction(b.id, 'complete')} />
          )}
        </View>
        </ResponsiveContainer>
      </ScrollView>

      <BottomSheet visible={payOpen} onClose={() => setPayOpen(false)} title="Record On-Site Payment">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          {ONSITE_METHODS.map((m) => (
            <Chip key={m.key} label={m.label} active={method === m.key} onPress={() => setMethod(m.key)} />
          ))}
        </View>
        <TextField label="Amount" value={amount} onChangeText={setAmount} keyboardType="number-pad" />
        <PrimaryButton
          title="Record Payment"
          onPress={async () => {
            await recordPayment(b.id, { amount: Number(amount) || due, method });
            setPayOpen(false);
            useUiStore.getState().toast('Payment recorded', 'success');
          }}
        />
      </BottomSheet>

      <BottomSheet visible={propOpen} onClose={() => setPropOpen(false)} title="Propose New Slot">
        <TextField label="Date (YYYY-MM-DD)" value={propDate} onChangeText={setPropDate} />
        <TextField label="Time (HH:mm)" value={propTime} onChangeText={setPropTime} />
        <PrimaryButton
          title="Send Proposal"
          onPress={async () => {
            await bookingAction(b.id, 'suggest', { date: propDate, time: propTime });
            setPropOpen(false);
            useUiStore.getState().toast('Proposed time sent', 'success');
          }}
        />
      </BottomSheet>
    </View>
  );
}

export function ManualBookingScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<StackNav>();
  const customers = useArtistStore((s) => s.customers);
  const loadCustomers = useArtistStore((s) => s.loadCustomers);
  const services = useArtistStore((s) => s.services);
  const loadServices = useArtistStore((s) => s.loadServices);
  const slots = useArtistStore((s) => s.slots);
  const loadSlots = useArtistStore((s) => s.loadSlots);
  const createWalkInCustomer = useArtistStore((s) => s.createWalkInCustomer);
  const createManualBooking = useArtistStore((s) => s.createManualBooking);

  const [customerId, setCustomerId] = React.useState('');
  const [newName, setNewName] = React.useState('');
  const [newPhone, setNewPhone] = React.useState('');
  const [selectedSvcIds, setSelectedSvcIds] = React.useState<string[]>([]);
  const [date, setDate] = React.useState(todayStr());
  const [time, setTime] = React.useState('11:00');
  const [notes, setNotes] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    void loadCustomers();
    void loadServices();
  }, [loadCustomers, loadServices]);

  React.useEffect(() => {
    if (date) void loadSlots(date, 60);
  }, [date, loadSlots]);

  const handleSave = async () => {
    setBusy(true);
    try {
      let cid = customerId;
      if (!cid && newName.trim() && newPhone.trim()) {
        const res = await createWalkInCustomer({ name: newName.trim(), phone: newPhone.trim() });
        cid = res.customer.id;
      }
      if (!cid || selectedSvcIds.length === 0) {
        useUiStore.getState().toast('Select a customer and at least one service', 'error');
        setBusy(false);
        return;
      }
      const lines = services
        .filter((s) => selectedSvcIds.includes(s.id))
        .map((s) => ({ serviceId: s.id, name: s.name, price: s.basePrice, durationMin: s.durationMin }));
      await createManualBooking({ customerId: cid, serviceLines: lines, date, time, notes, mode: 'SALON' });
      useUiStore.getState().toast('Manual booking added', 'success');
      navigation.goBack();
    } catch (e) {
      useUiStore.getState().toast(e instanceof Error ? e.message : 'Failed to create booking', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Walk-In / Manual Booking" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={KEYBOARD_BEHAVIOR}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: layout.horizontalPadding,
            paddingVertical: 16,
            paddingBottom: layout.bottomSafePadding + 24,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ResponsiveContainer maxWidth={layout.formMaxWidth}>
            <Text style={[styles.secTitle, { color: tokens.fg }]}>Existing Client</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 12, marginHorizontal: -layout.horizontalPadding }}
              contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 8 }}
            >
              {customers.map((c) => (
                <Chip key={c.id} label={c.name} active={customerId === c.id} onPress={() => setCustomerId(customerId === c.id ? '' : c.id)} />
              ))}
            </ScrollView>

        {!customerId && (
          <Card style={{ marginBottom: 14 }}>
            <Text style={[styles.secTitle, { color: tokens.fg }]}>Or Quick Walk-In Client</Text>
            <TextField label="Client Name" value={newName} onChangeText={setNewName} />
            <TextField label="Phone" value={newPhone} onChangeText={setNewPhone} keyboardType="phone-pad" />
          </Card>
        )}

        <Text style={[styles.secTitle, { color: tokens.fg }]}>Services</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
          {services.map((s) => {
            const on = selectedSvcIds.includes(s.id);
            return (
              <Chip
                key={s.id}
                label={`${s.name} · ${money(s.basePrice)}`}
                active={on}
                onPress={() => setSelectedSvcIds((prev) => (on ? prev.filter((x) => x !== s.id) : [...prev, s.id]))}
              />
            );
          })}
        </View>

        <Card>
          <TextField label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
          <Text style={[styles.secTitle, { color: tokens.fg }]}>Time Slots</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 12 }}>
            {(slots?.slots ?? ['10:00', '11:00', '12:00', '14:00', '16:00', '18:00']).slice(0, 12).map((sl) => (
              <Chip key={sl} label={fmtTime(sl)} active={time === sl} onPress={() => setTime(sl)} />
            ))}
          </View>
          <TextField label="Notes" value={notes} onChangeText={setNotes} />
          <PrimaryButton title="Create Booking" onPress={handleSave} loading={busy} />
        </Card>
          </ResponsiveContainer>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

export function QueueConsoleScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const scrollRef = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scrollRef);
  const queue = useArtistStore((s) => s.queue);
  const loadQueue = useArtistStore((s) => s.loadQueue);
  const queueAction = useArtistStore((s) => s.queueAction);
  const services = useArtistStore((s) => s.services);
  const loadServices = useArtistStore((s) => s.loadServices);

  const [addOpen, setAddOpen] = React.useState(false);
  const [guestName, setGuestName] = React.useState('');
  const [guestPhone, setGuestPhone] = React.useState('');
  const [serviceId, setServiceId] = React.useState<string | undefined>();

  React.useEffect(() => {
    void loadQueue();
    void loadServices();
  }, [loadQueue, loadServices]);

  const status = queue?.status ?? 'NONE';

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <FocusStatusBar style="auto" />
      <View
        style={[
          styles.tabHeader,
          {
            borderBottomColor: tokens.border,
            paddingTop: layout.headerTopPadding,
            paddingHorizontal: layout.horizontalPadding,
          },
        ]}
      >
        <ResponsiveContainer>
          <View style={styles.rowBetween}>
            <Text style={[styles.pageTitle, { color: tokens.fg, flex: 1, minWidth: 0 }]} numberOfLines={1}>
              Live Queue
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <OutlineButton title="+ Token" onPress={() => setAddOpen(true)} style={{ paddingVertical: 6, paddingHorizontal: 10 }} />
              {status !== 'OPEN' ? (
                <PrimaryButton title="Open Queue" onPress={() => void queueAction('open')} />
              ) : (
                <OutlineButton title="Pause" onPress={() => void queueAction('pause')} style={{ paddingVertical: 6, paddingHorizontal: 10 }} />
              )}
            </View>
          </View>
        </ResponsiveContainer>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{
          paddingHorizontal: layout.horizontalPadding,
          paddingVertical: 16,
          paddingBottom: layout.bottomSafePadding + 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer>
          <GradCard style={{ marginBottom: 18, borderRadius: 24, padding: 20 }}>
            <View style={styles.rowBetween}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <PulseDot color={status === 'OPEN' ? '#22C55E' : '#F59E0B'} size={7} />
                <Text style={{ color: '#FFE8F1', fontSize: 10.5, fontWeight: '800', letterSpacing: 1.1 }}>
                  COUNTER · {status}
                </Text>
              </View>
              <PrimaryButton title="Call Next" onPress={() => void queueAction('call-next')} />
            </View>
            <View style={styles.queueScoreboard}>
              <View style={styles.scoreCell}>
                <Text style={styles.scoreNum}>{queue?.waitingCount ?? 0}</Text>
                <Text style={styles.scoreLbl}>Waiting</Text>
              </View>
              <View style={styles.kpiDiv} />
              <View style={styles.scoreCell}>
                <Text style={styles.scoreNum}>{queue?.servedCount ?? 0}</Text>
                <Text style={styles.scoreLbl}>Served</Text>
              </View>
              <View style={styles.kpiDiv} />
              <View style={styles.scoreCell}>
                <Text style={styles.scoreNum}>{queue?.nowServing?.length ?? 0}</Text>
                <Text style={styles.scoreLbl}>In Chair</Text>
              </View>
            </View>
          </GradCard>

          {(queue?.nowServing?.length ?? 0) > 0 && (
            <View style={{ marginBottom: 20 }}>
              <Text style={[styles.secTitle, { color: tokens.fg }]}>Now Serving Spotlight</Text>
              {queue!.nowServing.map((e) => (
                <Card
                  key={e.id}
                  tone="elevated"
                  style={{ marginBottom: 10, borderRadius: 20, borderLeftWidth: 4, borderLeftColor: tokens.primary }}
                >
                  <View style={styles.rowBetween}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                      <View style={[styles.tokenBadgeBox, { backgroundColor: tokens.tintA }]}>
                        <Text style={{ fontSize: 14, fontWeight: '800', color: tokens.primary }}>#{e.tokenNumber}</Text>
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={{ fontSize: 16, fontWeight: '800', color: tokens.fg }} numberOfLines={1}>
                          {e.customerName}
                        </Text>
                        <Text style={{ fontSize: 12, color: tokens.mutedFg }} numberOfLines={1}>
                          {e.serviceName}
                        </Text>
                      </View>
                    </View>
                    <StatusPill status={e.status} tone={QUEUE_STATUS_HEX[e.status]} />
                  </View>
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
                    {e.status === 'CALLED' && (
                      <PrimaryButton title="Start" onPress={() => void queueAction('start', { entryId: e.id })} style={{ flex: 1 }} />
                    )}
                    <PrimaryButton title="Finish" onPress={() => void queueAction('complete', { entryId: e.id })} style={{ flex: 1 }} />
                    <OutlineButton title="Skip" onPress={() => void queueAction('skip', { entryId: e.id })} />
                  </View>
                </Card>
              ))}
            </View>
          )}

          <Text style={[styles.secTitle, { color: tokens.fg }]}>Waiting Line ({queue?.waiting.length ?? 0})</Text>
          {(queue?.waiting.length ?? 0) === 0 ? (
            <EmptyState icon="Ticket" title="No guests waiting" body="Tap + Token to issue a walk-in token from the counter." />
          ) : (
            queue!.waiting.map((e) => (
              <Card key={e.id} tone="elevated" style={{ marginBottom: 10, borderRadius: 18 }}>
                <View style={styles.rowBetween}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1, minWidth: 0 }}>
                    <View style={[styles.tokenBadgeBox, { backgroundColor: tokens.muted }]}>
                      <Text style={{ fontSize: 13, fontWeight: '800', color: tokens.fg }}>#{e.tokenNumber}</Text>
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{ fontWeight: '800', fontSize: 15, color: tokens.fg }} numberOfLines={1}>
                        {e.customerName}
                      </Text>
                      <Text style={{ fontSize: 12, color: tokens.mutedFg }} numberOfLines={1}>
                        {e.serviceName}
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.etaTag, { backgroundColor: tokens.tintA }]}>
                    <Text style={{ fontSize: 11, fontWeight: '800', color: tokens.primary }}>~{e.etaMin ?? 10}m</Text>
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                  <PrimaryButton title="Call" onPress={() => void queueAction('call', { entryId: e.id })} style={{ flex: 1 }} />
                  <OutlineButton title="Cancel" tone="danger" onPress={() => void queueAction('cancel', { entryId: e.id })} />
                </View>
              </Card>
            ))
          )}
        </ResponsiveContainer>
      </ScrollView>

      <BottomSheet visible={addOpen} onClose={() => setAddOpen(false)} title="Issue Walk-In Token">
        <TextField label="Guest Name" value={guestName} onChangeText={setGuestName} />
        <TextField label="Phone" value={guestPhone} onChangeText={setGuestPhone} keyboardType="phone-pad" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          {services.map((s) => (
            <Chip key={s.id} label={s.name} active={serviceId === s.id} onPress={() => setServiceId(s.id)} />
          ))}
        </View>
        <PrimaryButton
          title="Add to Queue"
          onPress={async () => {
            await queueAction('add-walkin', { customerName: guestName || 'Walk-in Guest', customerPhone: guestPhone, serviceId });
            setAddOpen(false);
            setGuestName('');
            setGuestPhone('');
          }}
        />
      </BottomSheet>
    </View>
  );
}

export function CalendarScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<StackNav>();
  const scrollRef = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scrollRef);
  const calendar = useArtistStore((s) => s.calendar);
  const loadCalendar = useArtistStore((s) => s.loadCalendar);
  const blockDate = useArtistStore((s) => s.blockDate);
  const unblock = useArtistStore((s) => s.unblock);

  const [month, setMonth] = React.useState(() => todayStr().slice(0, 7));
  const [selectedDay, setSelectedDay] = React.useState<string | null>(null);
  const [blockOpen, setBlockOpen] = React.useState(false);
  const [bDate, setBDate] = React.useState(todayStr());
  const [reason, setReason] = React.useState('Personal break');

  React.useEffect(() => {
    setSelectedDay(null);
    void loadCalendar(month);
  }, [month, loadCalendar]);

  const activeDays = React.useMemo(
    () => calendar.filter((d) => d.bookings.length > 0 || d.blocks.length > 0),
    [calendar],
  );
  const shownDays = React.useMemo(
    () => (selectedDay ? activeDays.filter((d) => d.date === selectedDay) : activeDays),
    [activeDays, selectedDay],
  );

  const shiftMonth = (delta: number) => {
    const [y, m] = month.split('-').map(Number);
    const d = new Date(Date.UTC(y, m - 1 + delta, 1));
    setMonth(d.toISOString().slice(0, 7));
  };

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <FocusStatusBar style="auto" />
      <View
        style={[
          styles.tabHeader,
          {
            borderBottomColor: tokens.border,
            paddingTop: layout.headerTopPadding,
            paddingHorizontal: layout.horizontalPadding,
          },
        ]}
      >
        <ResponsiveContainer>
          <View style={styles.rowBetween}>
            <Text style={[styles.pageTitle, { color: tokens.fg, flex: 1, minWidth: 0 }]} numberOfLines={1}>
              Calendar
            </Text>
            <OutlineButton title="Block Time" onPress={() => setBlockOpen(true)} style={{ paddingVertical: 6, paddingHorizontal: 12 }} />
          </View>
          <View style={[styles.monthBar, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
            <PressableScale accessibilityLabel="Previous month" onPress={() => shiftMonth(-1)} style={[styles.monthBtn, { backgroundColor: tokens.muted }]}>
              <ChevronLeft size={18} color={tokens.fg} />
            </PressableScale>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Calendar size={14} color={tokens.primary} />
              <Text style={{ fontWeight: '800', fontSize: 15, color: tokens.fg }}>{month}</Text>
            </View>
            <PressableScale accessibilityLabel="Next month" onPress={() => shiftMonth(1)} style={[styles.monthBtn, { backgroundColor: tokens.muted }]}>
              <ChevronRight size={18} color={tokens.fg} />
            </PressableScale>
          </View>
          {activeDays.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginTop: 10, marginHorizontal: -layout.horizontalPadding }}
              contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 7 }}
            >
              <Chip label={`All (${activeDays.length})`} active={!selectedDay} onPress={() => setSelectedDay(null)} />
              {activeDays.map((d) => (
                <Chip
                  key={d.date}
                  label={fmtDate(d.date)}
                  active={selectedDay === d.date}
                  onPress={() => setSelectedDay(selectedDay === d.date ? null : d.date)}
                />
              ))}
            </ScrollView>
          )}
        </ResponsiveContainer>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{
          paddingHorizontal: layout.horizontalPadding,
          paddingVertical: 16,
          paddingBottom: layout.bottomSafePadding + 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer>
          {shownDays.length === 0 ? (
            <EmptyState icon="Calendar" title="No bookings or blocks this month" body="Confirmed slots and custom time blocks appear here." />
          ) : (
            shownDays.map((day) => (
                <Card key={day.date} tone="elevated" style={{ marginBottom: 12, borderRadius: 20 }}>
                  <Text style={{ fontWeight: '800', fontSize: 14, color: tokens.primary, marginBottom: 10 }}>
                    {fmtDate(day.date, { long: true })}
                  </Text>
                  {day.bookings.map((bk, idx) => (
                    <PressableScale
                      key={bk.id}
                      onPress={() => navigation.navigate('BookingDetail', { id: bk.id })}
                      style={[
                        styles.calBkRow,
                        idx > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: tokens.border },
                      ]}
                    >
                      <View style={[styles.timePill, { backgroundColor: tokens.tintA }]}>
                        <Text style={{ fontWeight: '800', fontSize: 11, color: tokens.primary, fontVariant: ['tabular-nums'] }}>
                          {fmtTime(bk.time)}
                        </Text>
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={{ fontWeight: '800', fontSize: 14, color: tokens.fg }} numberOfLines={1}>
                          {bk.customerName}
                        </Text>
                        <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }} numberOfLines={1}>
                          {bk.services}
                        </Text>
                      </View>
                      <StatusPill status={bk.status} />
                    </PressableScale>
                  ))}
                  {day.blocks.map((bl) => (
                    <View key={bl.id} style={[styles.blockStrip, { backgroundColor: 'rgba(220,38,38,0.08)', borderColor: 'rgba(220,38,38,0.2)' }]}>
                      <Text style={{ fontSize: 12, color: '#DC2626', fontWeight: '700', flex: 1, minWidth: 0 }} numberOfLines={1}>
                        Blocked: {bl.reason}
                      </Text>
                      <OutlineButton title="Unblock" onPress={() => void unblock(bl.id)} style={{ paddingVertical: 4, paddingHorizontal: 10 }} />
                    </View>
                  ))}
                </Card>
              ))
          )}
        </ResponsiveContainer>
      </ScrollView>

      <BottomSheet visible={blockOpen} onClose={() => setBlockOpen(false)} title="Block Day / Hours">
        <TextField label="Date (YYYY-MM-DD)" value={bDate} onChangeText={setBDate} />
        <TextField label="Reason" value={reason} onChangeText={setReason} />
        <PrimaryButton
          title="Save Block"
          onPress={async () => {
            await blockDate({ date: bDate, reason });
            setBlockOpen(false);
          }}
        />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  dashHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 10 },
  dashBrand: { fontSize: 10.5, fontWeight: '800', letterSpacing: 1.5 },
  dashTitle: { fontFamily: SERIF_FONT, fontSize: 25, fontWeight: '700', letterSpacing: -0.3 },
  bellBtn: { width: 44, height: 44, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -3, right: -3, minWidth: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeTxt: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  kpiRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255,255,255,0.16)' },
  heroBannerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  heroLogoOrb: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 16 },
  kpiCardTile: {
    width: '48.4%',
    flexGrow: 1,
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
  },
  kpiCardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 10 },
  kpiTileIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  kpiTileSub: { fontSize: 11, fontWeight: '600', flexShrink: 1 },
  kpiTileVal: { fontSize: 22, fontWeight: '800', fontVariant: ['tabular-nums'] },
  kpiTileLbl: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  artistDockRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  artistDockItem: { flex: 1, alignItems: 'center' },
  artistDockCircle: { width: 52, height: 52, borderRadius: 26, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  artistDockLbl: { fontSize: 11.5, fontWeight: '700', marginTop: 7, textAlign: 'center', includeFontPadding: false },
  kpiRowCompact: { flexWrap: 'wrap', gap: 8 },
  kpiCell: { flex: 1, minWidth: 0, alignItems: 'center' },
  kpiCellCompact: { flex: 0, flexBasis: '46%', flexGrow: 1, paddingVertical: 4 },
  kpiDiv: { width: StyleSheet.hairlineWidth, height: 26, backgroundColor: 'rgba(255,255,255,0.16)' },
  kpiVal: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', fontVariant: ['tabular-nums'] },
  kpiLbl: { color: 'rgba(255,255,255,0.72)', fontSize: 11, marginTop: 2 },
  quickDock: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  bentoGrid: { flexDirection: 'row', gap: 10 },
  bentoHeroTile: { flex: 0.94, borderRadius: 20, borderWidth: 1, padding: 14, justifyContent: 'space-between', minHeight: 148 },
  bentoRightCol: { flex: 1.06, gap: 10 },
  bentoWideTile: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 18, borderWidth: 1, minHeight: 70 },
  bentoSubRow: { flexDirection: 'row', gap: 8, flex: 1 },
  bentoMiniTile: { flex: 1, borderRadius: 18, borderWidth: 1, paddingVertical: 10, paddingHorizontal: 6, alignItems: 'center', justifyContent: 'center', gap: 5, minHeight: 68 },
  dockTile: {
    flex: 1,
    minWidth: 0,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    paddingVertical: 11,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 6,
  },
  dockTileCompact: { flex: 0, flexBasis: '47%', flexGrow: 1 },
  dockIconWell: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  dockLabel: { fontSize: 11, fontWeight: '700' },
  timelineWrap: { paddingLeft: 4 },
  timelineRow: { flexDirection: 'row', alignItems: 'stretch', gap: 12 },
  timelineRail: { width: 16, alignItems: 'center' },
  timelineDot: { width: 10, height: 10, borderRadius: 5, marginTop: 18 },
  timelineLine: { width: 1.5, flex: 1, marginTop: 4 },
  timePill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 10 },
  svcBanner: { marginTop: 10, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 11 },
  liveStatusDot: { width: 7, height: 7, borderRadius: 4 },
  queueScoreboard: { flexDirection: 'row', alignItems: 'center', marginTop: 18, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255,255,255,0.16)' },
  scoreCell: { flex: 1, alignItems: 'center' },
  scoreNum: { color: '#FFFFFF', fontSize: 24, fontWeight: '800', fontVariant: ['tabular-nums'] },
  scoreLbl: { color: 'rgba(255,255,255,0.72)', fontSize: 11, fontWeight: '600', marginTop: 2 },
  tokenBadgeBox: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12 },
  etaTag: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  monthBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, padding: 6, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth },
  monthBtn: { width: 40, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  calBkRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 9 },
  blockStrip: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 10, padding: 10, borderRadius: 12, borderWidth: 1 },
  secTitle: { fontSize: 16, fontWeight: '800', marginBottom: 10, letterSpacing: -0.2 },
  tabHeader: { paddingBottom: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  pageTitle: { fontFamily: SERIF_FONT, fontSize: 25, fontWeight: '700', letterSpacing: -0.3 },
});
