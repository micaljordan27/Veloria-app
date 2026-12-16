import * as React from 'react';
import { Image, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ArrowDownLeft, ArrowUpRight, Award, CheckCircle2, Clock, Crown, MessageSquare, Package, Send, ShieldCheck, Sparkles, Ticket, Users, Wallet } from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { SERIF_FONT } from '../../config/theme';
import {
  Avatar,
  BottomSheet,
  Card,
  Chip,
  ConfirmDialog,
  DetailSheetSkeleton,
  EmptyState,
  FadeInView,
  GradCard,
  GroupedList,
  ListRow,
  Money,
  OutlineButton,
  PressableScale,
  PrimaryButton,
  PulseDot,
  ResponsiveContainer,
  ScreenHeader,
  StatusPill,
  TextField,
} from '../../components/ui';
import { PaymentModal } from '../../components/shared/PaymentModal';
import {
  CONSULTATION_TYPE_META,
  GROUP_OCCASION_META,
  GROUP_PAYMENT_MODE_META,
  MEETING_MODE_META,
  QUEUE_STATUS_HEX,
  TIER_HEX,
  WALLET_TX_META,
} from '../../config/constants';
import { api } from '../../services/apiClient';
import { fmtDate, fmtTime, money, timeAgo, todayStr, addDaysStr } from '../../services/format';
import { useCustomerStore, useUiStore } from '../../store';
import { KEYBOARD_BEHAVIOR, useImageUpload, useResponsiveLayout } from '../../hooks';
import type { CustomerStackParamList } from '../../types/navigation';

type Nav = NativeStackNavigationProp<CustomerStackParamList>;

export function PackagesListScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<CustomerStackParamList, 'PackagesList'>>();
  const artistPackages = useCustomerStore((s) => s.artistPackages);
  const loadArtistPackages = useCustomerStore((s) => s.loadArtistPackages);
  const boot = useCustomerStore((s) => s.boot);

  const [selectedArtistId, setSelectedArtistId] = React.useState(params?.artistId ?? boot?.featured[0]?.id ?? '');

  React.useEffect(() => {
    if (selectedArtistId) void loadArtistPackages(selectedArtistId);
  }, [selectedArtistId, loadArtistPackages]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Packages & Bundles" onBack={() => navigation.goBack()} />
      {!params?.artistId && (boot?.featured?.length ?? 0) > 0 && (
        <View style={{ width: '100%', maxWidth: layout.contentMaxWidth, alignSelf: 'center' }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ flexGrow: 0 }}
            contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, paddingVertical: 10, gap: 8, alignItems: 'center' }}
          >
            {boot!.featured.map((a) => (
              <Chip key={a.id} label={a.businessName} active={selectedArtistId === a.id} onPress={() => setSelectedArtistId(a.id)} />
            ))}
          </ScrollView>
        </View>
      )}
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer>
          {artistPackages.length === 0 ? (
            <EmptyState icon="Package" title="No packages available" body="Select another studio or book individual services." />
          ) : (
            artistPackages.map((pkg, idx) => (
              <FadeInView key={pkg.id} delay={Math.min(idx * 45, 200)}>
                <Card tone="elevated" onPress={() => navigation.navigate('PackageDetail', { id: pkg.id })} style={{ marginBottom: 14, borderRadius: 20 }}>
                  <View style={styles.rowBetween}>
                    <View style={[styles.catBadge, { backgroundColor: tokens.tintA }]}>
                      <Package size={12} color={tokens.goldInk} />
                      <Text style={{ fontSize: 10.5, fontWeight: '800', color: tokens.goldInk, letterSpacing: 0.6 }}>{pkg.category}</Text>
                    </View>
                    <Money amount={pkg.price} style={{ fontSize: 18 }} />
                  </View>
                  <Text style={{ fontFamily: SERIF_FONT, fontSize: 19, fontWeight: '700', color: tokens.fg, marginTop: 10 }}>{pkg.name}</Text>
                  <Text style={{ fontSize: 13, color: tokens.mutedFg, marginTop: 4, lineHeight: 19 }}>{pkg.description}</Text>
                  <View style={[styles.pkgFooter, { borderTopColor: tokens.border }]}>
                    <Text style={{ fontSize: 12, color: tokens.primary, fontWeight: '700' }}>
                      {pkg.services.length} curated services
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Clock size={12} color={tokens.mutedFg} />
                      <Text style={{ fontSize: 12, color: tokens.mutedFg, fontWeight: '600' }}>{pkg.durationMin} min</Text>
                    </View>
                  </View>
                </Card>
              </FadeInView>
            ))
          )}
        </ResponsiveContainer>
      </ScrollView>
    </View>
  );
}

export function PackageDetailScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<CustomerStackParamList, 'PackageDetail'>>();
  const pkg = useCustomerStore((s) => s.packageDetail);
  const loadPackage = useCustomerStore((s) => s.loadPackage);
  const bookPackage = useCustomerStore((s) => s.bookPackage);

  const [date, setDate] = React.useState(addDaysStr(todayStr(), 1));
  const [time, setTime] = React.useState('11:00');
  const [notes, setNotes] = React.useState('');
  const [bookingOpen, setBookingOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    void loadPackage(params.id);
  }, [params.id, loadPackage]);

  if (!pkg) {
    return (
      <View style={{ flex: 1, backgroundColor: tokens.bg }}>
        <ScreenHeader title="Package" onBack={() => navigation.goBack()} />
        <DetailSheetSkeleton blocks={3} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title={pkg.name} subtitle={pkg.artist?.businessName} onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer>
          <GradCard style={{ marginBottom: 16, borderRadius: 24, padding: 20 }}>
            <Text style={{ color: '#FFE8F1', fontSize: 10.5, fontWeight: '800', letterSpacing: 1.2 }}>{pkg.category}</Text>
            <Text style={{ fontFamily: SERIF_FONT, color: '#FFFFFF', fontSize: 24, fontWeight: '700', marginTop: 6 }}>{pkg.name}</Text>
            <Text style={{ color: 'rgba(255,255,255,0.86)', fontSize: 13.5, marginTop: 6, lineHeight: 20 }}>{pkg.description}</Text>
            <View style={[styles.rowBetween, { marginTop: 16, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255,255,255,0.22)' }]}>
              <Money amount={pkg.price} style={{ color: '#FFFFFF', fontSize: 24 }} />
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <Clock size={13} color="#E6B454" />
                <Text style={{ color: '#FFE8F1', fontWeight: '700', fontSize: 13 }}>{pkg.durationMin} min</Text>
              </View>
            </View>
          </GradCard>

          <Card tone="elevated" style={{ marginBottom: 16, borderRadius: 20 }}>
            <Text style={[styles.secTitle, { color: tokens.fg }]}>Included Rituals ({pkg.services.length})</Text>
            {pkg.services.map((s, i) => (
              <View
                key={i}
                style={[
                  styles.rowBetween,
                  { paddingVertical: 10 },
                  i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: tokens.border },
                ]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
                  <CheckCircle2 size={15} color={tokens.goldInk} />
                  <Text style={{ color: tokens.fg, fontSize: 14, fontWeight: '600', flex: 1, minWidth: 0 }} numberOfLines={1}>
                    {s.name}
                  </Text>
                </View>
                <Text style={{ color: tokens.mutedFg, fontSize: 12, fontWeight: '600' }}>{s.durationMin} min</Text>
              </View>
            ))}
          </Card>

          <PrimaryButton title="Book This Package" onPress={() => setBookingOpen(true)} />
        </ResponsiveContainer>
      </ScrollView>

      <BottomSheet visible={bookingOpen} onClose={() => setBookingOpen(false)} title="Schedule Package">
        <TextField label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
        <TextField label="Preferred Time (HH:mm)" value={time} onChangeText={setTime} />
        <TextField label="Notes (optional)" value={notes} onChangeText={setNotes} multiline />
        <PrimaryButton
          title="Confirm Package Booking"
          loading={busy}
          onPress={async () => {
            setBusy(true);
            try {
              const bk = await bookPackage({ packageId: pkg.id, artistId: pkg.artistId, date, time, notes });
              setBookingOpen(false);
              useUiStore.getState().toast(`Package booking ${bk.ref} requested!`, 'success');
              navigation.navigate('CustomerTabs', { screen: 'AppointmentsTab' });
            } catch (e) {
              useUiStore.getState().toast(e instanceof Error ? e.message : 'Booking failed', 'error');
            } finally {
              setBusy(false);
            }
          }}
        />
      </BottomSheet>
    </View>
  );
}

export function GroupsListScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const groups = useCustomerStore((s) => s.groups);
  const loadGroups = useCustomerStore((s) => s.loadGroups);

  React.useEffect(() => {
    void loadGroups();
  }, [loadGroups]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader
        title="Group Visits"
        onBack={() => navigation.goBack()}
        right={<OutlineButton title="Plan New" onPress={() => navigation.navigate('GroupNew')} style={{ paddingVertical: 5, paddingHorizontal: 10 }} />}
      />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer>
          {groups.length === 0 ? (
            <EmptyState
              icon="Users"
              title="No group bookings yet"
              body="Coordinate bridal parties, friends outings, or corporate wellness visits."
              actionLabel="Plan Group Visit"
              onAction={() => navigation.navigate('GroupNew')}
            />
          ) : (
            groups.map((g) => (
              <Card key={g.id} onPress={() => navigation.navigate('GroupDetail', { id: g.id })} style={{ marginBottom: 12 }}>
                <View style={styles.rowBetween}>
                  <Text style={{ fontWeight: '800', color: tokens.fg, flex: 1, minWidth: 0 }} numberOfLines={1}>
                    {g.ref} · {GROUP_OCCASION_META[g.occasion]?.label ?? g.occasion}
                  </Text>
                  <StatusPill status={g.status} />
                </View>
                <Text style={{ fontSize: 13, color: tokens.mutedFg, marginTop: 4 }}>
                  {g.artist?.businessName} · {fmtDate(g.date)} at {fmtTime(g.time)} · {g.participants} guests
                </Text>
                {g.totalQuoted != null && (
                  <View style={{ marginTop: 8 }}>
                    <Money amount={g.totalQuoted} />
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

export function GroupNewScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<CustomerStackParamList, 'GroupNew'>>();
  const boot = useCustomerStore((s) => s.boot);
  const detail = useCustomerStore((s) => s.artistDetail);
  const loadArtist = useCustomerStore((s) => s.loadArtist);
  const createGroup = useCustomerStore((s) => s.createGroup);

  const [artistId, setArtistId] = React.useState(params?.artistId ?? boot?.featured[0]?.id ?? '');
  const [occasion, setOccasion] = React.useState('FRIENDS');
  const [paymentMode, setPaymentMode] = React.useState('ORGANIZER');
  const [date, setDate] = React.useState(addDaysStr(todayStr(), 2));
  const [time, setTime] = React.useState('12:00');
  const [guests, setGuests] = React.useState(2);
  const [notes, setNotes] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (artistId) void loadArtist(artistId);
  }, [artistId, loadArtist]);

  const firstServiceId = detail?.services[0]?.id;

  const submit = async () => {
    if (!artistId || !firstServiceId) {
      useUiStore.getState().toast('Pick a studio with active services', 'error');
      return;
    }
    setBusy(true);
    try {
      const children = Array.from({ length: guests }, (_, i) => ({
        participantLabel: `Guest ${i + 1}`,
        serviceIds: [firstServiceId],
      }));
      const grp = await createGroup({ artistId, occasion, date, time, participants: guests, paymentMode, notes, children });
      useUiStore.getState().toast(`Group ${grp.ref} created!`, 'success');
      navigation.replace('GroupDetail', { id: grp.id });
    } catch (e) {
      useUiStore.getState().toast(e instanceof Error ? e.message : 'Could not create group', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Plan Group Visit" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={KEYBOARD_BEHAVIOR}>
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ResponsiveContainer maxWidth={layout.formMaxWidth}>
            <Text style={[styles.secTitle, { color: tokens.fg }]}>Studio</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 14, marginHorizontal: -layout.horizontalPadding }}
              contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 8 }}
            >
              {(boot?.featured ?? []).map((a) => (
                <Chip key={a.id} label={a.businessName} active={artistId === a.id} onPress={() => setArtistId(a.id)} />
              ))}
            </ScrollView>

            <Text style={[styles.secTitle, { color: tokens.fg }]}>Occasion</Text>
            <View style={styles.chipsRow}>
              {Object.entries(GROUP_OCCASION_META).map(([k, v]) => (
                <Chip key={k} label={v.label} active={occasion === k} onPress={() => setOccasion(k)} />
              ))}
            </View>

            <Text style={[styles.secTitle, { color: tokens.fg, marginTop: 14 }]}>Payment Mode</Text>
            <View style={styles.chipsRow}>
              {Object.entries(GROUP_PAYMENT_MODE_META).map(([k, v]) => (
                <Chip key={k} label={v.label} active={paymentMode === k} onPress={() => setPaymentMode(k)} />
              ))}
            </View>

            <Card style={{ marginTop: 14 }}>
              <TextField label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
              <TextField label="Start Time (HH:mm)" value={time} onChangeText={setTime} />
              <TextField label="Number of Guests" value={String(guests)} onChangeText={(v) => setGuests(Math.max(2, Number(v) || 2))} keyboardType="number-pad" />
              <TextField label="Group Notes" value={notes} onChangeText={setNotes} multiline placeholder="Bride squad / color theme / timing notes…" />
              <PrimaryButton title="Create Group Booking" onPress={submit} loading={busy} />
            </Card>
          </ResponsiveContainer>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

export function GroupDetailScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<CustomerStackParamList, 'GroupDetail'>>();
  const group = useCustomerStore((s) => s.group);
  const loadGroup = useCustomerStore((s) => s.loadGroup);
  const cancelGroup = useCustomerStore((s) => s.cancelGroup);

  React.useEffect(() => {
    void loadGroup(params.id);
  }, [params.id, loadGroup]);

  if (!group) {
    return (
      <View style={{ flex: 1, backgroundColor: tokens.bg }}>
        <ScreenHeader title="Group Visit" onBack={() => navigation.goBack()} />
        <DetailSheetSkeleton blocks={3} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title={group.ref} subtitle={group.artist?.businessName} onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer>
          <Card style={{ marginBottom: 12 }}>
            <View style={styles.rowBetween}>
              <Text style={{ fontWeight: '800', fontSize: 16, color: tokens.fg, flex: 1, minWidth: 0 }} numberOfLines={1}>
                {GROUP_OCCASION_META[group.occasion]?.label}
              </Text>
              <StatusPill status={group.status} />
            </View>
            <Text style={{ fontSize: 13, color: tokens.mutedFg, marginTop: 4 }}>
              {fmtDate(group.date)} · {fmtTime(group.time)} · {group.participants} guests
            </Text>
          </Card>

          {group.children.map((c) => (
            <Card key={c.id} style={{ marginBottom: 8 }}>
              <View style={styles.rowBetween}>
                <Text style={{ fontWeight: '700', color: tokens.fg, flex: 1, minWidth: 0 }} numberOfLines={1}>
                  {c.participantLabel ?? c.ref}
                </Text>
                <StatusPill status={c.status} />
              </View>
              <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 4 }}>
                {c.services.map((s) => s.name).join(', ')} · {fmtTime(c.time)}
              </Text>
            </Card>
          ))}

          {group.status !== 'CANCELLED' && (
            <OutlineButton
              title="Cancel Group Visit"
              tone="danger"
              onPress={() => void cancelGroup(group.id, 'Group cancelled')}
              style={{ marginTop: 12 }}
            />
          )}
        </ResponsiveContainer>
      </ScrollView>
    </View>
  );
}

export function QueueJoinScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<CustomerStackParamList, 'QueueJoin'>>();
  const detail = useCustomerStore((s) => s.artistDetail);
  const loadArtist = useCustomerStore((s) => s.loadArtist);
  const snap = useCustomerStore((s) => s.queueSnapshot);
  const loadQueueSnapshot = useCustomerStore((s) => s.loadQueueSnapshot);
  const joinQueue = useCustomerStore((s) => s.joinQueue);

  const [serviceId, setServiceId] = React.useState<string | undefined>();
  const [notes, setNotes] = React.useState('');
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    void loadArtist(params.artistId);
    void loadQueueSnapshot(params.artistId);
  }, [params.artistId, loadArtist, loadQueueSnapshot]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Join Walk-In Queue" subtitle={detail?.businessName} onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={KEYBOARD_BEHAVIOR}>
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ResponsiveContainer maxWidth={layout.formMaxWidth}>
            <GradCard style={{ marginBottom: 16, borderRadius: 24, padding: 20 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <PulseDot color={snap?.status === 'OPEN' ? '#22C55E' : '#F59E0B'} size={7} />
                <Text style={{ color: '#FFE8F1', fontSize: 10.5, fontWeight: '800', letterSpacing: 1.2 }}>
                  LIVE QUEUE · {snap?.status ?? 'CHECKING'}
                </Text>
              </View>
              <Text style={{ fontFamily: SERIF_FONT, color: '#FFFFFF', fontSize: 25, fontWeight: '700', marginTop: 8 }}>
                {snap?.waitingCount ?? 0} Guests Waiting
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.84)', fontSize: 13, marginTop: 4 }}>
                Estimated wait time: ~{snap?.estNextWaitMin ?? 15} min
              </Text>
            </GradCard>

            {detail && (
              <Card>
                <Text style={[styles.secTitle, { color: tokens.fg }]}>Select Service (optional)</Text>
                <View style={styles.chipsRow}>
                  {detail.services.map((sv) => (
                    <Chip
                      key={sv.id}
                      label={`${sv.name} (${sv.durationMin}m)`}
                      active={serviceId === sv.id}
                      onPress={() => setServiceId(serviceId === sv.id ? undefined : sv.id)}
                    />
                  ))}
                </View>
                <TextField label="Notes" value={notes} onChangeText={setNotes} placeholder="Stylist preference or note…" containerStyle={{ marginTop: 12 }} />
                <PrimaryButton
                  title="Get Live Token"
                  loading={busy}
                  onPress={async () => {
                    setBusy(true);
                    try {
                      const res = await joinQueue(params.artistId, { serviceId, notes });
                      useUiStore.getState().toast(`Token #${res.tokenNumber} issued!`, 'success');
                      navigation.replace('QueueStatus', { artistId: params.artistId });
                    } catch (e) {
                      useUiStore.getState().toast(e instanceof Error ? e.message : 'Could not join queue', 'error');
                    } finally {
                      setBusy(false);
                    }
                  }}
                />
              </Card>
            )}
          </ResponsiveContainer>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

export function QueueStatusScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<CustomerStackParamList, 'QueueStatus'>>();
  const tickets = useCustomerStore((s) => s.myQueueTickets);
  const loadMyQueueTickets = useCustomerStore((s) => s.loadMyQueueTickets);
  const leaveQueue = useCustomerStore((s) => s.leaveQueue);
  const [leaveTargetId, setLeaveTargetId] = React.useState<string | null>(null);

  React.useEffect(() => {
    void loadMyQueueTickets();
  }, [loadMyQueueTickets]);

  const list = params?.artistId ? tickets.filter((t) => t.artistId === params.artistId) : tickets;

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Live Queue Tokens" onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer>
          {list.length === 0 ? (
            <EmptyState icon="Ticket" title="No active queue tokens" body="Join a walk-in queue from any salon profile." />
          ) : (
            list.map((tk, idx) => (
              <FadeInView key={tk.id} delay={Math.min(idx * 50, 200)}>
                <GradCard style={{ marginBottom: 14, borderRadius: 24, padding: 20 }}>
                  <View style={styles.rowBetween}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <PulseDot color={tk.status === 'CALLED' || tk.status === 'SERVING' ? '#22C55E' : '#E6B454'} size={7} />
                      <Text style={{ color: '#FFE8F1', fontSize: 10.5, fontWeight: '800', letterSpacing: 1 }}>LIVE PASS</Text>
                    </View>
                    <StatusPill status={tk.status} tone={QUEUE_STATUS_HEX[tk.status]} />
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 10, marginTop: 12 }}>
                    <Text style={{ fontFamily: SERIF_FONT, fontSize: 34, fontWeight: '700', color: '#FFFFFF' }}>
                      #{tk.tokenNumber}
                    </Text>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={{ fontSize: 16, fontWeight: '800', color: '#FFFFFF' }} numberOfLines={1}>{tk.artistName}</Text>
                      <Text style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.82)', marginTop: 2 }} numberOfLines={1}>
                        {tk.serviceName}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.queueStatsRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: 'rgba(255,255,255,0.68)', fontSize: 10, fontWeight: '700' }}>POSITION</Text>
                      <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '800', marginTop: 2 }}>
                        {tk.position ? `#${tk.position} in line` : 'Next up'}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: 'rgba(255,255,255,0.68)', fontSize: 10, fontWeight: '700' }}>EST. WAIT</Text>
                      <Text style={{ color: '#E6B454', fontSize: 16, fontWeight: '800', marginTop: 2 }}>
                        ~{tk.etaMin ?? 10} min
                      </Text>
                    </View>
                  </View>

                  {['WAITING', 'CALLED'].includes(tk.status) && (
                    <OutlineButton
                      title="Leave Queue"
                      tone="danger"
                      onPress={() => setLeaveTargetId(tk.id)}
                      style={{ marginTop: 14 }}
                    />
                  )}
                </GradCard>
              </FadeInView>
            ))
          )}
        </ResponsiveContainer>
      </ScrollView>
      <ConfirmDialog
        visible={!!leaveTargetId}
        title="Leave walk-in queue?"
        message="You will lose your current queue spot and need a new token to rejoin."
        confirmLabel="Leave Queue"
        destructive
        onCancel={() => setLeaveTargetId(null)}
        onConfirm={() => {
          if (leaveTargetId) void leaveQueue(leaveTargetId);
          setLeaveTargetId(null);
        }}
      />
    </View>
  );
}

export function ConsultationsListScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const consultations = useCustomerStore((s) => s.consultations);
  const loadConsultations = useCustomerStore((s) => s.loadConsultations);

  React.useEffect(() => {
    void loadConsultations();
  }, [loadConsultations]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader
        title="Consultations"
        onBack={() => navigation.goBack()}
        right={<OutlineButton title="New" onPress={() => navigation.navigate('ConsultationNew')} style={{ paddingVertical: 5, paddingHorizontal: 10 }} />}
      />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer>
          {consultations.length === 0 ? (
            <EmptyState
              icon="MessageSquare"
              title="No consultations yet"
              body="Discuss bridal glam, hair color, or skin goals with a pro before booking."
              actionLabel="Book Consultation"
              onAction={() => navigation.navigate('ConsultationNew')}
            />
          ) : (
            consultations.map((c) => (
              <Card key={c.id} onPress={() => navigation.navigate('ConsultationDetail', { id: c.id })} style={{ marginBottom: 12 }}>
                <View style={styles.rowBetween}>
                  <Text style={{ fontWeight: '800', color: tokens.fg, flex: 1, minWidth: 0 }} numberOfLines={1}>
                    {c.ref}
                  </Text>
                  <StatusPill status={c.status} />
                </View>
                <Text style={{ fontSize: 14, fontWeight: '700', color: tokens.fg, marginTop: 4 }}>{c.artist?.businessName}</Text>
                <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }} numberOfLines={2}>
                  {c.requirements}
                </Text>
              </Card>
            ))
          )}
        </ResponsiveContainer>
      </ScrollView>
    </View>
  );
}

export function ConsultationNewScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<CustomerStackParamList, 'ConsultationNew'>>();
  const boot = useCustomerStore((s) => s.boot);
  const createConsultation = useCustomerStore((s) => s.createConsultation);
  const { pickAndUpload, uploading } = useImageUpload('consultation');

  const [artistId, setArtistId] = React.useState(params?.artistId ?? boot?.featured[0]?.id ?? '');
  const [type, setType] = React.useState('BRIDAL_MAKEUP');
  const [meetingMode, setMeetingMode] = React.useState('VIDEO');
  const [requirements, setRequirements] = React.useState('');
  const [refImages, setRefImages] = React.useState<string[]>([]);
  const [busy, setBusy] = React.useState(false);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="New Consultation" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={KEYBOARD_BEHAVIOR}>
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ResponsiveContainer maxWidth={layout.formMaxWidth}>
            <Text style={[styles.secTitle, { color: tokens.fg }]}>Topic</Text>
        <View style={styles.chipsRow}>
          {Object.entries(CONSULTATION_TYPE_META).map(([k, v]) => (
            <Chip key={k} label={v.label} active={type === k} onPress={() => setType(k)} />
          ))}
        </View>

        <Text style={[styles.secTitle, { color: tokens.fg, marginTop: 14 }]}>Session Mode</Text>
        <View style={styles.chipsRow}>
          {Object.entries(MEETING_MODE_META).map(([k, v]) => (
            <Chip key={k} label={v.label} active={meetingMode === k} onPress={() => setMeetingMode(k)} />
          ))}
        </View>

        <Card style={{ marginTop: 14 }}>
          <TextField label="Describe your goals" value={requirements} onChangeText={setRequirements} multiline placeholder="Skin tone, event date, hair history, desired look…" />
          <OutlineButton
            title={uploading ? 'Uploading…' : `Attach Reference Photo (${refImages.length})`}
            icon="Camera"
            onPress={async () => {
              const url = await pickAndUpload();
              if (url) setRefImages((prev) => [...prev, url]);
            }}
            style={{ marginBottom: 12 }}
          />
          <PrimaryButton
            title="Submit Request"
            loading={busy}
            onPress={async () => {
              if (!artistId || !requirements.trim()) {
                useUiStore.getState().toast('Describe your requirements first', 'error');
                return;
              }
              setBusy(true);
              try {
                const c = await createConsultation({ artistId, type, consultationType: 'FREE', meetingMode, requirements, refImages });
                navigation.replace('ConsultationDetail', { id: c.id });
              } catch (e) {
                useUiStore.getState().toast(e instanceof Error ? e.message : 'Request failed', 'error');
              } finally {
                setBusy(false);
              }
            }}
          />
        </Card>
          </ResponsiveContainer>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

export function ConsultationDetailScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const scrollRef = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const { params } = useRoute<RouteProp<CustomerStackParamList, 'ConsultationDetail'>>();
  const c = useCustomerStore((s) => s.consultation);
  const loadConsultation = useCustomerStore((s) => s.loadConsultation);
  const sendMessage = useCustomerStore((s) => s.sendConsultationMessage);
  const payFee = useCustomerStore((s) => s.payConsultationFee);

  const [msg, setMsg] = React.useState('');
  const [payOpen, setPayOpen] = React.useState(false);

  React.useEffect(() => {
    void loadConsultation(params.id);
  }, [params.id, loadConsultation]);

  if (!c) {
    return (
      <View style={{ flex: 1, backgroundColor: tokens.bg }}>
        <ScreenHeader title="Consultation" onBack={() => navigation.goBack()} />
        <DetailSheetSkeleton blocks={3} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title={c.ref} subtitle={c.artist?.businessName} onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={KEYBOARD_BEHAVIOR}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[
            styles.scroll,
            { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ResponsiveContainer maxWidth={layout.formMaxWidth}>
            <Card tone="elevated" style={{ marginBottom: 14, borderRadius: 20 }}>
              <View style={styles.rowBetween}>
                <StatusPill status={c.status} />
                {c.fee > 0 && !c.feePaid && <PrimaryButton title={`Pay Fee ${money(c.fee)}`} onPress={() => setPayOpen(true)} />}
              </View>
              <Text style={{ fontSize: 11, fontWeight: '800', color: tokens.mutedFg, letterSpacing: 0.8, marginTop: 12 }}>REQUIREMENTS</Text>
              <Text style={{ fontSize: 13.5, color: tokens.fg, marginTop: 4, lineHeight: 20 }}>{c.requirements}</Text>
            </Card>

            {(c.messages ?? []).map((m) => (
              <View
                key={m.id}
                style={[
                  styles.msgBubble,
                  {
                    alignSelf: m.fromCustomer ? 'flex-end' : 'flex-start',
                    backgroundColor: m.fromCustomer ? tokens.primary : tokens.card,
                    borderColor: m.fromCustomer ? tokens.primary : tokens.border,
                    borderBottomRightRadius: m.fromCustomer ? 4 : 18,
                    borderBottomLeftRadius: m.fromCustomer ? 18 : 4,
                  },
                ]}
              >
                <Text style={{ color: m.fromCustomer ? tokens.primaryFg : tokens.fg, fontSize: 13.5, lineHeight: 19 }}>{m.text}</Text>
              </View>
            ))}
          </ResponsiveContainer>
        </ScrollView>

        <View
          style={[
            styles.chatInputBar,
            {
              backgroundColor: tokens.card,
              borderTopColor: tokens.border,
              paddingBottom: Math.max(layout.insets.bottom, 10),
              paddingLeft: layout.horizontalPadding,
              paddingRight: layout.horizontalPadding,
            },
          ]}
        >
          <ResponsiveContainer maxWidth={layout.formMaxWidth} style={styles.chatInputInner}>
            <TextField value={msg} onChangeText={setMsg} placeholder="Reply to artist…" containerStyle={{ flex: 1, marginBottom: 0 }} />
            <PressableScale
              onPress={async () => {
                if (!msg.trim()) return;
                await sendMessage(c.id, { text: msg.trim() });
                setMsg('');
                requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
              }}
              style={[styles.sendCircle, { backgroundColor: tokens.primary }]}
            >
              <Send size={16} color={tokens.primaryFg} />
            </PressableScale>
          </ResponsiveContainer>
        </View>
      </KeyboardAvoidingView>

      <PaymentModal
        visible={payOpen}
        onClose={() => setPayOpen(false)}
        title="Consultation Fee"
        amountDue={c.fee}
        onConfirm={(method, walletAmt) => payFee(c.id, method, walletAmt)}
      />
    </View>
  );
}

export function CustomDesignScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<CustomerStackParamList, 'CustomDesign'>>();
  const submitDesign = useCustomerStore((s) => s.submitDesign);
  const { pickAndUpload, uploading } = useImageUpload('portfolio');

  const [category, setCategory] = React.useState('nail_art');
  const [length, setLength] = React.useState('Medium');
  const [shape, setShape] = React.useState('Almond');
  const [instructions, setInstructions] = React.useState('');
  const [images, setImages] = React.useState<string[]>([]);
  const [busy, setBusy] = React.useState(false);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Custom Look Request" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={KEYBOARD_BEHAVIOR}>
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ResponsiveContainer maxWidth={layout.formMaxWidth}>
            <Card tone="elevated" style={{ borderRadius: 22 }}>
              <Text style={{ fontFamily: SERIF_FONT, fontSize: 19, fontWeight: '700', color: tokens.fg, marginBottom: 4 }}>
                Bespoke Atelier Brief
              </Text>
              <Text style={{ fontSize: 12.5, color: tokens.mutedFg, marginBottom: 14, lineHeight: 18 }}>
                Share exact styling specs and up to 3 moodboard references for custom quotes.
              </Text>
              <TextField label="Style / Category" value={category} onChangeText={setCategory} />
              <Text style={{ fontSize: 12, fontWeight: '700', color: tokens.mutedFg, marginBottom: 6 }}>Length</Text>
              <View style={[styles.chipsRow, { marginBottom: 12 }]}>
                {['Short', 'Medium', 'Long', 'Extra Long'].map((l) => (
                  <Chip key={l} label={l} active={length === l} onPress={() => setLength(l)} />
                ))}
              </View>
              <Text style={{ fontSize: 12, fontWeight: '700', color: tokens.mutedFg, marginBottom: 6 }}>Shape / Cut</Text>
              <View style={[styles.chipsRow, { marginBottom: 14 }]}>
                {['Almond', 'Coffin', 'Square', 'Round', 'Stiletto'].map((s) => (
                  <Chip key={s} label={s} active={shape === s} onPress={() => setShape(s)} />
                ))}
              </View>
              <TextField label="Design Instructions" value={instructions} onChangeText={setInstructions} multiline placeholder="Colors, stones, reference notes…" />
              {images.length > 0 && (
                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                  {images.map((uri, idx) => (
                    <Image key={idx} source={{ uri }} style={{ width: 64, height: 64, borderRadius: 12 }} />
                  ))}
                </View>
              )}
              <OutlineButton
                title={uploading ? 'Uploading…' : `Upload Inspiration (${images.length}/3)`}
                icon="Camera"
                onPress={async () => {
                  const url = await pickAndUpload();
                  if (url) setImages((prev) => [...prev, url].slice(0, 3));
                }}
                style={{ marginBottom: 12 }}
              />
              <PrimaryButton
                title="Submit Design Brief"
                loading={busy}
                onPress={async () => {
                  if (!instructions.trim()) {
                    useUiStore.getState().toast('Add design instructions', 'error');
                    return;
                  }
                  setBusy(true);
                  try {
                    await submitDesign({ artistId: params?.artistId, category, length, shape, instructions, images });
                    useUiStore.getState().toast('Custom design submitted!', 'success');
                    navigation.goBack();
                  } catch (e) {
                    useUiStore.getState().toast(e instanceof Error ? e.message : 'Submit failed', 'error');
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            </Card>
          </ResponsiveContainer>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

export function LoyaltyWalletScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<CustomerStackParamList, 'LoyaltyWallet'>>();
  const accounts = useCustomerStore((s) => s.loyaltyAccounts);
  const loadLoyalty = useCustomerStore((s) => s.loadLoyalty);
  const detail = useCustomerStore((s) => s.loyaltyDetail);
  const loadLoyaltyDetail = useCustomerStore((s) => s.loadLoyaltyDetail);
  const redeemReward = useCustomerStore((s) => s.redeemReward);

  const [selectedArtist, setSelectedArtist] = React.useState(params?.artistId ?? '');

  React.useEffect(() => {
    void loadLoyalty();
  }, [loadLoyalty]);

  React.useEffect(() => {
    const id = selectedArtist || accounts[0]?.artistId;
    if (id) void loadLoyaltyDetail(id);
  }, [selectedArtist, accounts, loadLoyaltyDetail]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Loyalty & Points" onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer>
          {accounts.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 14, marginHorizontal: -layout.horizontalPadding }}
              contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 8 }}
            >
              {accounts.map((acc) => (
                <Chip
                  key={acc.id}
                  label={`${acc.businessName ?? acc.programName} (${acc.balance} pts)`}
                  active={(selectedArtist || accounts[0]?.artistId) === acc.artistId}
                  onPress={() => setSelectedArtist(acc.artistId)}
                />
              ))}
            </ScrollView>
          )}

          {detail ? (
            <View>
              <GradCard style={{ marginBottom: 18, borderRadius: 24, padding: 20 }}>
                <View style={styles.rowBetween}>
                  <View style={styles.chipBadgeGold}>
                    <Award size={12} color="#E6B454" />
                    <Text style={{ color: '#FFE8F1', fontSize: 10, fontWeight: '800', letterSpacing: 1 }}>
                      {detail.program.name}
                    </Text>
                  </View>
                  <View style={styles.tierTagDark}>
                    <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>
                      {detail.account.tier?.name ?? 'Member'}
                    </Text>
                  </View>
                </View>
                <Text style={{ color: '#FFFFFF', fontSize: 32, fontWeight: '800', marginTop: 14, letterSpacing: -0.6 }}>
                  {detail.account.balance} <Text style={{ fontSize: 16, fontWeight: '600', color: 'rgba(255,255,255,0.75)' }}>pts</Text>
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.78)', fontSize: 12, marginTop: 4 }}>
                  Lifetime earned: {detail.account.lifetimeEarned} pts
                </Text>
              </GradCard>

              <Text style={[styles.secTitle, { color: tokens.fg }]}>Redeemable Rewards</Text>
              {detail.rewards.map((r) => (
                <Card key={r.id} tone="elevated" style={{ marginBottom: 10, borderRadius: 18 }}>
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
                      <Text style={{ fontWeight: '800', color: tokens.fg, fontSize: 15 }} numberOfLines={1}>
                        {r.name}
                      </Text>
                      <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 3 }}>{r.description}</Text>
                    </View>
                    <OutlineButton
                      title={`${r.cost} pts`}
                      disabled={!r.eligible}
                      tone="primary"
                      onPress={async () => {
                        const res = await redeemReward(detail.program.artistId, r.id);
                        useUiStore.getState().toast(res.redemption?.couponCode ? `Code: ${res.redemption.couponCode}` : 'Reward redeemed!', 'success');
                      }}
                    />
                  </View>
                </Card>
              ))}
            </View>
          ) : (
            <EmptyState icon="Award" title="No loyalty accounts yet" body="Complete a visit at a participating studio to start earning points." />
          )}
        </ResponsiveContainer>
      </ScrollView>
    </View>
  );
}

export function MembershipsScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const subs = useCustomerStore((s) => s.myMemberships);
  const loadMyMemberships = useCustomerStore((s) => s.loadMyMemberships);
  const renew = useCustomerStore((s) => s.renewMembership);
  const cancel = useCustomerStore((s) => s.cancelMembership);

  React.useEffect(() => {
    void loadMyMemberships();
  }, [loadMyMemberships]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="VIP Memberships" onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer>
          {subs.length === 0 ? (
            <EmptyState icon="Crown" title="No active memberships" body="Join a studio VIP plan from any artist's detail page for priority slots & discounts." />
          ) : (
            subs.map((sub) => {
              const tierColors = TIER_HEX[sub.planTier]?.grad ?? [tokens.deep, tokens.plum];
              return (
                <GradCard key={sub.id} colors={tierColors} style={{ marginBottom: 12 }}>
                  <View style={styles.rowBetween}>
                    <Text style={{ color: '#FFE8F1', fontSize: 11, fontWeight: '800', flex: 1, minWidth: 0 }} numberOfLines={1}>
                      {sub.planTier} · {sub.status}
                    </Text>
                    <Text style={{ color: '#FFFFFF', fontSize: 12 }}>{sub.discountPct}% OFF</Text>
                  </View>
                  <Text style={{ color: '#FFFFFF', fontSize: 19, fontWeight: '800', marginTop: 4 }}>{sub.planName}</Text>
                  <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 2 }}>
                    {sub.artistName} · Renews {fmtDate(sub.renewsAt)}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                    <OutlineButton title="Renew" onPress={() => void renew(sub.id)} style={{ flex: 1 }} />
                    {sub.status === 'ACTIVE' && (
                      <OutlineButton title="Cancel" onPress={() => void cancel(sub.id, 'No longer needed')} style={{ flex: 1 }} />
                    )}
                  </View>
                </GradCard>
              );
            })
          )}
        </ResponsiveContainer>
      </ScrollView>
    </View>
  );
}

export function WalletScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const wallet = useCustomerStore((s) => s.wallet);
  const feed = useCustomerStore((s) => s.walletFeed);
  const loadWallet = useCustomerStore((s) => s.loadWallet);
  const walletTopup = useCustomerStore((s) => s.walletTopup);

  const [amount, setAmount] = React.useState('1000');
  const [payOpen, setPayOpen] = React.useState(false);

  React.useEffect(() => {
    void loadWallet();
  }, [loadWallet]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="VELORIA Wallet" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={KEYBOARD_BEHAVIOR}>
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ResponsiveContainer maxWidth={layout.formMaxWidth}>
            <GradCard style={{ marginBottom: 16, borderRadius: 24, padding: 22 }}>
              <View style={styles.rowBetween}>
                <View style={styles.chipBadgeGold}>
                  <Wallet size={12} color="#E6B454" />
                  <Text style={{ color: '#FFE8F1', fontSize: 10, fontWeight: '800', letterSpacing: 1.3 }}>VELORIA PAY</Text>
                </View>
                <View style={styles.emvChip} />
              </View>
              <Text style={{ color: 'rgba(255,255,255,0.78)', fontSize: 11, fontWeight: '600', marginTop: 18 }}>
                Available Balance
              </Text>
              <Money amount={wallet?.balance ?? 0} style={{ color: '#FFFFFF', fontSize: 34, marginTop: 2 }} />
              <View style={styles.walletCardFooter}>
                <ShieldCheck size={13} color="#E6B454" />
                <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 11, fontWeight: '600' }}>
                  Instant checkout for bookings & shop orders
                </Text>
              </View>
            </GradCard>

        <Card tone="elevated" style={{ marginBottom: 18, borderRadius: 22 }}>
          <Text style={{ fontSize: 12, fontWeight: '800', color: tokens.mutedFg, letterSpacing: 0.7, marginBottom: 10 }}>
            QUICK TOP-UP
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            {[500, 1000, 2500].map((v) => (
              <Chip key={v} label={`+${money(v)}`} active={amount === String(v)} onPress={() => setAmount(String(v))} />
            ))}
          </View>
          <TextField label="Custom Amount" value={amount} onChangeText={setAmount} keyboardType="number-pad" />
          <PrimaryButton
            title={`Add ${money(Number(amount) || 0)} to Wallet`}
            onPress={() => {
              if ((Number(amount) || 0) < 100) {
                useUiStore.getState().toast('Minimum top-up is 100', 'error');
                return;
              }
              setPayOpen(true);
            }}
          />
        </Card>

        <GroupedList title="Recent Activity">
          {(feed?.transactions ?? []).length === 0 ? (
            <ListRow title="No transactions yet" subtitle="Wallet top-ups and settled bookings appear here." divider={false} />
          ) : (
            (feed?.transactions ?? []).map((tx, idx) => {
              const isCredit = tx.direction === 'CREDIT';
              const meta = WALLET_TX_META[tx.type] ?? { label: tx.type, sign: isCredit ? '+' : '−', bg: '#F3F4F6', text: tokens.fg };
              return (
                <ListRow
                  key={tx.id}
                  leading={
                    <View
                      style={[
                        styles.txIconWell,
                        { backgroundColor: isCredit ? 'rgba(22,163,74,0.12)' : tokens.muted },
                      ]}
                    >
                      {isCredit ? (
                        <ArrowDownLeft size={15} color="#16A34A" />
                      ) : (
                        <ArrowUpRight size={15} color={tokens.mutedFg} />
                      )}
                    </View>
                  }
                  title={meta.label}
                  subtitle={tx.description ?? timeAgo(tx.createdAt)}
                  divider={idx > 0}
                  right={
                    <Text style={{ fontWeight: '800', fontVariant: ['tabular-nums'], color: isCredit ? '#16A34A' : tokens.fg }}>
                      {meta.sign}
                      {money(tx.amount)}
                    </Text>
                  }
                />
              );
            })
          )}
        </GroupedList>
          </ResponsiveContainer>
        </ScrollView>
      </KeyboardAvoidingView>

      <PaymentModal
        visible={payOpen}
        onClose={() => setPayOpen(false)}
        title="Wallet Top-Up"
        amountDue={Number(amount) || 0}
        onConfirm={(method) => walletTopup(Number(amount) || 0, method)}
      />
    </View>
  );
}

export function ConciergeScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const scrollRef = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [convId, setConvId] = React.useState<string | null>(null);
  const [messages, setMessages] = React.useState<{ role: 'user' | 'assistant'; text: string }[]>([
    { role: 'assistant', text: 'Hi! Ask me to find nearby nail artists, hair stylists, available slots today, or explain studio policies.' },
  ]);
  const [input, setInput] = React.useState('');
  const [sending, setSending] = React.useState(false);

  const send = async (text: string) => {
    const clean = text.trim();
    if (!clean || sending) return;
    setMessages((prev) => [...prev, { role: 'user', text: clean }]);
    setInput('');
    setSending(true);
    try {
      const res = await api.post<{ conversationId?: string; message?: { content?: string }; reply?: string }>('/assistant/chat', {
        conversationId: convId,
        message: clean,
      });
      if (res.conversationId) setConvId(res.conversationId);
      const reply = res.message?.content ?? res.reply ?? 'Here are curated options for you.';
      setMessages((prev) => [...prev, { role: 'assistant', text: reply }]);
    } catch (e) {
      setMessages((prev) => [...prev, { role: 'assistant', text: e instanceof Error ? e.message : 'Concierge is temporarily unavailable.' }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="VELORIA Concierge AI" subtitle="Smart beauty & booking assistant" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={KEYBOARD_BEHAVIOR}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={[styles.scroll, { paddingHorizontal: layout.horizontalPadding, paddingBottom: 20 }]}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          showsVerticalScrollIndicator={false}
        >
          <ResponsiveContainer maxWidth={layout.formMaxWidth}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginHorizontal: -layout.horizontalPadding }}
              contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 8 }}
            >
              {['Best gel manicure nearby', 'Available slots today', 'Compare bridal packages'].map((p) => (
                <Chip key={p} label={p} onPress={() => void send(p)} />
              ))}
            </ScrollView>
            <View style={{ marginTop: 16 }}>
              {messages.map((m, idx) => {
                const isUser = m.role === 'user';
                return (
                  <View
                    key={idx}
                    style={[
                      styles.msgBubble,
                      {
                        alignSelf: isUser ? 'flex-end' : 'flex-start',
                        backgroundColor: isUser ? tokens.primary : tokens.card,
                        borderColor: isUser ? tokens.primary : tokens.border,
                        borderBottomRightRadius: isUser ? 4 : 18,
                        borderBottomLeftRadius: isUser ? 18 : 4,
                      },
                    ]}
                  >
                    {!isUser && (
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                        <Sparkles size={11} color={tokens.primary} />
                        <Text style={{ fontSize: 10, fontWeight: '800', color: tokens.primary, letterSpacing: 0.7 }}>CONCIERGE</Text>
                      </View>
                    )}
                    <Text style={{ color: isUser ? tokens.primaryFg : tokens.fg, fontSize: 13.5, lineHeight: 20 }}>{m.text}</Text>
                  </View>
                );
              })}
              {sending && (
                <View
                  style={[
                    styles.msgBubble,
                    { alignSelf: 'flex-start', backgroundColor: tokens.card, borderColor: tokens.border, borderBottomLeftRadius: 4 },
                  ]}
                >
                  <Text style={{ color: tokens.mutedFg, fontSize: 12, fontWeight: '600' }}>Concierge is thinking…</Text>
                </View>
              )}
            </View>
          </ResponsiveContainer>
        </ScrollView>
        <View
          style={[
            styles.chatInputBar,
            {
              backgroundColor: tokens.card,
              borderTopColor: tokens.border,
              paddingBottom: Math.max(layout.insets.bottom, 10),
              paddingLeft: layout.horizontalPadding,
              paddingRight: layout.horizontalPadding,
            },
          ]}
        >
          <ResponsiveContainer maxWidth={layout.formMaxWidth} style={styles.chatInputInner}>
            <TextField value={input} onChangeText={setInput} placeholder="Ask VELORIA Concierge…" containerStyle={{ flex: 1, marginBottom: 0 }} />
            <PressableScale
              onPress={() => void send(input)}
              disabled={sending}
              style={[styles.sendCircle, { backgroundColor: tokens.primary, opacity: sending ? 0.55 : 1 }]}
            >
              <Send size={16} color={tokens.primaryFg} />
            </PressableScale>
          </ResponsiveContainer>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: 16, paddingBottom: 40 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  secTitle: { fontSize: 16, fontWeight: '800', marginBottom: 10, letterSpacing: -0.2 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chipBadgeGold: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.1)' },
  tierTagDark: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.16)' },
  emvChip: { width: 32, height: 22, borderRadius: 5, borderWidth: 1, borderColor: 'rgba(242,226,184,0.45)', backgroundColor: 'rgba(242,226,184,0.18)' },
  walletCardFooter: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 18, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255,255,255,0.14)' },
  txIconWell: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  msgBubble: { maxWidth: '84%', paddingHorizontal: 14, paddingVertical: 11, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, marginBottom: 10 },
  chatInputBar: { paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth },
  chatInputInner: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  catBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  pkgFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, marginTop: 12, paddingTop: 10 },
  queueStatsRow: { flexDirection: 'row', marginTop: 16, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(255,255,255,0.16)' },
  sendCircle: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
