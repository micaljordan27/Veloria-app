import * as React from 'react';
import { Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useScrollToTop } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Bell, ChevronDown, MapPin, Search, Sparkles, Ticket } from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { Avatar, Card, Chip, FocusStatusBar, GradCard, LucideIcon, Money, ResponsiveContainer, SectionHeader, StarRow, StatusPill } from '../../components/ui';
import { LocationPickerSheet } from '../../components/map/LocationPickerSheet';
import { AddressSheet } from '../../components/shared/AddressSheet';
import { useAuthStore, useCustomerStore, useShopStore, useUiStore } from '../../store';
import { useResponsiveLayout } from '../../hooks';
import { getCountry } from '../../config/countries';
import { fmtDate, fmtTime } from '../../services/format';
import { resolveMediaUrl } from '../../services/apiClient';
import { useT } from '../../services/i18n';
import type { CustomerStackParamList, CustomerTabParamList } from '../../types/navigation';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

type StackNav = NativeStackNavigationProp<CustomerStackParamList>;
type TabNav = BottomTabNavigationProp<CustomerTabParamList>;

export function HomeScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const t = useT();
  const stackNav = useNavigation<StackNav>();
  const tabNav = useNavigation<TabNav>();
  const scrollRef = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scrollRef);

  const countryCode = useAuthStore((s) => s.countryCode);
  const cfg = getCountry(countryCode);
  const user = useAuthStore((s) => s.user);

  const boot = useCustomerStore((s) => s.boot);
  const bootLoading = useCustomerStore((s) => s.bootLoading);
  const loadBoot = useCustomerStore((s) => s.loadBoot);
  const loadAddresses = useCustomerStore((s) => s.loadAddresses);
  const loadBookings = useCustomerStore((s) => s.loadBookings);
  const loadNotifications = useCustomerStore((s) => s.loadNotifications);
  const loadMyQueueTickets = useCustomerStore((s) => s.loadMyQueueTickets);
  const loadFavorites = useCustomerStore((s) => s.loadFavorites);
  const discoverLoc = useCustomerStore((s) => s.discoverLoc);
  const unread = useCustomerStore((s) => s.unread);
  const myQueueTickets = useCustomerStore((s) => s.myQueueTickets);
  const setArtistFilters = useCustomerStore((s) => s.setArtistFilters);

  const locSheetOpen = useUiStore((s) => s.locSheetOpen);
  const openLocSheet = useUiStore((s) => s.openLocSheet);
  const closeLocSheet = useUiStore((s) => s.closeLocSheet);
  const [addrSheetOpen, setAddrSheetOpen] = React.useState(false);

  const loadAll = React.useCallback(async () => {
    await Promise.all([
      loadBoot(true),
      loadAddresses(),
      loadBookings(),
      loadNotifications(),
      loadMyQueueTickets(),
      loadFavorites(),
      useShopStore.getState().loadCart(),
    ]);
  }, [loadBoot, loadAddresses, loadBookings, loadNotifications, loadMyQueueTickets, loadFavorites]);

  React.useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const activeTicket = myQueueTickets.find((x) => ['WAITING', 'CALLED', 'SERVING'].includes(x.status));

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <FocusStatusBar style="auto" />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.scroll, { paddingBottom: layout.bottomSafePadding + 20 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={bootLoading} onRefresh={loadAll} tintColor={tokens.primary} />}
      >
        <View
          style={[
            styles.topBar,
            {
              borderBottomColor: tokens.border,
              paddingTop: layout.headerTopPadding,
              paddingLeft: layout.horizontalPadding,
              paddingRight: layout.horizontalPadding,
            },
          ]}
        >
          <ResponsiveContainer style={styles.topBarInner}>
            <Pressable onPress={openLocSheet} style={styles.locTrigger}>
              <View style={[styles.locPin, { backgroundColor: tokens.tintA }]}>
                <MapPin size={16} color={tokens.primary} />
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={styles.locLabelRow}>
                  <Text style={[styles.locLabel, { color: tokens.fg }]} numberOfLines={1}>
                    {discoverLoc?.label ?? cfg.defaultCity}
                  </Text>
                  <ChevronDown size={14} color={tokens.mutedFg} />
                </View>
                <Text style={[styles.locSub, { color: tokens.mutedFg }]} numberOfLines={1}>
                  {cfg.flag} {cfg.name} · Hi {user?.name?.split(' ')[0] ?? 'Guest'}
                </Text>
              </View>
            </Pressable>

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
          </ResponsiveContainer>
        </View>

        <ResponsiveContainer style={[styles.body, { paddingHorizontal: layout.horizontalPadding }]}>
          <Pressable
            onPress={() => tabNav.navigate('DiscoverTab')}
            style={[styles.searchBar, { backgroundColor: tokens.card, borderColor: tokens.border }]}
          >
            <Search size={17} color={tokens.mutedFg} />
            <Text style={[styles.searchPlaceholder, { color: tokens.mutedFg }]} numberOfLines={1}>
              Search salons, barbers, nail artists or services…
            </Text>
          </Pressable>

          <View style={styles.quickActions}>
            <Chip label="Concierge AI" icon="Sparkles" onPress={() => stackNav.navigate('Concierge')} />
            <Chip label="Packages" icon="Package" onPress={() => stackNav.navigate('PackagesList')} />
            <Chip label="Group Visit" icon="Users" onPress={() => stackNav.navigate('GroupNew')} />
            <Chip label="Custom Look" icon="Wand2" onPress={() => stackNav.navigate('CustomDesign')} />
          </View>

          {activeTicket && (
            <GradCard
              onPress={() => stackNav.navigate('QueueStatus', { artistId: activeTicket.artistId })}
              style={{ marginBottom: 16 }}
            >
              <View style={styles.ticketRow}>
                <Ticket size={20} color="#F2E2B8" />
                <View style={{ flex: 1 }}>
                  <Text style={styles.ticketTitle}>
                    Live Queue Token #{activeTicket.tokenNumber} · {activeTicket.artistName}
                  </Text>
                  <Text style={styles.ticketSub}>
                    {activeTicket.status} · {activeTicket.position ? `#${activeTicket.position} in line` : 'Checking status'}
                    {activeTicket.etaMin != null ? ` · ~${activeTicket.etaMin} min` : ''}
                  </Text>
                </View>
              </View>
            </GradCard>
          )}

          {boot?.upcoming && (
            <Card onPress={() => tabNav.navigate('AppointmentsTab')} style={{ marginBottom: 16 }}>
              <View style={styles.upcomingRow}>
                <View style={{ flex: 1 }}>
                  <StatusPill status={boot.upcoming.status} />
                  <Text style={[styles.upcomingTitle, { color: tokens.fg }]}>
                    {boot.upcoming.artist?.businessName ?? 'Upcoming Appointment'}
                  </Text>
                  <Text style={[styles.upcomingSub, { color: tokens.mutedFg }]}>
                    {fmtDate(boot.upcoming.date)} at {fmtTime(boot.upcoming.time)} ·{' '}
                    {boot.upcoming.services[0]?.name ?? 'Service'}
                  </Text>
                </View>
                <Money amount={boot.upcoming.quotedTotal ?? boot.upcoming.subtotal} />
              </View>
            </Card>
          )}

          {(boot?.banners?.length ?? 0) > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 18, marginHorizontal: -layout.horizontalPadding }}
              contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 12 }}
            >
              {boot!.banners.map((b) => (
                <GradCard
                  key={b.id}
                  onPress={() => tabNav.navigate('DiscoverTab')}
                  style={{ width: Math.min(296, Math.max(240, layout.width - 68)) }}
                >
                  <View style={styles.bannerTop}>
                    <Sparkles size={14} color="#F2E2B8" />
                    <Text style={styles.bannerTag}>VELORIA CURATED</Text>
                  </View>
                  <Text style={styles.bannerTitle} numberOfLines={2}>
                    {b.title}
                  </Text>
                  <Text style={styles.bannerSub} numberOfLines={2}>
                    {b.subtitle}
                  </Text>
                </GradCard>
              ))}
            </ScrollView>
          )}

          <SectionHeader
            title="Categories"
            actionLabel="All"
            onAction={() => tabNav.navigate('DiscoverTab')}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 18, marginHorizontal: -layout.horizontalPadding }}
            contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 10 }}
          >
            {(boot?.categories ?? []).slice(0, 12).map((cat) => (
                <Pressable
                  key={cat.key}
                  onPress={() => {
                    setArtistFilters({ category: cat.key, sort: 'recommended' });
                    tabNav.navigate('DiscoverTab');
                  }}
                  style={[styles.catCard, { backgroundColor: tokens.card, borderColor: tokens.border }]}
                >
                  <View style={[styles.catIcon, { backgroundColor: tokens.tintA }]}>
                    <LucideIcon name={cat.icon} size={18} color={tokens.primary} />
                  </View>
                  <Text style={[styles.catLabel, { color: tokens.fg }]} numberOfLines={2}>
                    {cat.label}
                  </Text>
                </Pressable>
              ))}
          </ScrollView>

          <SectionHeader
            title="Featured Studios & Pros"
            subtitle="Verified artisans in your market"
            actionLabel="See all"
            onAction={() => tabNav.navigate('DiscoverTab')}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 18, marginHorizontal: -layout.horizontalPadding }}
            contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 12 }}
          >
            {(boot?.featured ?? []).map((a) => {
              const cover = resolveMediaUrl(a.coverUrl ?? a.avatarUrl);
              return (
                <Card
                  key={a.id}
                  onPress={() => stackNav.navigate('ArtistDetail', { id: a.id })}
                  style={{ width: Math.min(256, Math.max(210, layout.width - 96)), padding: 0, overflow: 'hidden' }}
                >
                  {cover ? (
                    <Image source={{ uri: cover }} style={styles.featImg} />
                  ) : (
                    <View style={[styles.featImg, { backgroundColor: tokens.tintA, alignItems: 'center', justifyContent: 'center' }]}>
                      <Avatar uri={a.avatarUrl} name={a.businessName} size={56} />
                    </View>
                  )}
                  <View style={{ padding: 12 }}>
                    <View style={styles.rowBetween}>
                      <Text style={[styles.cardTitle, { color: tokens.fg, flex: 1, minWidth: 0 }]} numberOfLines={1}>
                        {a.businessName}
                      </Text>
                      <StarRow rating={a.rating} count={a.reviewCount} />
                    </View>
                    <Text style={[styles.cardSub, { color: tokens.mutedFg }]} numberOfLines={1}>
                      {a.area}, {a.city}
                      {a.distanceLabel ? ` · ${a.distanceLabel}` : ''}
                    </Text>
                    <View style={[styles.rowBetween, { marginTop: 8 }]}>
                      <Text style={{ fontSize: 12, color: tokens.primary, fontWeight: '700', flex: 1, minWidth: 0 }} numberOfLines={1}>
                        {a.popularService}
                      </Text>
                      <Money amount={a.startingPrice} style={{ fontSize: 13 }} />
                    </View>
                  </View>
                </Card>
              );
            })}
          </ScrollView>

          {(boot?.nearby?.length ?? 0) > 0 && (
            <View>
              <SectionHeader
                title={t('Discover') + ' Near You'}
                actionLabel="Map & Filter"
                onAction={() => tabNav.navigate('DiscoverTab')}
              />
              {boot!.nearby.slice(0, 5).map((a) => (
                <Card
                  key={a.id}
                  onPress={() => stackNav.navigate('ArtistDetail', { id: a.id })}
                  style={{ marginBottom: 10 }}
                >
                  <View style={styles.nearRow}>
                    <Avatar uri={a.avatarUrl} name={a.businessName} size={52} />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <View style={styles.rowBetween}>
                        <Text style={[styles.cardTitle, { color: tokens.fg, flex: 1, minWidth: 0 }]} numberOfLines={1}>
                          {a.businessName}
                        </Text>
                        <StarRow rating={a.rating} />
                      </View>
                      <Text style={[styles.cardSub, { color: tokens.mutedFg }]} numberOfLines={1}>
                        {a.area} {a.distanceLabel ? `· ${a.distanceLabel}` : ''} ·{' '}
                        {a.homeService ? 'Home & Salon' : 'At Salon'}
                      </Text>
                      <View style={styles.nearFooter}>
                        <Text style={{ fontSize: 12, color: tokens.mutedFg }}>From</Text>
                        <Money amount={a.startingPrice} style={{ fontSize: 13 }} />
                        {a.queueLive && (
                          <Text style={{ fontSize: 11, color: tokens.accent, fontWeight: '700', marginLeft: 8 }}>
                            · {a.queueLive.waiting} in queue
                          </Text>
                        )}
                      </View>
                    </View>
                  </View>
                </Card>
              ))}
            </View>
          )}
        </ResponsiveContainer>
      </ScrollView>

      <LocationPickerSheet
        visible={locSheetOpen}
        onClose={closeLocSheet}
        onAddAddress={() => {
          closeLocSheet();
          setAddrSheetOpen(true);
        }}
      />
      <AddressSheet visible={addrSheetOpen} onClose={() => setAddrSheetOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: 32 },
  topBar: {
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  topBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  locTrigger: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 10 },
  locPin: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  locLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  locLabel: { fontSize: 14, fontWeight: '800', flexShrink: 1 },
  locSub: { fontSize: 11, marginTop: 1 },
  bellBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -2, right: -2, minWidth: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeTxt: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  body: { paddingVertical: 16 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 46,
    marginBottom: 12,
  },
  searchPlaceholder: { fontSize: 13, flex: 1 },
  quickActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  ticketRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ticketTitle: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  ticketSub: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 2 },
  upcomingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  upcomingTitle: { fontSize: 15, fontWeight: '800', marginTop: 6 },
  upcomingSub: { fontSize: 12, marginTop: 2 },
  bannerTop: { flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 6 },
  bannerTag: { color: '#F2E2B8', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  bannerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  bannerSub: { color: 'rgba(255,255,255,0.82)', fontSize: 12, marginTop: 4 },
  catCard: { width: 92, padding: 10, borderRadius: 16, borderWidth: 1, alignItems: 'center' },
  catIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', marginBottom: 7 },
  catLabel: { fontSize: 11, fontWeight: '700', textAlign: 'center' },
  featImg: { width: '100%', height: 124 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  cardTitle: { fontSize: 15, fontWeight: '800' },
  cardSub: { fontSize: 12, marginTop: 3 },
  nearRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  nearFooter: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
});
