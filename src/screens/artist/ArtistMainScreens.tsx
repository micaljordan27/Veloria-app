import * as React from 'react';
import { KeyboardAvoidingView, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, useScrollToTop, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Bell, Calendar as CalIcon, ChevronLeft, ChevronRight, Plus, Scissors, Ticket, Users, Wallet } from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import {
  Avatar,
  BottomSheet,
  Card,
  Chip,
  EmptyState,
  FocusStatusBar,
  GradCard,
  Money,
  OutlineButton,
  PrimaryButton,
  ResponsiveContainer,
  ScreenHeader,
  StatusPill,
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

        <GradCard style={{ marginBottom: 16 }}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={{ color: '#F2E2B8', fontSize: 11, fontWeight: '800' }}>TODAY EARNINGS</Text>
              <Money amount={stats?.todayEarnings ?? 0} style={{ color: '#FFFFFF', fontSize: 28, marginTop: 2 }} />
            </View>
            <StatusPill status={session?.status ?? 'PENDING'} />
          </View>
          <View style={[styles.kpiRow, layout.isCompact && styles.kpiRowCompact]}>
            <View style={[styles.kpiCell, layout.isCompact && styles.kpiCellCompact]}>
              <Text style={styles.kpiVal} numberOfLines={1}>{stats?.todayCount ?? 0}</Text>
              <Text style={styles.kpiLbl} numberOfLines={1}>Today</Text>
            </View>
            <View style={[styles.kpiCell, layout.isCompact && styles.kpiCellCompact]}>
              <Text style={styles.kpiVal} numberOfLines={1}>{stats?.newRequests ?? 0}</Text>
              <Text style={styles.kpiLbl} numberOfLines={1}>{t('New requests')}</Text>
            </View>
            <View style={[styles.kpiCell, layout.isCompact && styles.kpiCellCompact]}>
              <Text style={styles.kpiVal} numberOfLines={1}>{stats?.queueWaiting ?? 0}</Text>
              <Text style={styles.kpiLbl} numberOfLines={1}>{t('In queue')}</Text>
            </View>
            <View style={[styles.kpiCell, layout.isCompact && styles.kpiCellCompact]}>
              <Text style={styles.kpiVal} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
                {money(stats?.monthRevenue ?? 0)}
              </Text>
              <Text style={styles.kpiLbl} numberOfLines={1}>Month</Text>
            </View>
          </View>
        </GradCard>

      <View style={styles.quickGrid}>
        <Chip label="Walk-In / Manual" icon="Plus" active onPress={() => stackNav.navigate('ManualBooking')} />
        <Chip label="Queue" icon="Ticket" onPress={() => tabNav.navigate('QueueTab')} />
        <Chip label="Services" icon="Scissors" onPress={() => stackNav.navigate('ServicesManager')} />
        <Chip label="Earnings" icon="Wallet" onPress={() => stackNav.navigate('Earnings')} />
      </View>

      {(dashboard?.requests?.length ?? 0) > 0 && (
        <View style={{ marginTop: 18 }}>
          <View style={styles.rowBetween}>
            <Text style={[styles.secTitle, { color: tokens.fg }]}>Pending Requests ({dashboard!.requests.length})</Text>
            <Pressable onPress={() => tabNav.navigate('BookingsTab', { tab: 'NEW_REQUESTS' })}>
              <Text style={{ color: tokens.primary, fontWeight: '700', fontSize: 12 }}>See all</Text>
            </Pressable>
          </View>
          {dashboard!.requests.slice(0, 4).map((b) => (
            <Card key={b.id} onPress={() => stackNav.navigate('BookingDetail', { id: b.id })} style={{ marginBottom: 10 }}>
              <View style={styles.rowBetween}>
                <Text style={{ fontWeight: '800', fontSize: 15, color: tokens.fg, flex: 1, minWidth: 0 }} numberOfLines={1}>
                  {b.customerName}
                </Text>
                <Money amount={b.quotedTotal ?? b.subtotal} />
              </View>
              <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }}>
                {fmtDate(b.date)} · {fmtTime(b.time)} · {b.services.map((s) => s.name).join(', ')}
              </Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                <PrimaryButton title="Approve" onPress={() => void bookingAction(b.id, 'approve')} style={{ flex: 1 }} />
                <OutlineButton title="Decline" tone="danger" onPress={() => void bookingAction(b.id, 'reject')} style={{ flex: 1 }} />
              </View>
            </Card>
          ))}
        </View>
      )}

      <View style={{ marginTop: 18 }}>
        <Text style={[styles.secTitle, { color: tokens.fg }]}>Today's Schedule ({dashboard?.today.length ?? 0})</Text>
        {(dashboard?.today.length ?? 0) === 0 ? (
          <EmptyState icon="Calendar" title="Clear schedule today" body="Create a walk-in booking or open your queue console." />
        ) : (
          dashboard!.today.map((b) => (
            <Card key={b.id} onPress={() => stackNav.navigate('BookingDetail', { id: b.id })} style={{ marginBottom: 10 }}>
              <View style={styles.rowBetween}>
                <Text style={{ fontWeight: '800', color: tokens.primary, flex: 1, minWidth: 0 }} numberOfLines={1}>
                  {fmtTime(b.time)}
                </Text>
                <StatusPill status={b.status} />
              </View>
              <Text style={{ fontWeight: '700', fontSize: 15, color: tokens.fg, marginTop: 4 }}>{b.customerName}</Text>
              <Text style={{ fontSize: 12, color: tokens.mutedFg }}>{b.services.map((s) => s.name).join(', ')}</Text>
            </Card>
          ))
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
          {filtered.length === 0 ? (
            <EmptyState icon="Calendar" title="No bookings in this tab" body="Switch status tabs or add a manual booking." />
          ) : (
            filtered.map((b) => (
              <Card key={b.id} onPress={() => navigation.navigate('BookingDetail', { id: b.id })} style={{ marginBottom: 10 }}>
                <View style={styles.rowBetween}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: tokens.mutedFg, flex: 1, minWidth: 0 }} numberOfLines={1}>
                    {b.ref}
                  </Text>
                  <StatusPill status={b.status} />
                </View>
              <Text style={{ fontSize: 16, fontWeight: '800', color: tokens.fg, marginTop: 4 }}>{b.customerName}</Text>
              <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }}>
                {fmtDate(b.date)} · {fmtTime(b.time)} · {b.mode}
              </Text>
              <Text style={{ fontSize: 13, color: tokens.fg, marginTop: 4 }}>{b.services.map((s) => s.name).join(', ')}</Text>

              <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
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
          <Card style={{ marginBottom: 12 }}>
          <View style={styles.rowBetween}>
            <StatusPill status={b.status} />
            <Money amount={total} style={{ fontSize: 18 }} />
          </View>
          <Text style={{ fontSize: 15, fontWeight: '800', color: tokens.fg, marginTop: 8 }}>{b.customerName}</Text>
          <Text style={{ fontSize: 13, color: tokens.mutedFg }}>{b.customerPhone}</Text>
          <Text style={{ fontSize: 13, color: tokens.fg, marginTop: 6 }}>
            {fmtDate(b.date)} · {fmtTime(b.time)} ({b.durationMin} min) · {b.mode}
          </Text>
          {b.addressNote ? <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 4 }}>{b.addressNote}</Text> : null}
          {b.notes ? <Text style={{ fontSize: 12, color: tokens.primary, marginTop: 6 }}>Notes: {b.notes}</Text> : null}
        </Card>

        <Card style={{ marginBottom: 14 }}>
          <Text style={[styles.secTitle, { color: tokens.fg }]}>Services & Payment</Text>
          {b.services.map((s, i) => (
            <View key={i} style={[styles.rowBetween, { paddingVertical: 2 }]}>
              <Text style={{ color: tokens.fg, fontSize: 13, flex: 1, minWidth: 0 }} numberOfLines={1}>
                {s.name}
              </Text>
              <Money amount={s.price} />
            </View>
          ))}
          <View style={[styles.rowBetween, { borderTopWidth: 1, borderTopColor: tokens.border, marginTop: 8, paddingTop: 8 }]}>
            <Text style={{ color: tokens.mutedFg, flex: 1, minWidth: 0 }}>Paid / Balance Due</Text>
            <Text style={{ fontWeight: '800', color: tokens.fg }}>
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
          <GradCard style={{ marginBottom: 14 }}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ color: '#F2E2B8', fontSize: 11, fontWeight: '800' }}>COUNTER STATUS: {status}</Text>
                <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '800', marginTop: 4 }} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
                  {queue?.waitingCount ?? 0} Waiting · {queue?.servedCount ?? 0} Served
                </Text>
              </View>
              <PrimaryButton title="Call Next" onPress={() => void queueAction('call-next')} />
            </View>
          </GradCard>

          {(queue?.nowServing?.length ?? 0) > 0 && (
            <View style={{ marginBottom: 16 }}>
              <Text style={[styles.secTitle, { color: tokens.fg }]}>In Chair / Called</Text>
              {queue!.nowServing.map((e) => (
                <Card key={e.id} style={{ marginBottom: 8 }}>
                  <View style={styles.rowBetween}>
                    <Text style={{ fontSize: 18, fontWeight: '800', color: tokens.primary, flex: 1, minWidth: 0 }} numberOfLines={1}>
                      #{e.tokenNumber} · {e.customerName}
                    </Text>
                    <StatusPill status={e.status} tone={QUEUE_STATUS_HEX[e.status]} />
                  </View>
                  <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }}>{e.serviceName}</Text>
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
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
              <Card key={e.id} style={{ marginBottom: 8 }}>
                <View style={styles.rowBetween}>
                  <Text style={{ fontWeight: '800', fontSize: 15, color: tokens.fg, flex: 1, minWidth: 0 }} numberOfLines={1}>
                    #{e.tokenNumber} · {e.customerName}
                  </Text>
                  <Text style={{ fontSize: 12, color: tokens.mutedFg }}>~{e.etaMin ?? 10}m</Text>
                </View>
                <Text style={{ fontSize: 12, color: tokens.mutedFg }}>{e.serviceName}</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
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
  const [blockOpen, setBlockOpen] = React.useState(false);
  const [bDate, setBDate] = React.useState(todayStr());
  const [reason, setReason] = React.useState('Personal break');

  React.useEffect(() => {
    void loadCalendar(month);
  }, [month, loadCalendar]);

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
            <OutlineButton title="Block Time" onPress={() => setBlockOpen(true)} style={{ paddingVertical: 6, paddingHorizontal: 10 }} />
          </View>
          <View style={[styles.rowBetween, { marginTop: 10 }]}>
            <Pressable onPress={() => shiftMonth(-1)} style={{ padding: 4 }}>
              <ChevronLeft size={20} color={tokens.fg} />
            </Pressable>
            <Text style={{ fontWeight: '800', fontSize: 15, color: tokens.fg }}>{month}</Text>
            <Pressable onPress={() => shiftMonth(1)} style={{ padding: 4 }}>
              <ChevronRight size={20} color={tokens.fg} />
            </Pressable>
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
          {calendar.filter((d) => d.bookings.length > 0 || d.blocks.length > 0).length === 0 ? (
            <EmptyState icon="Calendar" title="No bookings or blocks this month" body="Confirmed slots and custom time blocks appear here." />
          ) : (
            calendar
              .filter((d) => d.bookings.length > 0 || d.blocks.length > 0)
              .map((day) => (
                <Card key={day.date} style={{ marginBottom: 10 }}>
                  <Text style={{ fontWeight: '800', color: tokens.primary, marginBottom: 6 }}>{fmtDate(day.date, { long: true })}</Text>
                  {day.bookings.map((bk) => (
                    <Pressable key={bk.id} onPress={() => navigation.navigate('BookingDetail', { id: bk.id })} style={{ paddingVertical: 5 }}>
                      <Text style={{ fontWeight: '700', color: tokens.fg }}>
                        {fmtTime(bk.time)} · {bk.customerName} ({bk.status})
                      </Text>
                      <Text style={{ fontSize: 12, color: tokens.mutedFg }}>{bk.services}</Text>
                    </Pressable>
                  ))}
                  {day.blocks.map((bl) => (
                    <View key={bl.id} style={[styles.rowBetween, { marginTop: 6, paddingTop: 6, borderTopWidth: 1, borderTopColor: tokens.border }]}>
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
  dashBrand: { fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  dashTitle: { fontSize: 22, fontWeight: '800' },
  bellBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -2, right: -2, minWidth: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  badgeTxt: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  kpiRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.18)' },
  kpiRowCompact: { flexWrap: 'wrap' },
  kpiCell: { flex: 1, minWidth: 0, alignItems: 'center' },
  kpiCellCompact: { flex: 0, flexBasis: '46%', flexGrow: 1, paddingVertical: 4 },
  kpiVal: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  kpiLbl: { color: 'rgba(255,255,255,0.75)', fontSize: 11, marginTop: 2 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  secTitle: { fontSize: 16, fontWeight: '800', marginBottom: 8 },
  tabHeader: { paddingBottom: 12, borderBottomWidth: 1 },
  pageTitle: { fontSize: 22, fontWeight: '800' },
});
