import * as React from 'react';
import { Image, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useScrollToTop } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  Calendar,
  ChevronDown,
  ChevronRight,
  Heart,
  MapPin,
  Package,
  Search,
  ShoppingBag,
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
  useReduceMotion,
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
  const { tokens, isDark } = useTheme();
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
  const favorites = useCustomerStore((s) => s.favorites);
  const discoverLoc = useCustomerStore((s) => s.discoverLoc);
  const selectedAddressId = useCustomerStore((s) => s.selectedAddressId);
  const unread = useCustomerStore((s) => s.unread);
  const myQueueTickets = useCustomerStore((s) => s.myQueueTickets);
  const setArtistFilters = useCustomerStore((s) => s.setArtistFilters);
  const shopBoot = useShopStore((s) => s.boot);
  const visitedByUser = useShopStore((s) => s.visitedByUser);
  const reduceMotion = useReduceMotion();
  const [heroIdx, setHeroIdx] = React.useState(0);
  const [promoIdx, setPromoIdx] = React.useState(0);
  const heroScrollRef = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const promoScrollRef = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const heroPausedRef = React.useRef(false);
  const promoPausedRef = React.useRef(false);
  const heroIdxRef = React.useRef(0);
  const promoIdxRef = React.useRef(0);
  const visitedProducts = React.useMemo(() => {
    const uid = user?.id;
    if (!uid) return [];
    return (visitedByUser[uid] ?? []).slice(0, 5);
  }, [user?.id, visitedByUser]);

  const locSheetOpen = useUiStore((s) => s.locSheetOpen);
  const openLocSheet = useUiStore((s) => s.openLocSheet);
  const closeLocSheet = useUiStore((s) => s.closeLocSheet);
  const [addrSheetOpen, setAddrSheetOpen] = React.useState(false);
  const [reloadingLocation, setReloadingLocation] = React.useState(false);
  const locKey = `${selectedAddressId ?? ''}|${discoverLoc?.lat ?? ''}|${discoverLoc?.lng ?? ''}|${discoverLoc?.label ?? ''}`;
  const prevLocKeyRef = React.useRef<string>(locKey);

  const favoriteIds = React.useMemo(() => new Set(favorites), [favorites]);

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

  const handleLocationReload = React.useCallback(async () => {
    scrollRef.current?.scrollTo({ y: 0, animated: true });
    setReloadingLocation(true);
    try {
      await loadAll();
    } finally {
      setReloadingLocation(false);
    }
  }, [loadAll]);

  React.useEffect(() => {
    if (prevLocKeyRef.current !== locKey) {
      prevLocKeyRef.current = locKey;
      void handleLocationReload();
    }
  }, [handleLocationReload, locKey]);

  const activeTicket = myQueueTickets.find((x) => ['WAITING', 'CALLED', 'SERVING'].includes(x.status));
  const firstName = user?.name?.split(' ')[0] ?? 'Guest';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const quickActions = [
    { key: 'packages', label: 'Packages', sub: 'Bundles', Icon: Package, tone: 'purple' as const, onPress: () => stackNav.navigate('PackagesList') },
    { key: 'groups', label: 'Groups', sub: 'Squads', Icon: Users, tone: 'pink' as const, onPress: () => stackNav.navigate('GroupNew') },
    { key: 'custom', label: 'Custom', sub: 'Bespoke', Icon: Wand2, tone: 'gold' as const, onPress: () => stackNav.navigate('CustomDesign') },
    { key: 'queue', label: 'Queue', sub: 'Live Wait', Icon: Ticket, tone: 'purple' as const, onPress: () => stackNav.navigate('QueueStatus') },
    { key: 'concierge', label: 'Concierge', sub: 'AI Stylist', Icon: Sparkles, tone: 'pink' as const, onPress: () => stackNav.navigate('Concierge') },
  ];

  const heroCardWidth = Math.max(264, Math.min(layout.contentMaxWidth ?? layout.width, layout.width) - layout.horizontalPadding * 2);
  const heroSnapInterval = heroCardWidth + 12;

  const heroSlides = React.useMemo(
    () => [
      {
        id: 'hero-bridal',
        tag: 'BRIDAL & FESTIVE SEASON',
        title: 'Book top verified artists at home or studio',
        cta: 'Explore Packages',
        colors: ['#6A0DAD', '#B2168F', '#EC1E79'] as [string, string, string],
        onPress: () => stackNav.navigate('PackagesList'),
      },
      {
        id: 'hero-home',
        tag: 'DOORSTEP LUXURY',
        title: 'Salon-grade beauty delivered to your home',
        cta: 'Discover Artists',
        colors: ['#4C0080', '#7E22CE', '#DB2777'] as [string, string, string],
        onPress: () => tabNav.navigate('DiscoverTab'),
      },
      {
        id: 'hero-queue',
        tag: 'INSTANT WALK-IN QUEUE',
        title: 'Skip the wait & track live studio tokens',
        cta: 'View Live Queue',
        colors: ['#1E1B4B', '#6A0DAD', '#EC1E79'] as [string, string, string],
        onPress: () => stackNav.navigate('QueueStatus'),
      },
    ],
    [stackNav, tabNav],
  );

  const promoCardWidth = Math.min(332, Math.max(256, layout.width - layout.horizontalPadding * 2 - 28));
  const promoSnapInterval = promoCardWidth + 12;
  const promoSideInset = Math.max(layout.horizontalPadding, (layout.width - promoCardWidth) / 2);
  const featCardW = Math.min(260, Math.max(226, layout.width - 90));

  const promoSlides = React.useMemo(() => {
    const featuredProd = shopBoot?.featured?.[0];
    const base: {
      id: string;
      tag: string;
      title: string;
      subtitle: string;
      cta: string;
      colors: [string, string];
      onPress: () => void;
    }[] = [
      {
        id: 'promo-code',
        tag: 'PROMO CODE · GLOW15',
        title: '15% Off First Booking',
        subtitle: 'Apply GLOW15 on studio or home-visit appointments.',
        cta: 'Use Code',
        colors: ['#6A0DAD', '#EC1E79'],
        onPress: () => {
          useUiStore.getState().toast('Promo code GLOW15 copied! Apply at checkout.', 'success');
          tabNav.navigate('DiscoverTab');
        },
      },
      {
        id: 'artist-offer',
        tag: 'ARTIST OFFER',
        title: 'Bridal & Festive Bundles',
        subtitle: 'Book makeup + mehndi together and save up to ₹1,500.',
        cta: 'Explore Offers',
        colors: ['#4C0080', '#B2168F'],
        onPress: () => stackNav.navigate('PackagesList'),
      },
      {
        id: 'product-order',
        tag: 'ORDER TRACKING',
        title: 'Track Your Shop Orders',
        subtitle: 'Live packing, courier & doorstep delivery updates.',
        cta: 'My Orders',
        colors: ['#1E1B4B', '#6A0DAD'],
        onPress: () => stackNav.navigate('ShopOrders'),
      },
      {
        id: 'featured-product',
        tag: 'FEATURED PRODUCT',
        title: featuredProd?.name ?? 'Artist-Curated Bridal Kit',
        subtitle: featuredProd
          ? `By ${featuredProd.sellerName} · Authentic salon formulation.`
          : 'Dermatologist-tested prep serums & festive essentials.',
        cta: 'Shop Now',
        colors: ['#9D174D', '#EC1E79'],
        onPress: () =>
          featuredProd
            ? stackNav.navigate('ShopProduct', { id: featuredProd.id })
            : tabNav.navigate('ShopTab'),
      },
    ];

    for (const b of boot?.banners ?? []) {
      base.push({
        id: `banner-${b.id}`,
        tag: 'ANNOUNCEMENT',
        title: b.title,
        subtitle: b.subtitle,
        cta: 'Explore',
        colors: ['#5B21B6', '#DB2777'],
        onPress: () => tabNav.navigate('DiscoverTab'),
      });
    }

    return base;
  }, [boot?.banners, shopBoot?.featured, stackNav, tabNav]);

  const loopedHeroSlides = React.useMemo(() => {
    if (heroSlides.length <= 1) return heroSlides;
    return [
      { ...heroSlides[heroSlides.length - 1], id: `${heroSlides[heroSlides.length - 1].id}-clone-start` },
      ...heroSlides,
      { ...heroSlides[0], id: `${heroSlides[0].id}-clone-end` },
    ];
  }, [heroSlides]);

  const loopedPromoSlides = React.useMemo(() => {
    if (promoSlides.length <= 1) return promoSlides;
    return [
      { ...promoSlides[promoSlides.length - 1], id: `${promoSlides[promoSlides.length - 1].id}-clone-start` },
      ...promoSlides,
      { ...promoSlides[0], id: `${promoSlides[0].id}-clone-end` },
    ];
  }, [promoSlides]);

  const heroVisualIdxRef = React.useRef(heroSlides.length > 1 ? 1 : 0);
  const promoVisualIdxRef = React.useRef(promoSlides.length > 1 ? 1 : 0);
  const heroResetTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const promoResetTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  // Position carousels on real first slide (index 1) on mount / layout change
  React.useEffect(() => {
    if (heroSlides.length > 1) {
      heroVisualIdxRef.current = 1;
      const t = setTimeout(() => {
        heroScrollRef.current?.scrollTo({ x: heroSnapInterval, animated: false });
      }, 0);
      return () => clearTimeout(t);
    }
  }, [heroSlides.length, heroSnapInterval]);

  React.useEffect(() => {
    if (promoSlides.length > 1) {
      promoVisualIdxRef.current = 1;
      const t = setTimeout(() => {
        promoScrollRef.current?.scrollTo({ x: promoSnapInterval, animated: false });
      }, 0);
      return () => clearTimeout(t);
    }
  }, [promoSlides.length, promoSnapInterval]);

  // Keep refs synced for auto-swipe intervals
  React.useEffect(() => {
    heroIdxRef.current = heroIdx;
  }, [heroIdx]);

  React.useEffect(() => {
    promoIdxRef.current = promoIdx;
  }, [promoIdx]);

  // Seamless forward-only Auto-swipe Hero Carousel (every 4s, pauses on drag)
  React.useEffect(() => {
    const count = heroSlides.length;
    if (reduceMotion || count <= 1) return;
    const timer = setInterval(() => {
      if (heroPausedRef.current) return;
      const nextVisual = heroVisualIdxRef.current + 1;
      heroVisualIdxRef.current = nextVisual;
      const realIdx = (nextVisual - 1 + count) % count;
      heroIdxRef.current = realIdx;
      setHeroIdx(realIdx);
      heroScrollRef.current?.scrollTo({ x: nextVisual * heroSnapInterval, animated: true });
      if (nextVisual === count + 1) {
        if (heroResetTimerRef.current) clearTimeout(heroResetTimerRef.current);
        heroResetTimerRef.current = setTimeout(() => {
          heroVisualIdxRef.current = 1;
          heroScrollRef.current?.scrollTo({ x: heroSnapInterval, animated: false });
        }, 420);
      }
    }, 4000);
    return () => {
      clearInterval(timer);
      if (heroResetTimerRef.current) clearTimeout(heroResetTimerRef.current);
    };
  }, [heroSlides.length, heroSnapInterval, reduceMotion]);

  // Seamless forward-only Auto-swipe Offers & Highlights Carousel (every 3.5s, pauses on drag)
  React.useEffect(() => {
    const count = promoSlides.length;
    if (reduceMotion || count <= 1) return;
    const timer = setInterval(() => {
      if (promoPausedRef.current) return;
      const nextVisual = promoVisualIdxRef.current + 1;
      promoVisualIdxRef.current = nextVisual;
      const realIdx = (nextVisual - 1 + count) % count;
      promoIdxRef.current = realIdx;
      setPromoIdx(realIdx);
      promoScrollRef.current?.scrollTo({ x: nextVisual * promoSnapInterval, animated: true });
      if (nextVisual === count + 1) {
        if (promoResetTimerRef.current) clearTimeout(promoResetTimerRef.current);
        promoResetTimerRef.current = setTimeout(() => {
          promoVisualIdxRef.current = 1;
          promoScrollRef.current?.scrollTo({ x: promoSnapInterval, animated: false });
        }, 420);
      }
    }, 3500);
    return () => {
      clearInterval(timer);
      if (promoResetTimerRef.current) clearTimeout(promoResetTimerRef.current);
    };
  }, [promoSlides.length, promoSnapInterval, reduceMotion]);

  const liveQueueArtists = React.useMemo(
    () => (boot?.nearby ?? []).filter((a) => Boolean(a.queueLive)).slice(0, 2),
    [boot?.nearby],
  );

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={{ paddingBottom: layout.bottomSafePadding + 30 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={bootLoading} onRefresh={loadAll} tintColor={tokens.primary} />}
      >
        {/* Stitch Top Header */}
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
                style={[
                  styles.locPillBtn,
                  {
                    backgroundColor: tokens.card,
                    borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.05)',
                  },
                ]}
              >
                <MapPin size={14} color={tokens.primary} />
                <Text style={[styles.locPillTxt, { color: tokens.fg }]} numberOfLines={1}>
                  {discoverLoc?.label ?? cfg.defaultCity}
                </Text>
                <ChevronDown size={14} color={tokens.mutedFg} />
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
                      borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.05)',
                    },
                  ]}
                >
                  <Bell size={18} color={tokens.fg} />
                  {unread > 0 ? (
                    <View style={[styles.unreadDot, { backgroundColor: tokens.accent }]} />
                  ) : null}
                </Pressable>

                <PressableScale
                  accessibilityLabel="Open account profile"
                  onPress={() => tabNav.navigate('ProfileTab')}
                >
                  <Avatar uri={user?.avatarUrl} name={user?.name ?? 'Guest'} size={42} />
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
                Curated beauty & wellness · at studio or your home
              </Text>
            </View>

            {/* Stitch Rounded Pill Search Bar */}
            <PressableScale
              accessibilityLabel="Search artists, bridal makeup, mehndi, spa"
              onPress={() => tabNav.navigate('DiscoverTab')}
              scaleTo={0.985}
              style={[
                styles.searchBar,
                {
                  backgroundColor: tokens.card,
                  borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.05)',
                },
              ]}
            >
              <Search size={17} color={tokens.primary} />
              <Text style={[styles.searchPlaceholder, { color: tokens.mutedFg }]} numberOfLines={1}>
                Search artists, bridal makeup, mehndi, spa…
              </Text>
              <View style={[styles.searchFilterCircle, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' }]}>
                <SlidersHorizontal size={14} color={tokens.primary} />
              </View>
            </PressableScale>
          </ResponsiveContainer>
        </View>

        <ResponsiveContainer style={[styles.body, { paddingHorizontal: layout.horizontalPadding }]}>
          {/* Auto-Swiping Editorial Hero Banner Carousel */}
          <View style={{ marginBottom: 24 }}>
            <ScrollView
              ref={heroScrollRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              decelerationRate="fast"
              snapToInterval={heroSnapInterval}
              snapToAlignment="start"
              scrollEventThrottle={16}
              onScrollBeginDrag={() => {
                heroPausedRef.current = true;
                if (heroResetTimerRef.current) clearTimeout(heroResetTimerRef.current);
              }}
              onScrollEndDrag={() => {
                heroPausedRef.current = false;
              }}
              onMomentumScrollEnd={(e) => {
                const count = heroSlides.length;
                if (count <= 1) return;
                const vIdx = Math.round(e.nativeEvent.contentOffset.x / heroSnapInterval);
                if (vIdx === 0) {
                  heroVisualIdxRef.current = count;
                  heroScrollRef.current?.scrollTo({ x: count * heroSnapInterval, animated: false });
                  setHeroIdx(count - 1);
                } else if (vIdx >= count + 1) {
                  heroVisualIdxRef.current = 1;
                  heroScrollRef.current?.scrollTo({ x: heroSnapInterval, animated: false });
                  setHeroIdx(0);
                } else {
                  heroVisualIdxRef.current = vIdx;
                  setHeroIdx(vIdx - 1);
                }
              }}
              onScroll={(e) => {
                const count = heroSlides.length;
                if (count <= 1) return;
                const vIdx = Math.round(e.nativeEvent.contentOffset.x / heroSnapInterval);
                const realIdx = (vIdx - 1 + count) % count;
                if (realIdx !== heroIdx) {
                  setHeroIdx(realIdx);
                }
              }}
              style={{ flexGrow: 0, marginHorizontal: -layout.horizontalPadding }}
              contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 12 }}
            >
              {loopedHeroSlides.map((slide) => (
                <Card
                  key={slide.id}
                  tone="elevated"
                  onPress={slide.onPress}
                  style={{
                    width: heroCardWidth,
                    height: 184,
                    padding: 0,
                    borderRadius: 24,
                    overflow: 'hidden',
                    borderWidth: 0,
                  }}
                >
                  <LinearGradient
                    colors={slide.colors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.heroSlideGrad}
                  >
                    <View style={styles.heroPromoRow}>
                      <View style={styles.heroPromoTextCol}>
                        <View style={styles.heroEyebrowPill}>
                          <Sparkles size={11} color="#E6B454" />
                          <Text style={styles.heroEyebrowTxt} numberOfLines={1}>
                            {slide.tag}
                          </Text>
                        </View>
                        <Text style={styles.heroPromoTitle} numberOfLines={2}>
                          {slide.title}
                        </Text>
                        <View style={styles.heroPromoCtaPill}>
                          <Text style={[styles.heroPromoCtaTxt, { color: slide.colors[0] }]}>
                            {slide.cta}
                          </Text>
                          <ArrowRight size={13} color={slide.colors[0]} />
                        </View>
                      </View>
                      <View style={styles.heroLogoOrb}>
                        <Image
                          source={require('../../../assets/logo-mark.png')}
                          style={styles.heroLogoImg}
                          resizeMode="contain"
                        />
                      </View>
                    </View>
                  </LinearGradient>
                </Card>
              ))}
            </ScrollView>
            <View style={styles.swiperDotsRow}>
              {heroSlides.map((s, i) => (
                <View
                  key={`hero-dot-${s.id}`}
                  style={[
                    styles.swiperDot,
                    {
                      width: i === heroIdx ? 20 : 6,
                      backgroundColor:
                        i === heroIdx
                          ? tokens.primary
                          : isDark
                            ? 'rgba(255,255,255,0.2)'
                            : 'rgba(106,13,173,0.2)',
                    },
                  ]}
                />
              ))}
            </View>
          </View>

          {/* Stitch Category Pills Row */}
          {(boot?.categories?.length ?? 0) > 0 ? (
            <View style={styles.sectionCompact}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginHorizontal: -layout.horizontalPadding }}
                contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, paddingVertical: 4, gap: 9 }}
              >
                {(boot?.categories ?? []).slice(0, 12).map((cat, idx) => {
                  const isPink = idx % 2 === 1;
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
                          borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.05)',
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.catIconCircle,
                          {
                            backgroundColor: isPink ? tokens.tintB : isDark ? tokens.tintA : '#EEE5FF',
                          },
                        ]}
                      >
                        <LucideIcon name={cat.icon} size={15} color={isPink ? tokens.accent : tokens.primary} />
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

          {/* Redesigned Quick Actions Bento Row (uniform height & alignment) */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ flexGrow: 0, marginHorizontal: -layout.horizontalPadding, marginBottom: 28 }}
            contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, paddingVertical: 4, gap: 10 }}
          >
            {quickActions.map((item) => {
              const IconComp = item.Icon;
              const iconBg =
                item.tone === 'pink'
                  ? tokens.tintB
                  : item.tone === 'gold'
                    ? isDark ? 'rgba(230,180,84,0.18)' : '#FFF7E6'
                    : isDark ? tokens.tintA : '#EEE5FF';
              const iconColor =
                item.tone === 'pink'
                  ? tokens.accent
                  : item.tone === 'gold'
                    ? tokens.goldInk
                    : tokens.primary;
              return (
                <Card
                  key={item.key}
                  tone="elevated"
                  onPress={item.onPress}
                  style={{
                    width: 98,
                    height: 92,
                    borderRadius: 20,
                    borderWidth: 1,
                    padding: 10,
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.05)',
                    shadowColor: '#0F0F14',
                    shadowOpacity: 0.04,
                    shadowRadius: 10,
                    shadowOffset: { width: 0, height: 3 },
                    elevation: 2,
                  }}
                >
                  <View style={[styles.quickActionIconWell, { backgroundColor: iconBg }]}>
                    <IconComp size={18} color={iconColor} strokeWidth={2} />
                  </View>
                  <Text style={[styles.quickActionTitle, { color: tokens.fg }]} numberOfLines={1}>
                    {item.label}
                  </Text>
                  <Text style={[styles.quickActionSub, { color: tokens.mutedFg }]} numberOfLines={1}>
                    {item.sub}
                  </Text>
                </Card>
              );
            })}
          </ScrollView>

          {reloadingLocation || (bootLoading && !boot) ? <HomeSkeleton /> : null}

          {/* Active Live Queue Ticket */}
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

          {/* Upcoming Appointment */}
          {boot?.upcoming ? (
            <Card
              tone="elevated"
              onPress={() => tabNav.navigate('AppointmentsTab')}
              style={{
                marginBottom: 26,
                borderRadius: 22,
                borderWidth: 1,
                padding: 15,
                borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
                shadowColor: '#0F0F14',
                shadowOpacity: 0.05,
                shadowRadius: 14,
                shadowOffset: { width: 0, height: 5 },
                elevation: 2,
              }}
            >
              <View style={styles.upcomingRow}>
                <View style={[styles.upcomingCalBadge, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' }]}>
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

          {/* Redesigned Top Rated Near You Smooth Carousel */}
          {(boot?.featured?.length ?? 0) > 0 ? (
            <View style={styles.sectionBlock}>
              <SectionHeader
                title="Top Rated Near You"
                subtitle="Verified artists & salons"
                actionLabel="See all"
                onAction={() => tabNav.navigate('DiscoverTab')}
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                decelerationRate="fast"
                snapToInterval={featCardW + 14}
                snapToAlignment="start"
                scrollEventThrottle={16}
                style={{ flexGrow: 0, marginHorizontal: -layout.horizontalPadding }}
                contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, paddingVertical: 6, gap: 14 }}
              >
                {(boot?.featured ?? []).map((a) => {
                  const cover = resolveMediaUrl(a.coverUrl ?? a.avatarUrl);
                  const isFav = favoriteIds.has(a.id);
                  return (
                    <Card
                      key={a.id}
                      tone="elevated"
                      onPress={() => stackNav.navigate('ArtistDetail', { id: a.id })}
                      style={{
                        width: featCardW,
                        padding: 0,
                        borderRadius: 24,
                        overflow: 'hidden',
                        borderWidth: 1,
                        borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.05)',
                        backgroundColor: tokens.card,
                        shadowColor: '#0F0F14',
                        shadowOpacity: 0.06,
                        shadowRadius: 16,
                        shadowOffset: { width: 0, height: 6 },
                        elevation: 3,
                      }}
                    >
                      <View style={styles.featMediaBox}>
                        {cover ? (
                          <Image source={{ uri: cover }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                        ) : (
                          <LinearGradient colors={[tokens.cta1, tokens.cta2, tokens.cta3]} style={StyleSheet.absoluteFill} />
                        )}
                        <LinearGradient
                          colors={['rgba(15,15,20,0.12)', 'rgba(15,15,20,0.02)', 'rgba(15,15,20,0.48)']}
                          locations={[0, 0.45, 1]}
                          style={StyleSheet.absoluteFill}
                        />
                        <View style={styles.featTopBar}>
                          <View style={styles.featBadge}>
                            <Star size={11} color="#E6B454" fill="#E6B454" />
                            <Text style={[styles.featBadgeTxt, TYPE.tabular]}>
                              {a.rating.toFixed(1)} ({a.reviewCount})
                            </Text>
                          </View>
                          <View style={styles.favCircle}>
                            <Heart
                              size={13}
                              color={isFav ? '#EC1E79' : '#FFFFFF'}
                              fill={isFav ? '#EC1E79' : 'transparent'}
                            />
                          </View>
                        </View>
                        {a.distanceLabel ? (
                          <View style={styles.featDistFloat}>
                            <MapPin size={10} color="#FFFFFF" />
                            <Text style={styles.featDistTxt}>
                              {a.distanceLabel}{a.homeService ? ' · Home' : ''}
                            </Text>
                          </View>
                        ) : null}
                      </View>
                      <View style={styles.featBody}>
                        <View style={styles.featTitleRow}>
                          <Text style={[styles.featTitle, { color: tokens.fg, flexShrink: 1 }]} numberOfLines={1}>
                            {a.businessName}
                          </Text>
                          <BadgeCheck size={14} color="#E6B454" />
                        </View>
                        <Text style={[styles.featSvc, { color: tokens.mutedFg }]} numberOfLines={1}>
                          {a.popularService} · {a.area}
                        </Text>
                        <View style={[styles.featMetaRow, { borderTopColor: tokens.border }]}>
                          <View style={styles.featPriceWrap}>
                            <Text style={[styles.featFromTxt, { color: tokens.mutedFg }]}>From </Text>
                            <Money amount={a.startingPrice} style={{ fontSize: 15, color: tokens.fg, fontWeight: '800' }} />
                          </View>
                          <LinearGradient
                            colors={[tokens.cta1, tokens.cta3]}
                            start={{ x: 0, y: 0.5 }}
                            end={{ x: 1, y: 0.5 }}
                            style={styles.featBookPill}
                          >
                            <Text style={styles.featBookPillTxt}>Book</Text>
                          </LinearGradient>
                        </View>
                      </View>
                    </Card>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}

          {/* Multiple Uniform-Height Announcements / Promo / Offer / Order / Product Swiper */}
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Offers & Highlights"
              subtitle="Promos, artist deals & shop drops"
            />
            <ScrollView
              ref={promoScrollRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              decelerationRate="fast"
              snapToInterval={promoSnapInterval}
              snapToAlignment="center"
              scrollEventThrottle={16}
              onScrollBeginDrag={() => {
                promoPausedRef.current = true;
                if (promoResetTimerRef.current) clearTimeout(promoResetTimerRef.current);
              }}
              onScrollEndDrag={() => {
                promoPausedRef.current = false;
              }}
              onMomentumScrollEnd={(e) => {
                const count = promoSlides.length;
                if (count <= 1) return;
                const vIdx = Math.round(e.nativeEvent.contentOffset.x / promoSnapInterval);
                if (vIdx === 0) {
                  promoVisualIdxRef.current = count;
                  promoScrollRef.current?.scrollTo({ x: count * promoSnapInterval, animated: false });
                  setPromoIdx(count - 1);
                } else if (vIdx >= count + 1) {
                  promoVisualIdxRef.current = 1;
                  promoScrollRef.current?.scrollTo({ x: promoSnapInterval, animated: false });
                  setPromoIdx(0);
                } else {
                  promoVisualIdxRef.current = vIdx;
                  setPromoIdx(vIdx - 1);
                }
              }}
              onScroll={(e) => {
                const count = promoSlides.length;
                if (count <= 1) return;
                const vIdx = Math.round(e.nativeEvent.contentOffset.x / promoSnapInterval);
                const realIdx = (vIdx - 1 + count) % count;
                if (realIdx !== promoIdx) {
                  setPromoIdx(realIdx);
                }
              }}
              style={{ flexGrow: 0, marginHorizontal: -layout.horizontalPadding }}
              contentContainerStyle={{ paddingHorizontal: promoSideInset, gap: 12 }}
            >
              {loopedPromoSlides.map((slide) => (
                <Card
                  key={slide.id}
                  tone="elevated"
                  onPress={slide.onPress}
                  style={{
                    width: promoCardWidth,
                    height: 148,
                    padding: 0,
                    borderRadius: 24,
                    overflow: 'hidden',
                    borderWidth: 0,
                  }}
                >
                  <LinearGradient
                    colors={slide.colors}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.promoSlideInner}
                  >
                    <View style={styles.promoSlideTop}>
                      <View style={styles.bannerTagPill}>
                        <Sparkles size={11} color="#E6B454" />
                        <Text style={styles.bannerTag} numberOfLines={1}>
                          {slide.tag}
                        </Text>
                      </View>
                      <ArrowRight size={15} color="rgba(255,255,255,0.9)" />
                    </View>
                    <View style={styles.promoSlideCopy}>
                      <Text style={styles.bannerTitle} numberOfLines={1}>
                        {slide.title}
                      </Text>
                      <Text style={styles.bannerSub} numberOfLines={2}>
                        {slide.subtitle}
                      </Text>
                    </View>
                    <View style={styles.promoSlideCta}>
                      <Text style={[styles.promoSlideCtaTxt, { color: slide.colors[0] }]}>
                        {slide.cta}
                      </Text>
                      <ArrowRight size={11} color={slide.colors[0]} />
                    </View>
                  </LinearGradient>
                </Card>
              ))}
            </ScrollView>
            <View style={styles.swiperDotsRow}>
              {promoSlides.map((s, i) => (
                <View
                  key={`dot-${s.id}`}
                  style={[
                    styles.swiperDot,
                    {
                      width: i === promoIdx ? 18 : 6,
                      backgroundColor: i === promoIdx ? tokens.primary : isDark ? 'rgba(255,255,255,0.2)' : 'rgba(106,13,173,0.2)',
                    },
                  ]}
                />
              ))}
            </View>
          </View>

          {/* Stitch: Live Queue Available Section */}
          {liveQueueArtists.length > 0 ? (
            <View style={styles.sectionBlock}>
              <SectionHeader
                title="Live Queue Available"
                subtitle="Instant walk-in tokens right now"
                actionLabel="View queue"
                onAction={() => stackNav.navigate('QueueStatus')}
              />
              <View style={styles.queueAvailCol}>
                {liveQueueArtists.map((a) => (
                  <PressableScale
                    key={`q-${a.id}`}
                    onPress={() => stackNav.navigate('QueueJoin', { artistId: a.id })}
                    style={[
                      styles.queueAvailCard,
                      {
                        backgroundColor: tokens.card,
                        borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
                      },
                    ]}
                  >
                    <Avatar uri={a.avatarUrl} name={a.businessName} size={46} />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={[styles.queueAvailTitle, { color: tokens.fg }]} numberOfLines={1}>
                        {a.businessName}
                      </Text>
                      <Text style={[styles.queueAvailSub, { color: tokens.mutedFg }]} numberOfLines={1}>
                        {a.area} · {a.queueLive?.waiting ?? 0} waiting
                      </Text>
                    </View>
                    <View style={[styles.waitTimePill, { backgroundColor: tokens.tintB }]}>
                      <PulseDot color="#22C55E" size={6} />
                      <Text style={[styles.waitTimeTxt, { color: tokens.accent }]}>
                        ~{Math.max(10, (a.queueLive?.waiting ?? 1) * 8)} min
                      </Text>
                    </View>
                  </PressableScale>
                ))}
              </View>
            </View>
          ) : null}

          {/* Frequently Visited Products (scoped to logged-in user, max 5) */}
          {visitedProducts.length > 0 ? (
            <View style={styles.sectionBlock}>
              <SectionHeader
                title="Frequently Visited"
                subtitle="Products you viewed recently"
                actionLabel="See shop"
                onAction={() => tabNav.navigate('ShopTab')}
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginHorizontal: -layout.horizontalPadding }}
                contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, paddingVertical: 4, gap: 12 }}
              >
                {visitedProducts.map((p) => {
                  const uri = resolveMediaUrl(p.imageUrl);
                  return (
                    <PressableScale
                      key={p.id}
                      accessibilityLabel={`Open ${p.name}`}
                      onPress={() => stackNav.navigate('ShopProduct', { id: p.id })}
                      style={[
                        styles.visitedCard,
                        {
                          backgroundColor: tokens.card,
                          borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.05)',
                        },
                      ]}
                    >
                      <View style={styles.visitedImgWrap}>
                        {uri ? (
                          <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                        ) : (
                          <View
                            style={[
                              StyleSheet.absoluteFill,
                              {
                                backgroundColor: isDark ? tokens.tintA : '#EEE5FF',
                                alignItems: 'center',
                                justifyContent: 'center',
                              },
                            ]}
                          >
                            <ShoppingBag size={24} color={tokens.primary} />
                          </View>
                        )}
                        {p.visitCount > 1 ? (
                          <View style={[styles.visitCountBadge, { backgroundColor: tokens.primary }]}>
                            <Text style={styles.visitCountTxt}>{p.visitCount}×</Text>
                          </View>
                        ) : null}
                      </View>
                      <View style={styles.visitedBody}>
                        <Text style={[styles.visitedSeller, { color: tokens.primary }]} numberOfLines={1}>
                          {p.sellerName}
                        </Text>
                        <Text style={[styles.visitedTitle, { color: tokens.fg }]} numberOfLines={2}>
                          {p.name}
                        </Text>
                        <View style={styles.visitedFooter}>
                          <Money amount={p.price} style={{ fontSize: 14, fontWeight: '800', color: tokens.fg }} />
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                            <Star size={11} color="#E6B454" fill="#E6B454" />
                            <Text style={[styles.visitedRating, { color: tokens.mutedFg }]}>
                              {p.rating.toFixed(1)}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </PressableScale>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}

          {/* Discover Near You List */}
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
                        borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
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
                          <View style={[styles.nearModePill, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' }]}>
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
                        <Money amount={a.startingPrice} style={{ fontSize: 14.5, color: tokens.fg, fontWeight: '800' }} />
                      </View>
                      <View style={styles.nearActionWrap}>
                        <Text style={[styles.nearBookTxt, { color: tokens.primary }]}>View Studio</Text>
                        <View style={[styles.nearChevronCircle, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' }]}>
                          <ChevronRight size={14} color={tokens.primary} />
                        </View>
                      </View>
                    </View>
                  </PressableScale>
                ))}
              </View>
            </View>
          ) : null}

          {/* Stitch: Curated Shop Essentials Preview Strip */}
          <PressableScale
            onPress={() => tabNav.navigate('ShopTab')}
            style={[
              styles.shopPromoStrip,
              {
                backgroundColor: isDark ? tokens.card : '#FFE8F1',
                borderColor: isDark ? tokens.border : 'rgba(236,30,121,0.12)',
              },
            ]}
          >
            <View style={[styles.shopIconCircle, { backgroundColor: tokens.card }]}>
              <ShoppingBag size={20} color={tokens.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.shopStripTitle, { color: tokens.fg }]}>Curated Shop Essentials</Text>
              <Text style={[styles.shopStripSub, { color: tokens.mutedFg }]}>
                Artist-picked bridal kits, serums & mehndi cones
              </Text>
            </View>
            <View style={[styles.shopStripArrow, { backgroundColor: tokens.primary }]}>
              <ArrowRight size={14} color="#FFFFFF" />
            </View>
          </PressableScale>
        </ResponsiveContainer>
      </ScrollView>

      <LocationPickerSheet
        visible={locSheetOpen}
        onClose={closeLocSheet}
        onLocationChanged={() => void handleLocationReload()}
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
  headerShell: { paddingBottom: 12 },
  topBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  locPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    minHeight: 40,
    maxWidth: '68%',
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  locPillTxt: { fontSize: 13.5, fontWeight: '700', flexShrink: 1 },
  topActionIcons: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  iconCircleBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F0F14',
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  unreadDot: {
    position: 'absolute',
    top: 9,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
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
    height: 52,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  searchPlaceholder: { fontSize: 13.5, fontWeight: '500', flex: 1 },
  searchFilterCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { paddingTop: 6 },
  heroSlideGrad: {
    flex: 1,
    paddingVertical: 18,
    paddingHorizontal: 18,
    justifyContent: 'center',
  },
  heroPromoCard: {
    borderRadius: 24,
    paddingVertical: 20,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  heroPromoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroPromoTextCol: { flex: 1, minWidth: 0 },
  heroEyebrowPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.16)',
    marginBottom: 8,
  },
  heroEyebrowTxt: { color: '#FFFFFF', fontSize: 9.5, fontWeight: '800', letterSpacing: 1.1 },
  heroPromoTitle: { color: '#FFFFFF', fontSize: 18.5, fontWeight: '800', lineHeight: 24 },
  heroPromoCtaPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    marginTop: 12,
  },
  heroPromoCtaTxt: { color: '#6A0DAD', fontSize: 12.5, fontWeight: '800', includeFontPadding: false },
  heroLogoOrb: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLogoImg: { width: 52, height: 52 },
  sectionCompact: { marginBottom: 22 },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    minHeight: 46,
    paddingVertical: 7,
    paddingLeft: 8,
    paddingRight: 15,
    borderRadius: 999,
    borderWidth: 1,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  catIconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catPillLabel: { fontSize: 13, fontWeight: '700', includeFontPadding: false },
  quickActionIconWell: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  quickActionTitle: {
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
    includeFontPadding: false,
  },
  quickActionSub: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
    includeFontPadding: false,
  },
  promoSlideInner: {
    flex: 1,
    paddingHorizontal: 18,
    paddingVertical: 15,
    justifyContent: 'space-between',
  },
  promoSlideTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  promoSlideCopy: { gap: 3 },
  promoSlideCta: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  promoSlideCtaTxt: { fontSize: 11.5, fontWeight: '800', includeFontPadding: false },
  swiperDotsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, marginTop: 10 },
  swiperDot: { height: 6, borderRadius: 3 },
  quickDockItem: { width: 68, alignItems: 'center' },
  quickDockIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickDockLabel: {
    fontSize: 11.5,
    fontWeight: '700',
    marginTop: 7,
    textAlign: 'center',
    includeFontPadding: false,
  },
  liveTicketCard: { marginBottom: 24, borderRadius: 24, padding: 16 },
  ticketRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tokenSquircle: {
    width: 48,
    height: 48,
    borderRadius: 16,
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
  ticketTitle: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '800' },
  ticketSub: { color: 'rgba(255,255,255,0.88)', fontSize: 12.5, marginTop: 2 },
  upcomingCard: {
    marginBottom: 20,
    borderRadius: 22,
    borderWidth: 1,
    padding: 15,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.05,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
    elevation: 2,
  },
  upcomingRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  upcomingCalBadge: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  upcomingTopMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  upcomingTitle: { fontSize: 15, fontWeight: '800', marginTop: 6 },
  upcomingSub: { fontSize: 12, marginTop: 2 },
  sectionBlock: { marginBottom: 30 },
  featCard: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.06,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  featMediaWrap: { padding: 10, paddingBottom: 0 },
  featMediaBox: {
    height: 146,
    padding: 12,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  featTopBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  featBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(15,15,20,0.72)',
  },
  featBadgeTxt: { color: '#FFFFFF', fontSize: 11, fontWeight: '700', includeFontPadding: false },
  favCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(15,15,20,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featBottomTagRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(15,15,20,0.68)',
  },
  verifiedTagTxt: { color: '#FFFFFF', fontSize: 10, fontWeight: '700', includeFontPadding: false },
  featDistBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(15,15,20,0.68)',
  },
  featDistTxt: { color: '#FFFFFF', fontSize: 10, fontWeight: '700', includeFontPadding: false },
  featTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  featDistFloat: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(15,15,20,0.68)',
  },
  featBookPill: {
    paddingHorizontal: 15,
    paddingVertical: 7,
    borderRadius: 999,
  },
  featBookPillTxt: { color: '#FFFFFF', fontSize: 12, fontWeight: '800', includeFontPadding: false },
  featBody: { padding: 14, gap: 4 },
  featTitle: { fontSize: 16, fontWeight: '800', letterSpacing: -0.2 },
  featSvc: { fontSize: 12.5, fontWeight: '500' },
  featMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    marginTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  featPriceWrap: { flexDirection: 'row', alignItems: 'baseline' },
  featFromTxt: { fontSize: 11.5, fontWeight: '500' },
  featArrowCircle: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  queueAvailCol: { gap: 10 },
  queueAvailCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 20,
    borderWidth: 1,
    padding: 13,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  queueAvailTitle: { fontSize: 14.5, fontWeight: '800' },
  queueAvailSub: { fontSize: 12, marginTop: 2 },
  waitTimePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  waitTimeTxt: { fontSize: 11.5, fontWeight: '800', includeFontPadding: false },
  bannerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  bannerTagPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  bannerTag: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  bannerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', letterSpacing: -0.2 },
  bannerSub: { color: 'rgba(255,255,255,0.88)', fontSize: 12.5, marginTop: 5, lineHeight: 18 },
  visitedCard: {
    width: 158,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#0F0F14',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  visitedImgWrap: {
    width: '100%',
    height: 118,
    position: 'relative',
  },
  visitCountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
  },
  visitCountTxt: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', includeFontPadding: false },
  visitedBody: { padding: 10, gap: 3 },
  visitedSeller: { fontSize: 9.5, fontWeight: '800', letterSpacing: 0.4, textTransform: 'uppercase' },
  visitedTitle: { fontSize: 13, fontWeight: '700', lineHeight: 17, minHeight: 34 },
  visitedFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  visitedRating: { fontSize: 11, fontWeight: '700' },
  nearCardsCol: { gap: 12 },
  nearItemCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 14,
    gap: 12,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.05,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 5 },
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
  nearModePill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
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
  nearBookTxt: { fontSize: 12.5, fontWeight: '800', includeFontPadding: false },
  nearChevronCircle: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  queueInlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  shopPromoStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    borderRadius: 22,
    borderWidth: 1,
    padding: 15,
    marginBottom: 8,
  },
  shopIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shopStripTitle: { fontSize: 15, fontWeight: '800' },
  shopStripSub: { fontSize: 12, marginTop: 2, lineHeight: 16 },
  shopStripArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
