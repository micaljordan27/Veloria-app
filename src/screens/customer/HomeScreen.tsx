import * as React from 'react';
import { Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useScrollToTop } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowRight, Bell, Calendar, ChevronDown, MapPin, Search, SlidersHorizontal, Sparkles, Star, Ticket } from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import {
  Avatar,
  Card,
  FocusStatusBar,
  GradCard,
  LucideIcon,
  Money,
  PressableScale,
  ResponsiveContainer,
  SectionHeader,
  SkeletonCard,
  SkeletonList,
  StarRow,
  StatusPill,
} from '../../components/ui';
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
  const firstName = user?.name?.split(' ')[0] ?? 'Guest';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <FocusStatusBar style="auto" />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.scroll, { paddingBottom: layout.bottomSafePadding + 24 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={bootLoading} onRefresh={loadAll} tintColor={tokens.primary} />}
      >
        <View
          style={[
            styles.topBar,
            {
              paddingTop: layout.headerTopPadding,
              paddingLeft: layout.horizontalPadding,
              paddingRight: layout.horizontalPadding,
            },
          ]}
        >
          <ResponsiveContainer>
            <View style={styles.topBarInner}>
              <Pressable onPress={openLocSheet} style={[styles.locPillBtn, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
                <View style={[styles.locPin, { backgroundColor: tokens.tintA }]}>
                  <MapPin size={14} color={tokens.primary} />
                </View>
                <Text style={[styles.locLabel, { color: tokens.fg }]} numberOfLines={1}>
                  {discoverLoc?.label ?? cfg.defaultCity}
                </Text>
                <Text style={[styles.locFlag, { color: tokens.mutedFg }]}>{cfg.flag}</Text>
                <ChevronDown size={14} color={tokens.mutedFg} />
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
            </View>

            <View style={styles.greetingWrap}>
              <Text style={[styles.greetingEyebrow, { color: tokens.primary }]}>VELORIA ATELIER</Text>
              <Text style={[styles.greetingTitle, { color: tokens.fg }]} numberOfLines={1}>
                {greeting}, {firstName}
              </Text>
            </View>
          </ResponsiveContainer>
        </View>

        <ResponsiveContainer style={[styles.body, { paddingHorizontal: layout.horizontalPadding }]}>
          <PressableScale
            onPress={() => tabNav.navigate('DiscoverTab')}
            scaleTo={0.985}
            style={[styles.searchBar, { backgroundColor: tokens.card, borderColor: tokens.border }]}
          >
            <Search size={17} color={tokens.primary} />
            <Text style={[styles.searchPlaceholder, { color: tokens.mutedFg }]} numberOfLines={1}>
              Search salons, nail studios, barbers or services…
            </Text>
            <View style={[styles.searchFilterBadge, { backgroundColor: tokens.tintA }]}>
              <SlidersHorizontal size={13} color={tokens.primary} />
            </View>
          </PressableScale>

          <View style={styles.quickDock}>
            {[
              { label: 'Concierge', icon: 'Sparkles', bg: tokens.tintA, color: tokens.primary, onPress: () => stackNav.navigate('Concierge') },
              { label: 'Packages', icon: 'Package', bg: tokens.tintB, color: tokens.accent, onPress: () => stackNav.navigate('PackagesList') },
              { label: 'Group Visit', icon: 'Users', bg: tokens.tintC, color: tokens.goldInk, onPress: () => stackNav.navigate('GroupNew') },
              { label: 'Custom Look', icon: 'Wand2', bg: tokens.muted, color: tokens.fg, onPress: () => stackNav.navigate('CustomDesign') },
            ].map((item) => (
              <PressableScale
                key={item.label}
                onPress={item.onPress}
                scaleTo={0.96}
                style={[
                  styles.dockTile,
                  layout.isCompact && styles.dockTileCompact,
                  { backgroundColor: tokens.card, borderColor: tokens.border },
                ]}
              >
                <View style={[styles.dockIconWell, { backgroundColor: item.bg }]}>
                  <LucideIcon name={item.icon} size={17} color={item.color} />
                </View>
                <Text style={[styles.dockLabel, { color: tokens.fg }]} numberOfLines={1}>
                  {item.label}
                </Text>
              </PressableScale>
            ))}
          </View>

          {bootLoading && !boot ? (
            <View style={{ marginBottom: 18 }}>
              <SkeletonCard style={{ marginBottom: 12 }} />
              <SkeletonList count={2} />
            </View>
          ) : null}

          {activeTicket && (
            <GradCard
              onPress={() => stackNav.navigate('QueueStatus', { artistId: activeTicket.artistId })}
              style={{ marginBottom: 16, borderRadius: 22 }}
            >
              <View style={styles.ticketRow}>
                <View style={styles.tokenSquircle}>
                  <Text style={styles.tokenHash}>#{activeTicket.tokenNumber}</Text>
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                    <View style={styles.liveDot} />
                    <Text style={styles.ticketEyebrow}>LIVE WALK-IN PASS · {activeTicket.status}</Text>
                  </View>
                  <Text style={styles.ticketTitle} numberOfLines={1}>
                    {activeTicket.artistName}
                  </Text>
                  <Text style={styles.ticketSub} numberOfLines={1}>
                    {activeTicket.position ? `Position #${activeTicket.position} in line` : 'Checking status'}
                    {activeTicket.etaMin != null ? ` · ~${activeTicket.etaMin} min wait` : ''}
                  </Text>
                </View>
                <Ticket size={18} color="#F2E2B8" />
              </View>
            </GradCard>
          )}

          {boot?.upcoming && (
            <Card
              tone="elevated"
              onPress={() => tabNav.navigate('AppointmentsTab')}
              style={{ marginBottom: 18, borderRadius: 20 }}
            >
              <View style={styles.upcomingRow}>
                <View style={[styles.upcomingCalBadge, { backgroundColor: tokens.tintA }]}>
                  <Calendar size={17} color={tokens.primary} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                    <StatusPill status={boot.upcoming.status} />
                    <Money amount={boot.upcoming.quotedTotal ?? boot.upcoming.subtotal} style={{ fontSize: 15 }} />
                  </View>
                  <Text style={[styles.upcomingTitle, { color: tokens.fg }]} numberOfLines={1}>
                    {boot.upcoming.artist?.businessName ?? 'Upcoming Appointment'}
                  </Text>
                  <Text style={[styles.upcomingSub, { color: tokens.mutedFg }]} numberOfLines={1}>
                    {fmtDate(boot.upcoming.date)} at {fmtTime(boot.upcoming.time)} ·{' '}
                    {boot.upcoming.services[0]?.name ?? 'Service'}
                  </Text>
                </View>
              </View>
            </Card>
          )}

          {(boot?.banners?.length ?? 0) > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 22, marginHorizontal: -layout.horizontalPadding }}
              contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 12 }}
            >
              {boot!.banners.map((b) => (
                <GradCard
                  key={b.id}
                  onPress={() => tabNav.navigate('DiscoverTab')}
                  style={{ width: Math.min(308, Math.max(248, layout.width - 64)), borderRadius: 22 }}
                >
                  <View style={styles.bannerTop}>
                    <View style={styles.bannerTagPill}>
                      <Sparkles size={11} color="#F2E2B8" />
                      <Text style={styles.bannerTag}>CURATED</Text>
                    </View>
                    <ArrowRight size={15} color="rgba(255,255,255,0.75)" />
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
            title="Curated Categories"
            actionLabel="All"
            onAction={() => tabNav.navigate('DiscoverTab')}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 22, marginHorizontal: -layout.horizontalPadding }}
            contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 10 }}
          >
            {(boot?.categories ?? []).slice(0, 12).map((cat) => (
              <PressableScale
                key={cat.key}
                scaleTo={0.95}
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
              </PressableScale>
            ))}
          </ScrollView>

          <SectionHeader
            title="Featured Studios"
            subtitle="Handpicked salons & specialist artisans"
            actionLabel="See all"
            onAction={() => tabNav.navigate('DiscoverTab')}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginBottom: 24, marginHorizontal: -layout.horizontalPadding }}
            contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 12 }}
          >
            {(boot?.featured ?? []).map((a) => {
              const cover = resolveMediaUrl(a.coverUrl ?? a.avatarUrl);
              const cardW = Math.min(256, Math.max(216, layout.width - 96));
              return (
                <PressableScale
                  key={a.id}
                  onPress={() => stackNav.navigate('ArtistDetail', { id: a.id })}
                  scaleTo={0.975}
                  style={[styles.featCard, { width: cardW, borderColor: tokens.border, backgroundColor: tokens.deep }]}
                >
                  {cover ? (
                    <Image source={{ uri: cover }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                  ) : (
                    <LinearGradient colors={[tokens.deep2, tokens.plum]} style={StyleSheet.absoluteFill} />
                  )}
                  <LinearGradient
                    colors={['rgba(16,11,17,0.08)', 'rgba(16,11,17,0.42)', 'rgba(16,11,17,0.92)']}
                    locations={[0, 0.5, 1]}
                    style={StyleSheet.absoluteFill}
                  />
                  <View style={styles.featTopBar}>
                    <View style={styles.featBadge}>
                      <Star size={11} color="#F2E2B8" fill="#F2E2B8" />
                      <Text style={styles.featBadgeTxt}>
                        {a.rating.toFixed(1)} ({a.reviewCount})
                      </Text>
                    </View>
                    {a.distanceLabel ? (
                      <View style={styles.featDistBadge}>
                        <Text style={styles.featDistTxt}>{a.distanceLabel}</Text>
                      </View>
                    ) : null}
                  </View>
                  <View style={styles.featBottom}>
                    <Text style={styles.featArea} numberOfLines={1}>
                      {a.area}, {a.city}
                    </Text>
                    <Text style={styles.featTitle} numberOfLines={1}>
                      {a.businessName}
                    </Text>
                    <View style={styles.featMetaRow}>
                      <Text style={styles.featSvc} numberOfLines={1}>
                        {a.popularService}
                      </Text>
                      <View style={styles.featPricePill}>
                        <Money amount={a.startingPrice} style={{ fontSize: 12, color: '#1D0E1D', fontWeight: '800' }} />
                      </View>
                    </View>
                  </View>
                </PressableScale>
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
              <View style={[styles.nearGroup, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
                {boot!.nearby.slice(0, 5).map((a, idx, arr) => (
                  <PressableScale
                    key={a.id}
                    scaleTo={0.99}
                    onPress={() => stackNav.navigate('ArtistDetail', { id: a.id })}
                    style={[
                      styles.nearItem,
                      idx < arr.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: tokens.border },
                    ]}
                  >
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
                        <Text style={{ fontSize: 11, color: tokens.mutedFg }}>From </Text>
                        <Money amount={a.startingPrice} style={{ fontSize: 13 }} />
                        {a.queueLive && (
                          <View style={[styles.queueInlinePill, { backgroundColor: tokens.tintB }]}>
                            <Text style={{ fontSize: 10, color: tokens.accent, fontWeight: '800' }}>
                              {a.queueLive.waiting} in queue
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </PressableScale>
                ))}
              </View>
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
  topBar: { paddingBottom: 6 },
  topBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  locPillBtn: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 12,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
  },
  locPin: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  locLabel: { fontSize: 13, fontWeight: '800', flex: 1 },
  locFlag: { fontSize: 13 },
  bellBtn: { width: 42, height: 42, borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -3, right: -3, minWidth: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  badgeTxt: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  greetingWrap: { marginTop: 14, marginBottom: 4 },
  greetingEyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.5, marginBottom: 2 },
  greetingTitle: { fontSize: 25, fontWeight: '800', letterSpacing: -0.5 },
  body: { paddingTop: 10, paddingBottom: 18 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 999,
    paddingLeft: 14,
    paddingRight: 8,
    height: 48,
    marginBottom: 14,
  },
  searchFilterBadge: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  searchPlaceholder: { fontSize: 13, flex: 1 },
  quickDock: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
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
  ticketRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tokenSquircle: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: 'rgba(242,226,184,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(242,226,184,0.38)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tokenHash: { color: '#F2E2B8', fontSize: 15, fontWeight: '800' },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#4ADE80' },
  ticketEyebrow: { color: '#F2E2B8', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  ticketTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  ticketSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 2 },
  upcomingRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  upcomingCalBadge: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  upcomingTitle: { fontSize: 15, fontWeight: '800', marginTop: 6 },
  upcomingSub: { fontSize: 12, marginTop: 2 },
  bannerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  bannerTagPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.1)' },
  bannerTag: { color: '#F2E2B8', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  bannerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', letterSpacing: -0.2 },
  bannerSub: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 5, lineHeight: 17 },
  catCard: { width: 88, paddingVertical: 11, paddingHorizontal: 8, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center' },
  catIcon: { width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginBottom: 7 },
  catLabel: { fontSize: 11, fontWeight: '700', textAlign: 'center' },
  featCard: { height: 224, borderRadius: 22, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, justifyContent: 'space-between', padding: 12 },
  featTopBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  featBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(16,11,17,0.65)' },
  featBadgeTxt: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  featDistBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.16)' },
  featDistTxt: { color: '#FFFFFF', fontSize: 10, fontWeight: '700' },
  featBottom: { gap: 2 },
  featArea: { color: '#F2E2B8', fontSize: 10, fontWeight: '800', letterSpacing: 0.7, textTransform: 'uppercase' },
  featTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
  featMetaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 6 },
  featSvc: { color: 'rgba(255,255,255,0.84)', fontSize: 12, fontWeight: '600', flex: 1 },
  featPricePill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, backgroundColor: '#F2E2B8' },
  nearGroup: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  nearItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  cardTitle: { fontSize: 15, fontWeight: '800' },
  cardSub: { fontSize: 12, marginTop: 2 },
  nearFooter: { flexDirection: 'row', alignItems: 'center', marginTop: 5 },
  queueInlinePill: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999, marginLeft: 8 },
});
