import * as React from 'react';
import { Image, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useScrollToTop } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowRight,
  Bell,
  Calendar,
  ChevronDown,
  ChevronRight,
  MapPin,
  Package,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Ticket,
  Users,
  Wand2,
} from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { SERIF_FONT, TYPE } from '../../config/theme';
import {
  Avatar,
  Card,
  FadeInView,
  FocusStatusBar,
  GradCard,
  HomeSkeleton,
  LucideIcon,
  Money,
  PressableScale,
  PulseDot,
  ResponsiveContainer,
  SectionHeader,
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

  const quickActions = [
    { key: 'packages', label: 'Packages', Icon: Package, onPress: () => stackNav.navigate('PackagesList') },
    { key: 'groups', label: 'Groups', Icon: Users, onPress: () => stackNav.navigate('GroupNew') },
    { key: 'custom', label: 'Custom', Icon: Wand2, onPress: () => stackNav.navigate('CustomDesign') },
    { key: 'queue', label: 'Queue', Icon: Ticket, onPress: () => stackNav.navigate('QueueStatus') },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <FocusStatusBar style="auto" />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ paddingBottom: layout.bottomSafePadding + 28 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={bootLoading} onRefresh={loadAll} tintColor={tokens.primary} />}
      >
        <View
          style={[
            styles.headerShell,
            {
              paddingTop: layout.headerTopPadding,
              paddingHorizontal: layout.horizontalPadding,
            },
          ]}
        >
          <ResponsiveContainer>
            <View style={styles.topBarRow}>
              <PressableScale
                accessibilityLabel="Select discovery location"
                onPress={openLocSheet}
                style={styles.locTrigger}
              >
                <View style={[styles.locIconBadge, { backgroundColor: tokens.tintA }]}>
                  <MapPin size={16} color={tokens.primary} />
                </View>
                <View style={styles.locTextStack}>
                  <Text style={[styles.locEyebrow, { color: tokens.mutedFg }]}>LOCATION</Text>
                  <View style={styles.locCityRow}>
                    <Text style={[styles.locCityTxt, { color: tokens.fg }]} numberOfLines={1}>
                      {discoverLoc?.label ?? cfg.defaultCity}
                    </Text>
                    <ChevronDown size={14} color={tokens.primary} />
                  </View>
                </View>
              </PressableScale>

              <View style={styles.topActionIcons}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Notifications"
                  android_ripple={Platform.OS === 'android' ? { color: tokens.tintA, borderless: true } : undefined}
                  onPress={() => stackNav.navigate('Notifications', { tab: 'alerts' })}
                  style={[
                    styles.iconCircleBtn,
                    {
                      backgroundColor: tokens.card,
                      borderColor: tokens.border,
                    },
                  ]}
                >
                  <Bell size={18} color={tokens.fg} />
                  {unread > 0 && (
                    <View style={[styles.unreadBadge, { backgroundColor: tokens.primary }]}>
                      <Text style={styles.unreadBadgeTxt}>{unread > 9 ? '9+' : unread}</Text>
                    </View>
                  )}
                </Pressable>

                <PressableScale
                  accessibilityLabel="Open account profile"
                  onPress={() => tabNav.navigate('ProfileTab')}
                >
                  <Avatar uri={user?.avatarUrl} name={user?.name ?? 'Guest'} size={44} />
                </PressableScale>
              </View>
            </View>

            <View style={styles.greetingBlock}>
              <Text
                style={[
                  styles.greetingTitle,
                  {
                    color: tokens.fg,
                    fontSize: layout.isCompact ? 26 : 30,
                    lineHeight: layout.isCompact ? 32 : 36,
                  },
                ]}
                numberOfLines={1}
              >
                {greeting}, {firstName}
              </Text>
              <Text style={[styles.greetingSub, { color: tokens.mutedFg }]}>
                Discover curated salons, stylists & bespoke care nearby.
              </Text>
            </View>

            <PressableScale
              accessibilityLabel="Search studios, stylists, or treatments"
              onPress={() => tabNav.navigate('DiscoverTab')}
              scaleTo={0.985}
              style={[
                styles.searchBar,
                {
                  backgroundColor: tokens.card,
                  borderColor: tokens.border,
                },
              ]}
            >
              <Search size={17} color={tokens.primary} />
              <Text style={[styles.searchPlaceholder, { color: tokens.mutedFg }]} numberOfLines={1}>
                Search salons, nail studios, barbers…
              </Text>
              <View style={[styles.searchFilterCircle, { backgroundColor: tokens.tintA }]}>
                <SlidersHorizontal size={14} color={tokens.primary} />
              </View>
            </PressableScale>
          </ResponsiveContainer>
        </View>

        <ResponsiveContainer style={[styles.body, { paddingHorizontal: layout.horizontalPadding }]}>
          <GradCard onPress={() => stackNav.navigate('Concierge')} style={styles.conciergeBanner}>
            <View style={styles.conciergeRow}>
              <View style={styles.conciergeTextCol}>
                <Text style={styles.conciergeEyebrow}>AI BEAUTY CONCIERGE</Text>
                <Text style={styles.conciergeTitle} numberOfLines={2}>
                  Find salons & trends curated for you
                </Text>
                <View style={styles.conciergeCtaPill}>
                  <Text style={styles.conciergeCtaTxt}>Explore</Text>
                  <ArrowRight size={13} color="#6A0DAD" />
                </View>
              </View>
              <View style={styles.conciergeLogoWell}>
                <Image source={require('../../../assets/logo-mark.png')} style={styles.conciergeLogo} resizeMode="contain" />
              </View>
            </View>
          </GradCard>

          <View style={styles.quickDockRow}>
            {quickActions.map((item, idx) => {
              const IconComp = item.Icon;
              const isPink = idx % 2 === 1;
              return (
                <PressableScale
                  key={item.key}
                  accessibilityLabel={item.label}
                  onPress={item.onPress}
                  scaleTo={0.96}
                  style={styles.quickDockItem}
                >
                  <View
                    style={[
                      styles.quickDockIconCircle,
                      {
                        backgroundColor: isPink ? tokens.tintB : tokens.tintA,
                        borderColor: tokens.border,
                      },
                    ]}
                  >
                    <IconComp size={21} color={isPink ? tokens.accent : tokens.primary} strokeWidth={1.9} />
                  </View>
                  <Text style={[styles.quickDockLabel, { color: tokens.fg }]} numberOfLines={1}>
                    {item.label}
                  </Text>
                </PressableScale>
              );
            })}
          </View>

          {bootLoading && !boot ? <HomeSkeleton /> : null}

          {activeTicket ? (
            <FadeInView>
              <GradCard
                onPress={() => stackNav.navigate('QueueStatus', { artistId: activeTicket.artistId })}
                style={styles.liveTicketCard}
              >
                <View style={styles.ticketRow}>
                  <View style={styles.tokenSquircle}>
                    <Text style={[styles.tokenHash, TYPE.tabular]}>#{activeTicket.tokenNumber}</Text>
                  </View>
                  <View style={styles.ticketTextCol}>
                    <View style={styles.ticketLiveRow}>
                      <PulseDot color="#4ADE80" size={7} />
                      <Text style={styles.ticketEyebrow}>LIVE QUEUE · {activeTicket.status}</Text>
                    </View>
                    <Text style={styles.ticketTitle} numberOfLines={1}>
                      {activeTicket.artistName}
                    </Text>
                    <Text style={styles.ticketSub} numberOfLines={1}>
                      {activeTicket.position ? `Position #${activeTicket.position} in line` : 'Checking status'}
                      {activeTicket.etaMin != null ? ` · ~${activeTicket.etaMin} min wait` : ''}
                    </Text>
                  </View>
                  <ChevronRight size={18} color="#FFFFFF" />
                </View>
              </GradCard>
            </FadeInView>
          ) : null}

          {boot?.upcoming ? (
            <Card
              tone="elevated"
              onPress={() => tabNav.navigate('AppointmentsTab')}
              style={styles.upcomingCard}
            >
              <View style={styles.upcomingRow}>
                <View style={[styles.upcomingCalBadge, { backgroundColor: tokens.tintA }]}>
                  <Calendar size={18} color={tokens.primary} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <View style={styles.upcomingTopMeta}>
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
          ) : null}

          {(boot?.categories?.length ?? 0) > 0 ? (
            <View style={styles.sectionBlock}>
              <SectionHeader
                title="Browse Rituals"
                actionLabel="All"
                onAction={() => tabNav.navigate('DiscoverTab')}
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginHorizontal: -layout.horizontalPadding }}
                contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, paddingVertical: 6, gap: 10 }}
              >
                {(boot?.categories ?? []).slice(0, 12).map((cat, idx) => {
                  const isEven = idx % 2 === 0;
                  const iconBg = isEven ? tokens.tintA : tokens.tintB;
                  const iconColor = isEven ? tokens.primary : tokens.accent;
                  return (
                    <PressableScale
                      key={cat.key}
                      scaleTo={0.96}
                      onPress={() => {
                        setArtistFilters({ category: cat.key, sort: 'recommended' });
                        tabNav.navigate('DiscoverTab');
                      }}
                      style={[
                        styles.catPill,
                        {
                          backgroundColor: tokens.card,
                          borderColor: tokens.border,
                        },
                      ]}
                    >
                      <View style={[styles.catIconCircle, { backgroundColor: iconBg }]}>
                        <LucideIcon name={cat.icon} size={16} color={iconColor} />
                      </View>
                      <Text style={[styles.catPillLabel, { color: tokens.fg }]} numberOfLines={1}>
                        {cat.label}
                      </Text>
                    </PressableScale>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}

          {(boot?.banners?.length ?? 0) > 0 ? (
            <View style={styles.sectionBlock}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginHorizontal: -layout.horizontalPadding }}
                contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 12 }}
              >
                {boot!.banners.map((b) => (
                  <GradCard
                    key={b.id}
                    onPress={() => tabNav.navigate('DiscoverTab')}
                    style={{ width: Math.min(308, Math.max(250, layout.width - 56)), borderRadius: 22 }}
                  >
                    <View style={styles.bannerTop}>
                      <View style={styles.bannerTagPill}>
                        <Sparkles size={11} color="#E6B454" />
                        <Text style={styles.bannerTag}>CURATED</Text>
                      </View>
                      <ArrowRight size={15} color="rgba(255,255,255,0.84)" />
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
            </View>
          ) : null}

          {(boot?.featured?.length ?? 0) > 0 ? (
            <View style={styles.sectionBlock}>
              <SectionHeader
                title="Featured Studios"
                subtitle="Handpicked salons & specialist artisans"
                actionLabel="See all"
                onAction={() => tabNav.navigate('DiscoverTab')}
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginHorizontal: -layout.horizontalPadding }}
                contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, paddingVertical: 4, gap: 14 }}
              >
                {(boot?.featured ?? []).map((a) => {
                  const cover = resolveMediaUrl(a.coverUrl ?? a.avatarUrl);
                  const cardW = Math.min(266, Math.max(226, layout.width - 84));
                  return (
                    <PressableScale
                      key={a.id}
                      onPress={() => stackNav.navigate('ArtistDetail', { id: a.id })}
                      scaleTo={0.975}
                      style={[
                        styles.featCard,
                        {
                          width: cardW,
                          borderColor: tokens.border,
                          backgroundColor: tokens.card,
                        },
                      ]}
                    >
                      <View style={styles.featMediaBox}>
                        {cover ? (
                          <Image source={{ uri: cover }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                        ) : (
                          <LinearGradient colors={['#6A0DAD', '#EC1E79']} style={StyleSheet.absoluteFill} />
                        )}
                        <LinearGradient
                          colors={['rgba(15,15,20,0.06)', 'rgba(15,15,20,0.34)']}
                          style={StyleSheet.absoluteFill}
                        />
                        <View style={styles.featTopBar}>
                          <View style={styles.featBadge}>
                            <Star size={11} color="#E6B454" fill="#E6B454" />
                            <Text style={[styles.featBadgeTxt, TYPE.tabular]}>
                              {a.rating.toFixed(1)} ({a.reviewCount})
                            </Text>
                          </View>
                          {a.distanceLabel ? (
                            <View style={styles.featDistBadge}>
                              <Text style={styles.featDistTxt}>{a.distanceLabel}</Text>
                            </View>
                          ) : null}
                        </View>
                      </View>
                      <View style={styles.featBody}>
                        <View style={styles.featAreaRow}>
                          <MapPin size={11} color={tokens.accent} />
                          <Text style={[styles.featArea, { color: tokens.mutedFg }]} numberOfLines={1}>
                            {a.area}, {a.city}
                          </Text>
                        </View>
                        <Text style={[styles.featTitle, { color: tokens.fg }]} numberOfLines={1}>
                          {a.businessName}
                        </Text>
                        <Text style={[styles.featSvc, { color: tokens.mutedFg }]} numberOfLines={1}>
                          {a.popularService}
                        </Text>
                        <View style={[styles.featMetaRow, { borderTopColor: tokens.border }]}>
                          <View style={styles.featPriceWrap}>
                            <Text style={[styles.featFromTxt, { color: tokens.mutedFg }]}>From </Text>
                            <Money amount={a.startingPrice} style={{ fontSize: 14, color: tokens.fg, fontWeight: '800' }} />
                          </View>
                          <View style={[styles.featArrowCircle, { backgroundColor: tokens.tintB }]}>
                            <ArrowRight size={14} color={tokens.accent} />
                          </View>
                        </View>
                      </View>
                    </PressableScale>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}

          {(boot?.nearby?.length ?? 0) > 0 ? (
            <View style={styles.sectionBlock}>
              <SectionHeader
                title={t('Discover') + ' Near You'}
                actionLabel="Map & Filter"
                onAction={() => tabNav.navigate('DiscoverTab')}
              />
              <View style={styles.nearCardsCol}>
                {boot!.nearby.slice(0, 5).map((a) => (
                  <PressableScale
                    key={a.id}
                    scaleTo={0.985}
                    onPress={() => stackNav.navigate('ArtistDetail', { id: a.id })}
                    style={[
                      styles.nearItemCard,
                      {
                        backgroundColor: tokens.card,
                        borderColor: tokens.border,
                      },
                    ]}
                  >
                    <View style={styles.nearCardTop}>
                      <View style={[styles.nearAvatarRing, { borderColor: tokens.tintB }]}>
                        <Avatar uri={a.avatarUrl} name={a.businessName} size={56} />
                      </View>
                      <View style={styles.nearInfoCol}>
                        <View style={styles.nearTitleRow}>
                          <Text style={[styles.nearTitle, { color: tokens.fg }]} numberOfLines={1}>
                            {a.businessName}
                          </Text>
                          <StarRow rating={a.rating} />
                        </View>
                        <View style={styles.nearLocRow}>
                          <MapPin size={12} color={tokens.mutedFg} />
                          <Text style={[styles.nearSub, { color: tokens.mutedFg }]} numberOfLines={1}>
                            {a.area}{a.distanceLabel ? ` · ${a.distanceLabel}` : ''}
                          </Text>
                        </View>
                        <View style={styles.nearTagRow}>
                          <View style={[styles.nearModePill, { backgroundColor: tokens.tintA }]}>
                            <Text style={[styles.nearModeTxt, { color: tokens.primary }]}>
                              {a.homeService ? 'Home & Salon' : 'At Salon'}
                            </Text>
                          </View>
                          {a.queueLive ? (
                            <View style={[styles.queueInlinePill, { backgroundColor: tokens.tintB }]}>
                              <PulseDot color="#22C55E" size={6} />
                              <Text style={{ fontSize: 10.5, color: tokens.accent, fontWeight: '800', includeFontPadding: false }}>
                                {a.queueLive.waiting} waiting
                              </Text>
                            </View>
                          ) : null}
                        </View>
                      </View>
                    </View>
                    <View style={[styles.nearFooter, { borderTopColor: tokens.border }]}>
                      <View style={styles.nearPriceRow}>
                        <Text style={[styles.nearFromTxt, { color: tokens.mutedFg }]}>Starts at </Text>
                        <Money amount={a.startingPrice} style={{ fontSize: 14, color: tokens.fg, fontWeight: '800' }} />
                      </View>
                      <View style={styles.nearActionWrap}>
                        <Text style={[styles.nearBookTxt, { color: tokens.primary }]}>View Studio</Text>
                        <View style={[styles.nearChevronCircle, { backgroundColor: tokens.tintA }]}>
                          <ChevronRight size={14} color={tokens.primary} />
                        </View>
                      </View>
                    </View>
                  </PressableScale>
                ))}
              </View>
            </View>
          ) : null}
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
  headerShell: { paddingBottom: 10 },
  topBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  locTrigger: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 44,
  },
  locIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locTextStack: { flex: 1, minWidth: 0, justifyContent: 'center' },
  locEyebrow: { fontSize: 9.5, fontWeight: '800', letterSpacing: 1.2 },
  locCityRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 1 },
  locCityTxt: { fontSize: 15, fontWeight: '800', flexShrink: 1 },
  topActionIcons: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconCircleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  unreadBadgeTxt: { color: '#FFFFFF', fontSize: 9.5, fontWeight: '800', includeFontPadding: false },
  greetingBlock: { marginTop: 18, marginBottom: 14 },
  greetingTitle: { fontFamily: SERIF_FONT, fontWeight: '700', letterSpacing: -0.4 },
  greetingSub: { fontSize: 13.5, marginTop: 4, lineHeight: 19 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 999,
    paddingLeft: 16,
    paddingRight: 8,
    height: 50,
  },
  searchPlaceholder: { fontSize: 13.5, fontWeight: '500', flex: 1 },
  searchFilterCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { paddingTop: 10 },
  conciergeBanner: {
    borderRadius: 22,
    paddingVertical: 18,
    paddingHorizontal: 18,
    marginBottom: 18,
  },
  conciergeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  conciergeTextCol: { flex: 1, minWidth: 0 },
  conciergeEyebrow: { color: '#FFE8F1', fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  conciergeTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', marginTop: 4, lineHeight: 23 },
  conciergeCtaPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginTop: 10,
  },
  conciergeCtaTxt: { color: '#6A0DAD', fontSize: 12, fontWeight: '800', includeFontPadding: false },
  conciergeLogoWell: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  conciergeLogo: { width: 52, height: 52 },
  quickDockRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 22,
  },
  quickDockItem: {
    flex: 1,
    alignItems: 'center',
  },
  quickDockIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickDockLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 7,
    textAlign: 'center',
    includeFontPadding: false,
  },
  liveTicketCard: { marginBottom: 16, borderRadius: 22, padding: 16 },
  ticketRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tokenSquircle: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.34)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tokenHash: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  ticketTextCol: { flex: 1, minWidth: 0 },
  ticketLiveRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 },
  ticketEyebrow: { color: '#FFE8F1', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  ticketTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  ticketSub: { color: 'rgba(255,255,255,0.84)', fontSize: 12, marginTop: 2 },
  upcomingCard: { marginBottom: 20, borderRadius: 20, padding: 15 },
  upcomingRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  upcomingCalBadge: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  upcomingTopMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  upcomingTitle: { fontSize: 15, fontWeight: '800', marginTop: 6 },
  upcomingSub: { fontSize: 12, marginTop: 2 },
  sectionBlock: { marginBottom: 24 },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 50,
    paddingVertical: 9,
    paddingLeft: 9,
    paddingRight: 16,
    borderRadius: 999,
    borderWidth: 1,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  catIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catPillLabel: { fontSize: 13, fontWeight: '700', includeFontPadding: false },
  bannerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  bannerTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  bannerTag: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  bannerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', letterSpacing: -0.2 },
  bannerSub: { color: 'rgba(255,255,255,0.86)', fontSize: 12, marginTop: 5, lineHeight: 17 },
  featCard: {
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.07,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  featMediaBox: {
    height: 128,
    padding: 11,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  featTopBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  featBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(15,15,20,0.74)',
  },
  featBadgeTxt: { color: '#FFFFFF', fontSize: 11, fontWeight: '700', includeFontPadding: false },
  featDistBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(15,15,20,0.68)',
  },
  featDistTxt: { color: '#FFFFFF', fontSize: 10.5, fontWeight: '700', includeFontPadding: false },
  featBody: { padding: 13, gap: 4 },
  featAreaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  featArea: { fontSize: 11, fontWeight: '700', flex: 1 },
  featTitle: { fontSize: 15.5, fontWeight: '800', letterSpacing: -0.2 },
  featSvc: { fontSize: 12, fontWeight: '500' },
  featMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 9,
    marginTop: 5,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  featPriceWrap: { flexDirection: 'row', alignItems: 'baseline' },
  featFromTxt: { fontSize: 11.5, fontWeight: '500' },
  featArrowCircle: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  nearCardsCol: { gap: 12 },
  nearItemCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    gap: 12,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  nearCardTop: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  nearAvatarRing: { borderWidth: 2, borderRadius: 999, padding: 2 },
  nearInfoCol: { flex: 1, minWidth: 0, gap: 4 },
  nearTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  nearTitle: { fontSize: 15.5, fontWeight: '800', flex: 1, minWidth: 0 },
  nearLocRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  nearSub: { fontSize: 12, fontWeight: '500', flex: 1 },
  nearTagRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 2 },
  nearModePill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  nearModeTxt: { fontSize: 10.5, fontWeight: '800', includeFontPadding: false },
  nearFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  nearPriceRow: { flexDirection: 'row', alignItems: 'baseline' },
  nearFromTxt: { fontSize: 11.5, fontWeight: '500' },
  nearActionWrap: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  nearBookTxt: { fontSize: 12, fontWeight: '800', includeFontPadding: false },
  nearChevronCircle: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  queueInlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
});
