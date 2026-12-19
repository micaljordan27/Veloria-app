import * as React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation, useRoute, useScrollToTop, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Heart,
  Lock,
  MapPin,
  Minus,
  Package,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Truck,
} from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { SERIF_FONT } from '../../config/theme';
import {
  BookingListSkeleton,
  BottomSheet,
  Card,
  Chip,
  DetailSheetSkeleton,
  EmptyState,
  FadeInView,
  FocusStatusBar,
  GradCard,
  Money,
  OutlineButton,
  PressableScale,
  PrimaryButton,
  ProductDetailSkeleton,
  ResponsiveContainer,
  ScreenHeader,
  SectionHeader,
  SegmentedControl,
  ShopSkeleton,
  SkeletonList,
  StarRow,
  StatusPill,
  StepProgressBar,
  StickyFooter,
  TextField,
  useReduceMotion,
} from '../../components/ui';
import { AddressSheet } from '../../components/shared/AddressSheet';
import { PaymentModal } from '../../components/shared/PaymentModal';
import { SHOP_CANCELLABLE, SHOP_ORDER_STATUS_HEX, SHOP_RETURNABLE } from '../../config/constants';
import { api, resolveMediaUrl } from '../../services/apiClient';
import { addressShortLine, addressTitle, fmtDate, money } from '../../services/format';
import { KEYBOARD_BEHAVIOR, useResponsiveLayout } from '../../hooks';
import { useAuthStore, useCustomerStore, useShopStore, useUiStore } from '../../store';
import type { CustomerStackParamList } from '../../types/navigation';
import type { ShopProductCard } from '../../types/veloria';

type Nav = NativeStackNavigationProp<CustomerStackParamList>;

const ProductCardTile = React.memo(function ProductCardTile({
  item,
  width = 166,
}: {
  item: ShopProductCard;
  width?: number | '48%';
}) {
  const { tokens, isDark } = useTheme();
  const navigation = useNavigation<Nav>();
  const wishlistIds = useShopStore((s) => s.wishlistIds);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);
  const wished = wishlistIds.includes(item.id);
  const uri = resolveMediaUrl(item.imageUrl);
  const discountPct = item.mrp && item.mrp > item.price ? Math.round((1 - item.price / item.mrp) * 100) : 0;

  return (
    <Card
      tone="elevated"
      onPress={() => navigation.navigate('ShopProduct', { id: item.id })}
      style={{
        width,
        padding: 0,
        overflow: 'hidden',
        borderRadius: 22,
        borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
        shadowColor: '#0F0F14',
        shadowOpacity: 0.05,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 5 },
        elevation: 2,
      }}
    >
      <View style={{ padding: 8, paddingBottom: 0 }}>
        <View style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', backgroundColor: tokens.muted }}>
          {uri ? (
            <Image source={{ uri }} style={{ width: '100%', height: 146 }} resizeMode="cover" />
          ) : (
            <View style={{ width: '100%', height: 146, backgroundColor: isDark ? tokens.tintA : '#EEE5FF', alignItems: 'center', justifyContent: 'center' }}>
              <ShoppingBag size={28} color={tokens.primary} />
            </View>
          )}
          {discountPct > 0 ? (
            <View style={[styles.discBadge, { backgroundColor: tokens.accent }]}>
              <Text style={styles.discBadgeTxt}>{discountPct}% OFF</Text>
            </View>
          ) : null}
          <PressableScale
            accessibilityLabel={wished ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
            onPress={() => void toggleWishlist(item.id)}
            style={[styles.wishFloat, { backgroundColor: 'rgba(255,255,255,0.92)' }]}
          >
            <Heart size={14} color={wished ? '#EC1E79' : '#57534E'} fill={wished ? '#EC1E79' : 'none'} />
          </PressableScale>
        </View>
      </View>
      <View style={{ padding: 12, paddingTop: 10 }}>
        <Text style={{ fontSize: 10, color: tokens.primary, fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase' }} numberOfLines={1}>
          {item.sellerName}
        </Text>
        <Text style={{ fontSize: 13.5, fontWeight: '700', color: tokens.fg, marginTop: 3, lineHeight: 18, minHeight: 36 }} numberOfLines={2}>
          {item.name}
        </Text>
        <View style={{ marginTop: 4 }}>
          <StarRow rating={item.rating} count={item.reviewCount} />
        </View>
        <View style={styles.tileFooterRow}>
          <View style={styles.priceRow}>
            <Money amount={item.price} style={{ fontSize: 15, fontWeight: '800', color: tokens.fg }} />
            {item.mrp && item.mrp > item.price ? (
              <Text style={{ fontSize: 11, color: tokens.mutedFg, textDecorationLine: 'line-through' }}>
                {money(item.mrp)}
              </Text>
            ) : null}
          </View>
          <View style={[styles.tileAddCircle, { backgroundColor: tokens.primary }]}>
            <Plus size={14} color="#FFFFFF" strokeWidth={2.6} />
          </View>
        </View>
      </View>
    </Card>
  );
});

export function ShopHomeScreen() {
  const { tokens, isDark } = useTheme();
  const layout = useResponsiveLayout();
  const reduceMotion = useReduceMotion();
  const navigation = useNavigation<Nav>();
  const scrollRef = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scrollRef);
  const boot = useShopStore((s) => s.boot);
  const loading = useShopStore((s) => s.bootLoading);
  const loadBoot = useShopStore((s) => s.loadBoot);
  const cartCount = useShopStore((s) => s.cartCount);
  const loadCart = useShopStore((s) => s.loadCart);
  const loadWishlist = useShopStore((s) => s.loadWishlist);

  const [bannerIdx, setBannerIdx] = React.useState(0);
  const bannerScrollRef = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const bannerPausedRef = React.useRef(false);
  const bannerVisualIdxRef = React.useRef(1);
  const bannerResetTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadAll = React.useCallback(async () => {
    await Promise.all([loadBoot(true), loadCart(), loadWishlist()]);
  }, [loadBoot, loadCart, loadWishlist]);

  React.useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const tileWidth = layout.getTileWidth(layout.gridColumns, layout.horizontalPadding * 2, 10, layout.contentMaxWidth);
  const bannerWidth = Math.min(340, Math.max(260, layout.width - layout.horizontalPadding * 2 - 20));
  const bannerSnap = bannerWidth + 12;
  const bannerSideInset = Math.max(layout.horizontalPadding, (layout.width - bannerWidth) / 2);

  const shopSlides = React.useMemo(() => {
    const slides: {
      id: string;
      tag: string;
      title: string;
      subtitle: string;
      cta: string;
      colors: [string, string, string];
      onPress: () => void;
    }[] = (boot?.banners ?? []).map((b, i) => ({
      id: b.id,
      tag: i === 0 ? 'ATELIER DROP' : 'CURATED PICK',
      title: b.title,
      subtitle: b.subtitle,
      cta: 'Shop Now',
      colors: i % 2 === 0 ? ['#6A0DAD', '#B2168F', '#EC1E79'] : ['#4C0080', '#7E22CE', '#DB2777'],
      onPress: () => navigation.navigate('ShopCategory', { title: b.title }),
    }));

    if (slides.length < 2) {
      slides.push(
        {
          id: 'shop-bridal-kits',
          tag: 'BRIDAL KITS',
          title: 'Artist-Curated Essentials',
          subtitle: 'Up to 20% off salon-grade prep serums & mehndi kits.',
          cta: 'Explore Kits',
          colors: ['#9D174D', '#BE185D', '#EC1E79'],
          onPress: () => navigation.navigate('ShopCategory', { title: 'Featured Drops' }),
        },
        {
          id: 'shop-free-ship',
          tag: 'MEMBER PERK',
          title: 'Authentic Studio Formulations',
          subtitle: 'Dispatched directly from verified VELORIA pros.',
          cta: 'Browse All',
          colors: ['#1E1B4B', '#4C0080', '#6A0DAD'],
          onPress: () => navigation.navigate('ShopCategory', { title: 'All Products' }),
        },
      );
    }
    return slides;
  }, [boot?.banners, navigation]);

  const loopedShopSlides = React.useMemo(() => {
    if (shopSlides.length <= 1) return shopSlides;
    return [
      { ...shopSlides[shopSlides.length - 1], id: `${shopSlides[shopSlides.length - 1].id}-clone-start` },
      ...shopSlides,
      { ...shopSlides[0], id: `${shopSlides[0].id}-clone-end` },
    ];
  }, [shopSlides]);

  React.useEffect(() => {
    if (shopSlides.length > 1) {
      bannerVisualIdxRef.current = 1;
      const t = setTimeout(() => {
        bannerScrollRef.current?.scrollTo({ x: bannerSnap, animated: false });
      }, 0);
      return () => clearTimeout(t);
    }
  }, [shopSlides.length, bannerSnap]);

  React.useEffect(() => {
    const count = shopSlides.length;
    if (reduceMotion || count <= 1) return;
    const timer = setInterval(() => {
      if (bannerPausedRef.current) return;
      const nextVisual = bannerVisualIdxRef.current + 1;
      bannerVisualIdxRef.current = nextVisual;
      const realIdx = (nextVisual - 1 + count) % count;
      setBannerIdx(realIdx);
      bannerScrollRef.current?.scrollTo({ x: nextVisual * bannerSnap, animated: true });
      if (nextVisual === count + 1) {
        if (bannerResetTimerRef.current) clearTimeout(bannerResetTimerRef.current);
        bannerResetTimerRef.current = setTimeout(() => {
          bannerVisualIdxRef.current = 1;
          bannerScrollRef.current?.scrollTo({ x: bannerSnap, animated: false });
        }, 420);
      }
    }, 3800);
    return () => {
      clearInterval(timer);
      if (bannerResetTimerRef.current) clearTimeout(bannerResetTimerRef.current);
    };
  }, [shopSlides.length, bannerSnap, reduceMotion]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <FocusStatusBar style="auto" />
      <View
        style={[
          styles.shopHeader,
          {
            paddingTop: layout.headerTopPadding,
            paddingHorizontal: layout.horizontalPadding,
          },
        ]}
      >
        <ResponsiveContainer>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={{ fontSize: 10, fontWeight: '800', letterSpacing: 1.4, color: tokens.accent }}>ARTIST-CURATED ESSENTIALS</Text>
              <Text style={[styles.shopTitle, { color: tokens.fg }]} numberOfLines={1}>
                VELORIA Shop
              </Text>
            </View>
            <View style={styles.headerActions}>
              <PressableScale
                onPress={() => navigation.navigate('ShopOrders')}
                style={[styles.ordersPill, { backgroundColor: tokens.card, borderColor: tokens.border }]}
              >
                <Package size={14} color={tokens.fg} />
                <Text style={{ fontSize: 12, fontWeight: '700', color: tokens.fg }}>Orders</Text>
              </PressableScale>
              <PressableScale
                onPress={() => navigation.navigate('ShopCart')}
                style={[styles.cartBtn, { backgroundColor: tokens.primary, borderColor: tokens.primary }]}
              >
                <ShoppingBag size={17} color={tokens.primaryFg} />
                {cartCount > 0 && (
                  <View style={[styles.cartBadge, { backgroundColor: tokens.accent }]}>
                    <Text style={styles.cartBadgeTxt}>{cartCount}</Text>
                  </View>
                )}
              </PressableScale>
            </View>
          </View>

          <PressableScale
            onPress={() => navigation.navigate('ShopSearch')}
            scaleTo={0.985}
            style={[styles.searchBox, { backgroundColor: tokens.card, borderColor: tokens.border }]}
          >
            <Search size={16} color={tokens.primary} />
            <Text style={{ fontSize: 13, color: tokens.mutedFg, flex: 1 }} numberOfLines={1}>
              Search salon serums, nail kits, hair rituals…
            </Text>
          </PressableScale>
        </ResponsiveContainer>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.scroll,
          { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 24 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadAll} tintColor={tokens.primary} />}
      >
        <ResponsiveContainer>
          {loading && !boot ? <ShopSkeleton /> : null}
          {(boot?.categories?.length ?? 0) > 0 && (
            <View style={{ marginBottom: 20 }}>
              <SectionHeader
                title="Curated Aisles"
                actionLabel="Browse all"
                onAction={() => navigation.navigate('ShopCategory', { title: 'All Products' })}
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginHorizontal: -layout.horizontalPadding }}
                contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 8 }}
              >
                {boot!.categories.map((c) => (
                  <Chip
                    key={c.key}
                    label={c.name}
                    onPress={() => navigation.navigate('ShopCategory', { categoryKey: c.key, title: c.name })}
                  />
                ))}
              </ScrollView>
            </View>
          )}

          {/* Seamless Centered Auto-Swiping Shop Banner Carousel */}
          <View style={{ marginBottom: 24 }}>
            <ScrollView
              ref={bannerScrollRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              decelerationRate="fast"
              snapToInterval={bannerSnap}
              snapToAlignment="center"
              scrollEventThrottle={16}
              onScrollBeginDrag={() => {
                bannerPausedRef.current = true;
                if (bannerResetTimerRef.current) clearTimeout(bannerResetTimerRef.current);
              }}
              onScrollEndDrag={() => {
                bannerPausedRef.current = false;
              }}
              onMomentumScrollEnd={(e) => {
                const count = shopSlides.length;
                if (count <= 1) return;
                const vIdx = Math.round(e.nativeEvent.contentOffset.x / bannerSnap);
                if (vIdx === 0) {
                  bannerVisualIdxRef.current = count;
                  bannerScrollRef.current?.scrollTo({ x: count * bannerSnap, animated: false });
                  setBannerIdx(count - 1);
                } else if (vIdx >= count + 1) {
                  bannerVisualIdxRef.current = 1;
                  bannerScrollRef.current?.scrollTo({ x: bannerSnap, animated: false });
                  setBannerIdx(0);
                } else {
                  bannerVisualIdxRef.current = vIdx;
                  setBannerIdx(vIdx - 1);
                }
              }}
              onScroll={(e) => {
                const count = shopSlides.length;
                if (count <= 1) return;
                const vIdx = Math.round(e.nativeEvent.contentOffset.x / bannerSnap);
                const realIdx = (vIdx - 1 + count) % count;
                if (realIdx !== bannerIdx) setBannerIdx(realIdx);
              }}
              style={{ flexGrow: 0, marginHorizontal: -layout.horizontalPadding }}
              contentContainerStyle={{ paddingHorizontal: bannerSideInset, gap: 12 }}
            >
              {loopedShopSlides.map((slide) => (
                <Card
                  key={slide.id}
                  tone="elevated"
                  onPress={slide.onPress}
                  style={{
                    width: bannerWidth,
                    height: 162,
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
                    style={styles.shopBannerInner}
                  >
                    <View style={styles.rowBetween}>
                      <View style={styles.dropTag}>
                        <Sparkles size={11} color="#E6B454" />
                        <Text style={{ color: '#FFE8F1', fontSize: 10, fontWeight: '800', letterSpacing: 1 }}>
                          {slide.tag}
                        </Text>
                      </View>
                      <ArrowRight size={16} color="#FFFFFF" />
                    </View>
                    <View>
                      <Text style={{ color: '#FFFFFF', fontSize: 19, fontWeight: '800', letterSpacing: -0.3 }} numberOfLines={1}>
                        {slide.title}
                      </Text>
                      <Text style={{ color: 'rgba(255,255,255,0.86)', fontSize: 12.5, marginTop: 3, lineHeight: 17 }} numberOfLines={2}>
                        {slide.subtitle}
                      </Text>
                    </View>
                    <View style={styles.shopBannerCta}>
                      <Text style={{ color: slide.colors[0], fontSize: 11.5, fontWeight: '800' }}>{slide.cta}</Text>
                      <ArrowRight size={11} color={slide.colors[0]} />
                    </View>
                  </LinearGradient>
                </Card>
              ))}
            </ScrollView>
            <View style={styles.shopDotsRow}>
              {shopSlides.map((s, i) => (
                <View
                  key={`shop-dot-${s.id}`}
                  style={[
                    styles.shopDot,
                    {
                      width: i === bannerIdx ? 18 : 6,
                      backgroundColor:
                        i === bannerIdx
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

          {(boot?.featured?.length ?? 0) > 0 && (
            <View style={{ marginBottom: 24 }}>
              <SectionHeader
                title="Featured Bestsellers"
                actionLabel="See all"
                onAction={() => navigation.navigate('ShopCategory', { title: 'Featured' })}
              />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                decelerationRate="fast"
                snapToInterval={178}
                snapToAlignment="start"
                style={{ flexGrow: 0, marginHorizontal: -layout.horizontalPadding }}
                contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 12 }}
              >
                {boot!.featured.map((p) => (
                  <ProductCardTile key={p.id} item={p} />
                ))}
              </ScrollView>
            </View>
          )}

          {(boot?.trending?.length ?? 0) > 0 && (
            <View style={{ marginBottom: 24 }}>
              <SectionHeader title="Trending Now" />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                decelerationRate="fast"
                snapToInterval={178}
                snapToAlignment="start"
                style={{ flexGrow: 0, marginHorizontal: -layout.horizontalPadding }}
                contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 12 }}
              >
                {boot!.trending.map((p) => (
                  <ProductCardTile key={p.id} item={p} />
                ))}
              </ScrollView>
            </View>
          )}

          {(boot?.newArrivals?.length ?? 0) > 0 && (
            <View>
              <SectionHeader title="New Arrivals" />
              <View style={styles.gridWrap}>
                {boot!.newArrivals.slice(0, 6).map((p) => (
                  <ProductCardTile key={p.id} item={p} width={tileWidth} />
                ))}
              </View>
            </View>
          )}
        </ResponsiveContainer>
      </ScrollView>
    </View>
  );
}

export function ShopCategoryScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<CustomerStackParamList, 'ShopCategory'>>();
  const listing = useShopStore((s) => s.listing);
  const loading = useShopStore((s) => s.listingLoading);
  const loadListing = useShopStore((s) => s.loadListing);

  const [sort, setSort] = React.useState('popular');
  const tileWidth = layout.getTileWidth(layout.gridColumns, layout.horizontalPadding * 2, 10, layout.contentMaxWidth);

  React.useEffect(() => {
    void loadListing({ category: params?.categoryKey, sort, page: 1 });
  }, [params?.categoryKey, sort, loadListing]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title={params?.title ?? 'Catalog'} onBack={() => navigation.goBack()} />
      <View style={{ width: '100%', maxWidth: layout.contentMaxWidth, alignSelf: 'center' }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0 }}
          contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, paddingVertical: 10, gap: 8, alignItems: 'center' }}
        >
          {[
            { k: 'popular', l: 'Popular' },
            { k: 'price_asc', l: 'Price: Low' },
            { k: 'price_desc', l: 'Price: High' },
            { k: 'rating', l: 'Top Rated' },
          ].map((s) => (
            <Chip key={s.k} label={s.l} active={sort === s.k} onPress={() => setSort(s.k)} />
          ))}
        </ScrollView>
      </View>

      <FlatList
        key={`cols-${layout.gridColumns}`}
        data={listing?.items ?? []}
        numColumns={layout.gridColumns}
        keyExtractor={(x) => x.id}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        removeClippedSubviews
        columnWrapperStyle={{ gap: 10, marginBottom: 12 }}
        contentContainerStyle={{
          paddingHorizontal: layout.horizontalPadding,
          paddingTop: 6,
          paddingBottom: layout.bottomSafePadding + 20,
          maxWidth: layout.contentMaxWidth,
          width: '100%',
          alignSelf: 'center',
        }}
        renderItem={({ item }) => <ProductCardTile item={item} width={tileWidth} />}
        ListEmptyComponent={
          loading ? <ShopSkeleton /> : <EmptyState title="No products found" body="Try another category or filter." />
        }
        onEndReached={() => {
          if (!loading && listing?.hasMore) {
            void loadListing({ category: params?.categoryKey, sort, page: listing.page + 1 }, true);
          }
        }}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          loading && (listing?.items.length ?? 0) > 0 ? (
            <View style={{ paddingVertical: 16, alignItems: 'center' }}>
              <ActivityIndicator size="small" color={tokens.primary} />
            </View>
          ) : undefined
        }
      />
    </View>
  );
}

export function ShopSearchScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const runSearch = useShopStore((s) => s.runSearch);
  const result = useShopStore((s) => s.searchResult);
  const loading = useShopStore((s) => s.searchLoading);
  const history = useShopStore((s) => s.searchHistory);
  const clearSearchHistory = useShopStore((s) => s.clearSearchHistory);
  const boot = useShopStore((s) => s.boot);

  const [q, setQ] = React.useState('');
  const tileWidth = layout.getTileWidth(layout.gridColumns, layout.horizontalPadding * 2, 10, layout.contentMaxWidth);

  const doSearch = (term: string) => {
    setQ(term);
    void runSearch(term);
  };

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Search Shop" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={KEYBOARD_BEHAVIOR}>
        <View style={{ paddingHorizontal: layout.horizontalPadding, paddingVertical: 12 }}>
          <ResponsiveContainer>
            <View style={[styles.searchBox, { backgroundColor: tokens.card, borderColor: tokens.border, marginTop: 0 }]}>
              <Search size={16} color={tokens.mutedFg} />
              <TextInput
                value={q}
                onChangeText={setQ}
                onSubmitEditing={() => doSearch(q)}
                returnKeyType="search"
                autoFocus
                placeholder="Search beauty products…"
                placeholderTextColor={tokens.mutedFg}
                style={{ flex: 1, color: tokens.fg, fontSize: 14 }}
              />
            </View>
          </ResponsiveContainer>
        </View>

        <ScrollView
          contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 20 }}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          scrollEventThrottle={16}
          onScroll={({ nativeEvent }) => {
            const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
            const nearBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height - 160;
            if (nearBottom && !loading && result?.hasMore && q.trim()) {
              void runSearch(q, { page: result.page + 1 }, true);
            }
          }}
        >
          <ResponsiveContainer>
            {!q && history.length > 0 && (
              <View style={{ marginBottom: 18 }}>
                <SectionHeader title="Recent" actionLabel="Clear" onAction={clearSearchHistory} />
                <View style={styles.chipsRow}>
                  {history.map((h) => (
                    <Chip key={h} label={h} onPress={() => doSearch(h)} />
                  ))}
                </View>
              </View>
            )}

            {!q && (boot?.popularSearches?.length ?? 0) > 0 && (
              <View style={{ marginBottom: 18 }}>
                <SectionHeader title="Popular Searches" />
                <View style={styles.chipsRow}>
                  {boot!.popularSearches.map((p) => (
                    <Chip key={p} label={p} onPress={() => doSearch(p)} />
                  ))}
                </View>
              </View>
            )}

            {loading && !result ? (
              <SkeletonList count={3} />
            ) : result ? (
              <View>
                <View style={styles.gridWrap}>
                  {result.items.map((item) => (
                    <ProductCardTile key={item.id} item={item} width={tileWidth} />
                  ))}
                </View>
                {loading && result.items.length > 0 ? (
                  <View style={{ paddingVertical: 16, alignItems: 'center' }}>
                    <ActivityIndicator size="small" color={tokens.primary} />
                  </View>
                ) : null}
              </View>
            ) : null}
          </ResponsiveContainer>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

export function ShopProductScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<CustomerStackParamList, 'ShopProduct'>>();

  const detail = useShopStore((s) => s.detail);
  const loading = useShopStore((s) => s.detailLoading);
  const loadDetail = useShopStore((s) => s.loadDetail);
  const addToCart = useShopStore((s) => s.addToCart);
  const toggleWishlist = useShopStore((s) => s.toggleWishlist);
  const wishlistIds = useShopStore((s) => s.wishlistIds);

  const [variantId, setVariantId] = React.useState<string>('');
  const [qty, setQty] = React.useState(1);
  const [adding, setAdding] = React.useState(false);
  const [detailTab, setDetailTab] = React.useState<'overview' | 'use' | 'reviews'>('overview');

  React.useEffect(() => {
    void loadDetail(params.id).then((d) => {
      if (d?.variants[0]) setVariantId(d.variants[0].id);
    });
  }, [params.id, loadDetail]);

  if (loading || !detail) {
    return (
      <View style={{ flex: 1, backgroundColor: tokens.bg }}>
        <ScreenHeader title="Product" onBack={() => navigation.goBack()} />
        <ProductDetailSkeleton />
      </View>
    );
  }

  const activeVar = detail.variants.find((v) => v.id === variantId) ?? detail.variants[0];
  const heroUri = resolveMediaUrl(activeVar?.imageUrl ?? detail.product.images[0]);
  const wished = wishlistIds.includes(detail.product.id);
  const unitPrice = activeVar?.price ?? detail.product.price;
  const unitMrp = activeVar?.mrp ?? null;
  const discPct = unitMrp && unitMrp > unitPrice ? Math.round((1 - unitPrice / unitMrp) * 100) : 0;

  const handleAdd = async (goCart: boolean) => {
    if (!activeVar) return;
    setAdding(true);
    const ok = await addToCart(activeVar.id, qty);
    setAdding(false);
    if (ok) {
      useUiStore.getState().toast('Added to beauty bag', 'success');
      if (goCart) navigation.navigate('ShopCart');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <FocusStatusBar style="light" />
      <ScrollView
        contentContainerStyle={{ paddingBottom: layout.stickySpacerHeight + 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.productHeroBox, { height: layout.isTablet ? 390 : 320, backgroundColor: tokens.muted }]}>
          {heroUri ? (
            <Image source={{ uri: heroUri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          ) : (
            <LinearGradient colors={[tokens.deep2, tokens.plum]} style={StyleSheet.absoluteFill} />
          )}
          <LinearGradient
            colors={['rgba(16,11,17,0.48)', 'rgba(16,11,17,0.06)', 'rgba(16,11,17,0.45)']}
            locations={[0, 0.45, 1]}
            style={StyleSheet.absoluteFill}
          />

          <View
            style={[
              styles.floatingHeroBar,
              {
                paddingTop: Math.max(layout.insets.top + 8, 22),
                paddingHorizontal: layout.horizontalPadding,
              },
            ]}
          >
            <PressableScale
              accessibilityLabel="Go back"
              onPress={() => navigation.goBack()}
              style={styles.glassBtn}
            >
              <ArrowLeft size={19} color="#FFFFFF" />
            </PressableScale>
            <PressableScale
              accessibilityLabel={wished ? 'Remove from wishlist' : 'Save to wishlist'}
              onPress={() => void toggleWishlist(detail.product.id)}
              style={styles.glassBtn}
            >
              <Heart size={19} color={wished ? '#EC1E79' : '#FFFFFF'} fill={wished ? '#EC1E79' : 'none'} />
            </PressableScale>
          </View>

          <View style={[styles.heroBottomPills, { paddingHorizontal: layout.horizontalPadding }]}>
            {discPct > 0 ? (
              <View style={[styles.heroDiscPill, { backgroundColor: tokens.accent }]}>
                <Text style={styles.heroDiscTxt}>{discPct}% OFF</Text>
              </View>
            ) : <View />}
            <View style={styles.heroStarPill}>
              <Star size={12} color="#E6B454" fill="#E6B454" />
              <Text style={styles.heroStarTxt}>
                {detail.product.rating.toFixed(1)} ({detail.product.reviewCount})
              </Text>
            </View>
          </View>
        </View>

        <View style={[styles.productSheet, { backgroundColor: tokens.bg }]}>
          <ResponsiveContainer style={{ paddingHorizontal: layout.horizontalPadding }}>
            <View style={[styles.sellerChip, { backgroundColor: tokens.tintA, borderColor: tokens.border }]}>
              <BadgeCheck size={12} color="#E6B454" />
              <Text style={{ fontSize: 11, color: tokens.primary, fontWeight: '800', letterSpacing: 0.3 }}>
                Curated by {detail.seller.name} · {detail.product.categoryName}
              </Text>
            </View>

            <View style={styles.trustHighlightsRow}>
              <View style={[styles.trustPill, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
                <ShieldCheck size={12} color={tokens.primary} />
                <Text style={[styles.trustPillTxt, { color: tokens.fg }]}>Verified Formula</Text>
              </View>
              <View style={[styles.trustPill, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
                <Sparkles size={12} color={tokens.accent} />
                <Text style={[styles.trustPillTxt, { color: tokens.fg }]}>Cruelty Free</Text>
              </View>
              <View style={[styles.trustPill, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
                <Truck size={12} color={tokens.goldInk} />
                <Text style={[styles.trustPillTxt, { color: tokens.fg }]}>Fast Delivery</Text>
              </View>
            </View>

            <Text style={[styles.productTitle, { color: tokens.fg }]}>
              {detail.product.name}
            </Text>

            <View style={styles.priceBlock}>
              <Money amount={unitPrice} style={{ fontSize: 25 }} />
              {unitMrp && unitMrp > unitPrice ? (
                <Text style={{ fontSize: 15, color: tokens.mutedFg, textDecorationLine: 'line-through' }}>
                  {money(unitMrp)}
                </Text>
              ) : null}
              {unitMrp && unitMrp > unitPrice ? (
                <View style={[styles.saveTag, { backgroundColor: '#DCFCE7' }]}>
                  <Text style={{ fontSize: 11, color: '#166534', fontWeight: '800' }}>
                    Save {money(unitMrp - unitPrice)}
                  </Text>
                </View>
              ) : null}
            </View>

            {detail.variants.length > 0 && (
              <View style={{ marginTop: 18 }}>
                <Text style={[styles.subLabel, { color: tokens.mutedFg }]}>SELECT EDITION / SIZE</Text>
                <View style={styles.chipsRow}>
                  {detail.variants.map((v) => {
                    const active = v.id === activeVar?.id;
                    return (
                      <PressableScale
                        key={v.id}
                        onPress={() => setVariantId(v.id)}
                        style={[
                          styles.varCard,
                          {
                            backgroundColor: active ? tokens.tintA : tokens.card,
                            borderColor: active ? tokens.primary : tokens.border,
                          },
                        ]}
                      >
                        <Text style={{ fontSize: 12, fontWeight: '800', color: active ? tokens.primary : tokens.fg }}>
                          {v.name}
                        </Text>
                        <Text style={{ fontSize: 11, color: tokens.mutedFg, marginTop: 2 }}>{money(v.price)}</Text>
                      </PressableScale>
                    );
                  })}
                </View>
              </View>
            )}

            <View style={[styles.qtyBar, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
              <View>
                <Text style={{ fontSize: 14, fontWeight: '800', color: tokens.fg }}>Quantity</Text>
                <Text style={{ fontSize: 11, color: tokens.mutedFg, marginTop: 1 }}>
                  {activeVar?.stock ? `${activeVar.stock} in studio stock` : 'Ready to ship'}
                </Text>
              </View>
              <View style={[styles.stepperPill, { backgroundColor: tokens.muted, borderColor: tokens.border }]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Decrease quantity"
                  hitSlop={6}
                  onPress={() => setQty((n) => Math.max(1, n - 1))}
                  style={styles.stepTouch}
                >
                  <Minus size={15} color={tokens.fg} />
                </Pressable>
                <Text style={{ fontSize: 15, fontWeight: '800', color: tokens.fg, minWidth: 28, textAlign: 'center' }}>{qty}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Increase quantity"
                  hitSlop={6}
                  onPress={() => setQty((n) => Math.min(activeVar?.stock ?? 10, n + 1))}
                  style={styles.stepTouch}
                >
                  <Plus size={15} color={tokens.fg} />
                </Pressable>
              </View>
            </View>

            <SegmentedControl
              options={[
                { key: 'overview', label: 'Overview' },
                { key: 'use', label: 'Ritual' },
                { key: 'reviews', label: `Reviews (${detail.reviews.length})` },
              ]}
              value={detailTab}
              onChange={setDetailTab}
              style={{ marginTop: 18, marginBottom: 14 }}
            />

            {detailTab === 'overview' && (
              <FadeInView key="prod-overview">
                <Card tone="elevated">
                  <Text style={{ fontSize: 14, fontWeight: '800', color: tokens.fg, marginBottom: 6 }}>Formulation & Story</Text>
                  <Text style={{ fontSize: 13.5, color: tokens.mutedFg, lineHeight: 21 }}>{detail.product.description}</Text>
                </Card>
              </FadeInView>
            )}

            {detailTab === 'use' && (
              <FadeInView key="prod-use">
                <Card tone="elevated">
                  <Text style={{ fontSize: 14, fontWeight: '800', color: tokens.fg, marginBottom: 6 }}>How to Use</Text>
                  <Text style={{ fontSize: 13.5, color: tokens.mutedFg, lineHeight: 21 }}>
                    {detail.product.howToUse || 'Apply cleanly as directed by your VELORIA specialist for optimal studio-grade care.'}
                  </Text>
                </Card>
              </FadeInView>
            )}

            {detailTab === 'reviews' && (
              <FadeInView key="prod-reviews">
                {detail.reviews.length === 0 ? (
                  <Card tone="subtle">
                    <Text style={{ color: tokens.mutedFg, fontSize: 13 }}>No verified customer reviews yet.</Text>
                  </Card>
                ) : (
                  detail.reviews.slice(0, 6).map((r) => (
                    <Card key={r.id} tone="subtle" style={{ marginBottom: 8 }}>
                      <View style={styles.rowBetween}>
                        <Text style={{ fontSize: 13, fontWeight: '700', color: tokens.fg, flex: 1, minWidth: 0 }} numberOfLines={1}>
                          {r.customerName}
                        </Text>
                        <StarRow rating={r.rating} />
                      </View>
                      <Text style={{ fontSize: 13, color: tokens.mutedFg, marginTop: 5, lineHeight: 18 }}>{r.comment}</Text>
                    </Card>
                  ))
                )}
              </FadeInView>
            )}
          </ResponsiveContainer>
        </View>
      </ScrollView>

      <StickyFooter>
        <View style={styles.footerInnerRow}>
          <OutlineButton title="Add to Bag" onPress={() => void handleAdd(false)} style={{ flex: 1 }} disabled={adding} />
          <PrimaryButton title={`Buy · ${money(unitPrice * qty)}`} onPress={() => void handleAdd(true)} loading={adding} style={{ flex: 1.25 }} />
        </View>
      </StickyFooter>
    </View>
  );
}

export function ShopCartScreen() {
  const { tokens, isDark } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const cart = useShopStore((s) => s.cart);
  const loadCart = useShopStore((s) => s.loadCart);
  const setCartQty = useShopStore((s) => s.setCartQty);
  const removeCartLine = useShopStore((s) => s.removeCartLine);

  React.useEffect(() => {
    void loadCart();
  }, [loadCart]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader
        title="Beauty Bag"
        subtitle={`${cart?.itemCount ?? 0} item${(cart?.itemCount ?? 0) === 1 ? '' : 's'}`}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: layout.horizontalPadding,
          paddingVertical: 16,
          paddingBottom: layout.stickySpacerHeight + 16,
        }}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer maxWidth={layout.formMaxWidth}>
          {cart && cart.lines.length > 0 ? (
            <StepProgressBar
              total={3}
              current={0}
              labels={['Beauty Bag', 'Checkout', 'Payment']}
              style={{ marginBottom: 18 }}
            />
          ) : null}
          {!cart || cart.lines.length === 0 ? (
            <EmptyState
              icon="ShoppingBag"
              title="Your beauty bag is empty"
              body="Explore salon-grade serums, nail kits, and styling essentials."
              actionLabel="Add to Cart"
              onAction={() => navigation.navigate('CustomerTabs', { screen: 'ShopTab' })}
            />
          ) : (
            <View>
              <View style={[styles.perkStrip, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' }]}>
                <Truck size={16} color={tokens.primary} />
                <Text style={[styles.perkStripTxt, { color: tokens.fg }]}>
                  Curated & dispatched directly by verified VELORIA studios
                </Text>
              </View>

              {cart.lines.map((line) => {
                const uri = resolveMediaUrl(line.imageUrl);
                return (
                  <Card
                    key={line.id}
                    tone="elevated"
                    style={{
                      marginBottom: 12,
                      borderRadius: 24,
                      borderWidth: 1,
                      padding: 14,
                      borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
                      shadowColor: '#0F0F14',
                      shadowOpacity: 0.05,
                      shadowRadius: 14,
                      shadowOffset: { width: 0, height: 5 },
                      elevation: 2,
                    }}
                  >
                    <View style={styles.cartLine}>
                      {uri ? (
                        <Image source={{ uri }} style={styles.cartThumb} resizeMode="cover" />
                      ) : (
                        <View style={[styles.cartThumb, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF', alignItems: 'center', justifyContent: 'center' }]}>
                          <ShoppingBag size={22} color={tokens.primary} />
                        </View>
                      )}
                      <View style={{ flex: 1, minWidth: 0, justifyContent: 'space-between' }}>
                        <View style={styles.cartHeadRow}>
                          <View style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
                            <Text style={{ fontSize: 10, fontWeight: '800', color: tokens.primary, letterSpacing: 0.5, textTransform: 'uppercase' }} numberOfLines={1}>
                              {line.sellerStoreName}
                            </Text>
                            <Text style={{ fontSize: 14.5, fontWeight: '800', color: tokens.fg, marginTop: 2 }} numberOfLines={2}>
                              {line.name}
                            </Text>
                            <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }} numberOfLines={1}>
                              {line.variantName}
                            </Text>
                          </View>
                          <Pressable
                            accessibilityLabel={`Remove ${line.name}`}
                            onPress={() => void removeCartLine(line.id)}
                            hitSlop={8}
                            style={[styles.trashCircle, { backgroundColor: isDark ? 'rgba(220,38,38,0.16)' : '#FEF2F2' }]}
                          >
                            <Trash2 size={14} color="#DC2626" />
                          </Pressable>
                        </View>
                        <View style={[styles.rowBetween, { marginTop: 10 }]}>
                          <Money amount={line.lineTotal} style={{ fontSize: 16, fontWeight: '800', color: tokens.fg }} />
                          <View style={[styles.stepperPill, { backgroundColor: isDark ? tokens.muted : '#EEE5FF', borderColor: 'transparent' }]}>
                            <Pressable
                              onPress={() => void setCartQty(line.id, Math.max(0, line.qty - 1))}
                              style={styles.cartStepTouch}
                            >
                              <Minus size={13} color={tokens.primary} />
                            </Pressable>
                            <Text style={{ fontSize: 13.5, fontWeight: '800', color: tokens.fg, minWidth: 22, textAlign: 'center' }}>
                              {line.qty}
                            </Text>
                            <Pressable
                              onPress={() => void setCartQty(line.id, line.qty + 1)}
                              style={styles.cartStepTouch}
                            >
                              <Plus size={13} color={tokens.primary} />
                            </Pressable>
                          </View>
                        </View>
                      </View>
                    </View>
                  </Card>
                );
              })}

              <Card
                tone="elevated"
                style={{
                  marginTop: 8,
                  borderRadius: 24,
                  borderWidth: 1,
                  padding: 18,
                  borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
                  shadowColor: '#0F0F14',
                  shadowOpacity: 0.06,
                  shadowRadius: 18,
                  shadowOffset: { width: 0, height: 6 },
                  elevation: 3,
                }}
              >
                <View style={styles.receiptTitleRow}>
                  <View style={[styles.receiptIconBox, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' }]}>
                    <Sparkles size={14} color={tokens.primary} />
                  </View>
                  <Text style={{ fontSize: 12.5, fontWeight: '800', color: tokens.fg, letterSpacing: 0.7 }}>
                    ORDER RECEIPT
                  </Text>
                </View>
                <View style={styles.sumRow}>
                  <Text style={{ color: tokens.mutedFg, fontSize: 13.5 }}>Items Total</Text>
                  <Money amount={cart.itemsTotal} style={{ fontSize: 14, color: tokens.fg }} />
                </View>
                <View style={styles.sumRow}>
                  <Text style={{ color: tokens.mutedFg, fontSize: 13.5 }}>{cart.taxLabel}</Text>
                  <Money amount={cart.taxTotal} style={{ fontSize: 14, color: tokens.fg }} />
                </View>
                <View style={styles.sumRow}>
                  <Text style={{ color: tokens.mutedFg, fontSize: 13.5 }}>Shipping</Text>
                  <Money amount={cart.shippingTotal} style={{ fontSize: 14, color: tokens.fg }} />
                </View>
                <View style={[styles.perforatedDivider, { borderBottomColor: tokens.border }]} />
                <View style={styles.sumRow}>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: tokens.fg }}>Grand Total</Text>
                  <Money amount={cart.grandTotal} style={{ fontSize: 21, fontWeight: '800', color: tokens.primary }} />
                </View>
              </Card>
            </View>
          )}
        </ResponsiveContainer>
      </ScrollView>

      {cart && cart.lines.length > 0 && (
        <StickyFooter maxWidth={layout.formMaxWidth}>
          <PrimaryButton
            title={`Proceed to Checkout · ${money(cart.grandTotal)}`}
            icon="ArrowRight"
            onPress={() => navigation.navigate('ShopCheckout')}
          />
        </StickyFooter>
      )}
    </View>
  );
}

export function ShopCheckoutScreen() {
  const { tokens, isDark } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const countryCode = useAuthStore((s) => s.countryCode);
  const cart = useShopStore((s) => s.cart);
  const loadCart = useShopStore((s) => s.loadCart);
  const loadOrders = useShopStore((s) => s.loadOrders);
  const addresses = useCustomerStore((s) => s.addresses);
  const selectedAddressId = useCustomerStore((s) => s.selectedAddressId);

  const [addrOpen, setAddrOpen] = React.useState(false);
  const [couponCode, setCouponCode] = React.useState('');
  const [placedOrder, setPlacedOrder] = React.useState<{ id: string; ref: string; grandTotal: number } | null>(null);
  const placedOrderRef = React.useRef<{ id: string; ref: string; grandTotal: number } | null>(null);
  const [payModalOpen, setPayModalOpen] = React.useState(false);

  const activeAddress = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0] ?? null;

  const handleOpenPayment = () => {
    if (!activeAddress) {
      setAddrOpen(true);
      return;
    }
    setPayModalOpen(true);
  };

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Checkout" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={KEYBOARD_BEHAVIOR}>
        <ScrollView
          contentContainerStyle={{
            paddingHorizontal: layout.horizontalPadding,
            paddingVertical: 16,
            paddingBottom: layout.stickySpacerHeight,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ResponsiveContainer maxWidth={layout.formMaxWidth}>
            <StepProgressBar
              total={3}
              current={payModalOpen ? 2 : 1}
              labels={['Beauty Bag', 'Checkout', 'Payment']}
              style={{ marginBottom: 16 }}
            />
            <Card
              tone="elevated"
              style={{
                marginBottom: 14,
                borderRadius: 24,
                borderWidth: 1,
                padding: 18,
                borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
                shadowColor: '#0F0F14',
                shadowOpacity: 0.05,
                shadowRadius: 16,
                shadowOffset: { width: 0, height: 6 },
                elevation: 2,
              }}
            >
              <View style={styles.rowBetween}>
                <View style={styles.checkoutSectionHead}>
                  <View style={[styles.checkoutIconOrb, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' }]}>
                    <MapPin size={16} color={tokens.primary} />
                  </View>
                  <Text style={{ fontSize: 15.5, fontWeight: '800', color: tokens.fg }}>Delivery Address</Text>
                </View>
                <PressableScale
                  onPress={() => setAddrOpen(true)}
                  style={[styles.changeAddrPill, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' }]}
                >
                  <Text style={{ fontSize: 12, fontWeight: '800', color: tokens.primary }}>
                    {activeAddress ? 'Change' : 'Add'}
                  </Text>
                </PressableScale>
              </View>
              {activeAddress ? (
                <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: tokens.border }}>
                  <Text style={{ fontWeight: '800', fontSize: 14.5, color: tokens.fg }}>{addressTitle(activeAddress)}</Text>
                  <Text style={{ color: tokens.mutedFg, fontSize: 13, marginTop: 3, lineHeight: 19 }}>
                    {addressShortLine(activeAddress)}
                  </Text>
                </View>
              ) : (
                <OutlineButton title="Add Delivery Address" onPress={() => setAddrOpen(true)} style={{ marginTop: 12 }} />
              )}
            </Card>

            <Card
              tone="elevated"
              style={{
                marginBottom: 14,
                borderRadius: 24,
                borderWidth: 1,
                padding: 18,
                borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
                shadowColor: '#0F0F14',
                shadowOpacity: 0.06,
                shadowRadius: 18,
                shadowOffset: { width: 0, height: 6 },
                elevation: 3,
              }}
            >
              <TextField
                label="Coupon Code (optional)"
                value={couponCode}
                onChangeText={setCouponCode}
                autoCapitalize="characters"
                placeholder="e.g. GLOW10"
              />
              {cart ? (
                <View style={{ marginTop: 4 }}>
                  <View style={styles.sumRow}>
                    <Text style={{ color: tokens.mutedFg, fontSize: 13 }}>Items ({cart.itemCount})</Text>
                    <Money amount={cart.itemsTotal} style={{ fontSize: 13.5, color: tokens.fg }} />
                  </View>
                  <View style={styles.sumRow}>
                    <Text style={{ color: tokens.mutedFg, fontSize: 13 }}>{cart.taxLabel}</Text>
                    <Money amount={cart.taxTotal} style={{ fontSize: 13.5, color: tokens.fg }} />
                  </View>
                  <View style={styles.sumRow}>
                    <Text style={{ color: tokens.mutedFg, fontSize: 13 }}>Shipping</Text>
                    <Money amount={cart.shippingTotal} style={{ fontSize: 13.5, color: tokens.fg }} />
                  </View>
                  <View style={[styles.perforatedDivider, { borderBottomColor: tokens.border }]} />
                </View>
              ) : null}
              <View style={styles.sumRow}>
                <Text style={{ fontSize: 16, fontWeight: '800', color: tokens.fg }}>Grand Total</Text>
                <Money amount={cart?.grandTotal ?? 0} style={{ fontSize: 21, fontWeight: '800', color: tokens.primary }} />
              </View>
              <View style={styles.secureCheckoutRow}>
                <Lock size={12} color={tokens.goldInk} />
                <Text style={{ fontSize: 11.5, color: tokens.mutedFg, fontWeight: '600' }}>
                  Encrypted checkout · 100% authentic artist-curated products
                </Text>
              </View>
            </Card>
          </ResponsiveContainer>
        </ScrollView>
      </KeyboardAvoidingView>

      <StickyFooter maxWidth={layout.formMaxWidth}>
        <PrimaryButton
          title={`Continue to Payment · ${money(cart?.grandTotal ?? 0)}`}
          icon="ArrowRight"
          onPress={handleOpenPayment}
        />
      </StickyFooter>

      <AddressSheet visible={addrOpen} onClose={() => setAddrOpen(false)} />

      <PaymentModal
        visible={payModalOpen}
        onClose={() => {
          setPayModalOpen(false);
          const order = placedOrderRef.current;
          if (order) {
            navigation.replace('ShopOrderStatus', {
              id: order.id,
              ref: order.ref,
              amount: order.grandTotal,
              status: 'pending',
              paymentMethod: 'Online Payment',
            });
          }
        }}
        title="Payment"
        subtitle="Choose your preferred payment method"
        amountDue={placedOrder?.grandTotal ?? cart?.grandTotal ?? 0}
        allowCod
        onConfirm={async (method, walletAmt) => {
          if (!activeAddress) throw new Error('Please select a delivery address');
          let order = placedOrder;
          if (!order) {
            const idemKey = `mob-${Date.now()}`;
            const res = await api.post<{ ok: true; order: { id: string; ref: string; grandTotal: number } }>(
              '/shop/checkout',
              {
                addressId: activeAddress.id,
                paymentMethod: method === 'COD' ? 'COD' : 'GATEWAY',
                couponCode: couponCode.trim() || undefined,
                idemKey,
                country: countryCode,
              },
            );
            order = res.order;
            placedOrderRef.current = order;
            setPlacedOrder(order);
            await loadCart();
            await loadOrders();
          }
          if (method === 'COD') {
            return { receiptNo: order.ref };
          }
          const intent = await api.post<{ paymentId: string; orderRef: string }>('/payments', {
            shopOrderId: order.id,
            method,
            ...(walletAmt && walletAmt > 0 ? { amount: walletAmt } : {}),
          });
          await new Promise((r) => setTimeout(r, 1000));
          const verified = await api.patch<{ receiptNo: string }>('/payments', {
            paymentId: intent.paymentId,
            action: 'verify',
          });
          void loadOrders();
          return { receiptNo: verified.receiptNo ?? intent.orderRef };
        }}
        onSuccess={({ receiptNo, method }) => {
          const order = placedOrderRef.current;
          setPayModalOpen(false);
          navigation.replace('ShopOrderStatus', {
            id: order?.id,
            ref: order?.ref ?? receiptNo,
            amount: order?.grandTotal ?? cart?.grandTotal ?? 0,
            status: 'success',
            receiptNo: method === 'COD' ? undefined : receiptNo,
            paymentMethod: method === 'COD' ? 'Cash on Delivery' : method.toUpperCase(),
          });
        }}
        onFailure={({ message, method }) => {
          const order = placedOrderRef.current;
          setPayModalOpen(false);
          navigation.replace('ShopOrderStatus', {
            id: order?.id,
            ref: order?.ref,
            amount: order?.grandTotal ?? cart?.grandTotal ?? 0,
            status: 'failed',
            reason: message,
            paymentMethod: method === 'COD' ? 'Cash on Delivery' : method.toUpperCase(),
          });
        }}
      />
    </View>
  );
}

export function ShopOrdersScreen() {
  const { tokens, isDark } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const orders = useShopStore((s) => s.orders);
  const loading = useShopStore((s) => s.ordersLoading);
  const filter = useShopStore((s) => s.ordersFilter);
  const setFilter = useShopStore((s) => s.setOrdersFilter);
  const loadOrders = useShopStore((s) => s.loadOrders);

  React.useEffect(() => {
    void loadOrders();
  }, [filter, loadOrders]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="My Orders" subtitle={`${orders.length} order${orders.length === 1 ? '' : 's'}`} onBack={() => navigation.goBack()} />
      <View style={{ width: '100%', maxWidth: layout.contentMaxWidth, alignSelf: 'center' }}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flexGrow: 0 }}
          contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, paddingVertical: 10, gap: 8 }}
        >
          {['ACTIVE', 'DELIVERED', 'CANCELLED', 'ALL'].map((f) => (
            <Chip key={f} label={f} active={filter === f} onPress={() => setFilter(f)} />
          ))}
        </ScrollView>
      </View>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: layout.horizontalPadding,
          paddingVertical: 12,
          paddingBottom: layout.bottomSafePadding + 28,
        }}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer>
          {loading ? (
            <BookingListSkeleton count={4} />
          ) : orders.length === 0 ? (
            <EmptyState
              icon="Package"
              title="No orders yet"
              body="Your artist-curated beauty marketplace orders will appear here."
              actionLabel="Browse Shop"
              onAction={() => navigation.navigate('CustomerTabs', { screen: 'ShopTab' })}
            />
          ) : (
            orders.map((o, idx) => {
              const thumb = resolveMediaUrl(o.items[0]?.imageUrl ?? null);
              return (
                <FadeInView key={o.id} delay={Math.min(idx * 45, 220)}>
                  <Card
                    tone="elevated"
                    onPress={() => navigation.navigate('ShopOrderDetail', { id: o.id })}
                    style={{
                      marginBottom: 12,
                      borderRadius: 24,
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
                    <View style={styles.rowBetween}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1, minWidth: 0, paddingRight: 8 }}>
                        <Text style={{ fontWeight: '800', fontSize: 14.5, color: tokens.fg }} numberOfLines={1}>
                          #{o.ref}
                        </Text>
                        <Text style={{ fontSize: 11.5, color: tokens.mutedFg, fontWeight: '600' }}>
                          {fmtDate(o.placedAt)}
                        </Text>
                      </View>
                      <StatusPill status={o.status} tone={SHOP_ORDER_STATUS_HEX[o.status]} />
                    </View>

                    <View style={styles.orderCardBody}>
                      {thumb ? (
                        <Image source={{ uri: thumb }} style={styles.orderListThumb} resizeMode="cover" />
                      ) : (
                        <View style={[styles.orderListThumb, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF', alignItems: 'center', justifyContent: 'center' }]}>
                          <Package size={20} color={tokens.primary} />
                        </View>
                      )}
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={{ fontSize: 14, fontWeight: '700', color: tokens.fg }} numberOfLines={1}>
                          {o.items[0]?.name ?? 'Beauty Order'}
                        </Text>
                        <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }}>
                          {o.itemCount} item{o.itemCount === 1 ? '' : 's'} · {o.paymentMethod}
                        </Text>
                      </View>
                      <View style={{ alignItems: 'flex-end', gap: 4 }}>
                        <Money amount={o.grandTotal} style={{ fontSize: 15.5, fontWeight: '800', color: tokens.fg }} />
                        <View style={[styles.orderPayTag, { backgroundColor: o.payStatus === 'PAID' ? (isDark ? 'rgba(22,163,74,0.16)' : '#ECFDF5') : (isDark ? 'rgba(217,119,6,0.16)' : '#FFFBEB') }]}>
                          <Text style={{ fontSize: 9.5, fontWeight: '800', color: o.payStatus === 'PAID' ? '#16A34A' : '#D97706' }}>
                            {o.payStatus}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </Card>
                </FadeInView>
              );
            })
          )}
        </ResponsiveContainer>
      </ScrollView>
    </View>
  );
}

export function ShopOrderDetailScreen() {
  const { tokens, isDark } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<CustomerStackParamList, 'ShopOrderDetail'>>();

  const detail = useShopStore((s) => s.orderDetail);
  const loading = useShopStore((s) => s.orderLoading);
  const loadOrder = useShopStore((s) => s.loadOrder);
  const cancelOrder = useShopStore((s) => s.cancelOrder);
  const requestReturn = useShopStore((s) => s.requestReturn);
  const reorder = useShopStore((s) => s.reorder);

  const [cancelOpen, setCancelOpen] = React.useState(false);
  const [reason, setReason] = React.useState('Changed my mind');
  const [returnItemId, setReturnItemId] = React.useState<string | null>(null);
  const [returnReason, setReturnReason] = React.useState('Damaged or wrong item');
  const [retryPayOpen, setRetryPayOpen] = React.useState(false);

  React.useEffect(() => {
    void loadOrder(params.id);
  }, [params.id, loadOrder]);

  if (loading || !detail) {
    return (
      <View style={{ flex: 1, backgroundColor: tokens.bg }}>
        <ScreenHeader title="Order Detail" onBack={() => navigation.goBack()} />
        <DetailSheetSkeleton blocks={3} />
      </View>
    );
  }

  const orderSteps = ['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'];
  const orderStepIdx = orderSteps.indexOf(detail.status);
  const shipAddr = detail.shipAddress ?? detail.shipTo ?? {};
  const shipName = shipAddr.recipientName || '';
  const shipLine = [shipAddr.line1, shipAddr.area, shipAddr.city, shipAddr.postcode].filter(Boolean).join(', ');
  const latestPayment = detail.payments?.[0] ?? null;
  const isPaid = detail.payStatus === 'PAID';
  const cardSurface = {
    borderRadius: 24,
    borderWidth: 1,
    padding: 18,
    marginBottom: 14,
    borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
    shadowColor: '#0F0F14',
    shadowOpacity: 0.05,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  };

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader
        title={`#${detail.ref}`}
        subtitle={`Placed ${fmtDate(detail.placedAt)}`}
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: layout.horizontalPadding,
          paddingVertical: 16,
          paddingBottom: layout.bottomSafePadding + 28,
        }}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer maxWidth={layout.formMaxWidth}>
          {/* Hero Order Status & Live Tracker Card */}
          <Card tone="elevated" style={cardSurface}>
            <View style={styles.rowBetween}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <StatusPill status={detail.status} tone={SHOP_ORDER_STATUS_HEX[detail.status]} />
                <View
                  style={[
                    styles.orderPayTag,
                    {
                      backgroundColor: isPaid
                        ? isDark ? 'rgba(22,163,74,0.16)' : '#ECFDF5'
                        : isDark ? 'rgba(217,119,6,0.16)' : '#FFFBEB',
                    },
                  ]}
                >
                  <Text style={{ fontSize: 10, fontWeight: '800', color: isPaid ? '#16A34A' : '#D97706' }}>
                    {detail.payStatus}
                  </Text>
                </View>
              </View>
              <Money amount={detail.grandTotal} style={{ fontSize: 21, fontWeight: '800', color: tokens.primary }} />
            </View>

            <Text style={{ fontSize: 12.5, color: tokens.mutedFg, marginTop: 8 }}>
              Payment method: <Text style={{ color: tokens.fg, fontWeight: '700' }}>{detail.paymentMethod}</Text>
              {latestPayment?.receiptNo ? ` · Receipt ${latestPayment.receiptNo}` : ''}
            </Text>

            {orderStepIdx >= 0 ? (
              <StepProgressBar
                total={5}
                current={orderStepIdx}
                labels={['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered']}
                style={{ marginTop: 18 }}
              />
            ) : null}

            {detail.status === 'CANCELLED' && detail.cancelReason ? (
              <View style={[styles.cancelNoteBox, { backgroundColor: isDark ? 'rgba(220,38,38,0.16)' : '#FEF2F2' }]}>
                <Text style={{ fontSize: 12.5, color: '#DC2626', fontWeight: '700' }}>
                  Cancelled: {detail.cancelReason}
                </Text>
              </View>
            ) : null}
          </Card>

          {/* Items Ordered */}
          <Text style={[styles.detailSectionLbl, { color: tokens.mutedFg }]}>
            ITEMS ({detail.items.length})
          </Text>
          {detail.items.map((it) => {
            const thumb = resolveMediaUrl(it.imageUrl);
            return (
              <Card key={it.id} tone="elevated" style={{ ...cardSurface, padding: 14, marginBottom: 10 }}>
                <View style={styles.cartLine}>
                  {thumb ? (
                    <Image source={{ uri: thumb }} style={styles.orderItemThumb} resizeMode="cover" />
                  ) : (
                    <View style={[styles.orderItemThumb, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF', alignItems: 'center', justifyContent: 'center' }]}>
                      <ShoppingBag size={20} color={tokens.primary} />
                    </View>
                  )}
                  <View style={{ flex: 1, minWidth: 0 }}>
                    {it.sellerName ? (
                      <Text style={{ fontSize: 10, fontWeight: '800', color: tokens.primary, letterSpacing: 0.4, textTransform: 'uppercase' }} numberOfLines={1}>
                        {it.sellerName}
                      </Text>
                    ) : null}
                    <Text style={{ fontSize: 14, fontWeight: '800', color: tokens.fg, marginTop: 1 }} numberOfLines={2}>
                      {it.name}
                    </Text>
                    <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }}>
                      {it.variantName} · Qty {it.qty}
                    </Text>
                    <View style={[styles.rowBetween, { marginTop: 8 }]}>
                      <Money amount={it.lineTotal} style={{ fontSize: 15, fontWeight: '800', color: tokens.fg }} />
                      <StatusPill status={it.status} tone={SHOP_ORDER_STATUS_HEX[it.status]} />
                    </View>
                  </View>
                </View>
                {SHOP_RETURNABLE.includes(it.status) ? (
                  <OutlineButton
                    title="Request Return"
                    onPress={() => setReturnItemId(it.id)}
                    style={{ marginTop: 12, paddingVertical: 7 }}
                  />
                ) : null}
              </Card>
            );
          })}

          {/* Shipments & Courier Tracking */}
          {detail.shipments && detail.shipments.length > 0 ? (
            <Card tone="elevated" style={cardSurface}>
              <View style={[styles.checkoutSectionHead, { marginBottom: 10 }]}>
                <View style={[styles.checkoutIconOrb, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' }]}>
                  <Truck size={16} color={tokens.primary} />
                </View>
                <Text style={{ fontSize: 15, fontWeight: '800', color: tokens.fg }}>Shipment Tracking</Text>
              </View>
              {detail.shipments.map((sh) => (
                <View key={sh.id} style={[styles.shipmentRow, { borderTopColor: tokens.border }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 13.5, fontWeight: '700', color: tokens.fg }}>
                      {sh.courier || sh.sellerName}
                    </Text>
                    <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }}>
                      {sh.trackingNo ? `Tracking #${sh.trackingNo}` : 'Preparing for dispatch'}
                    </Text>
                  </View>
                  <StatusPill status={sh.status} tone={SHOP_ORDER_STATUS_HEX[sh.status]} />
                </View>
              ))}
            </Card>
          ) : null}

          {/* Delivery Address */}
          {shipLine ? (
            <Card tone="elevated" style={cardSurface}>
              <View style={styles.checkoutSectionHead}>
                <View style={[styles.checkoutIconOrb, { backgroundColor: isDark ? tokens.tintB : '#FFE8F1' }]}>
                  <MapPin size={16} color={tokens.accent} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 15, fontWeight: '800', color: tokens.fg }}>Delivery Address</Text>
                  {shipName ? (
                    <Text style={{ fontSize: 13, fontWeight: '700', color: tokens.fg, marginTop: 4 }}>{shipName}</Text>
                  ) : null}
                  <Text style={{ fontSize: 12.5, color: tokens.mutedFg, marginTop: 2, lineHeight: 18 }}>{shipLine}</Text>
                </View>
              </View>
            </Card>
          ) : null}

          {/* Payment Summary Receipt */}
          <Card tone="elevated" style={cardSurface}>
            <View style={styles.receiptTitleRow}>
              <View style={[styles.receiptIconBox, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' }]}>
                <Sparkles size={14} color={tokens.primary} />
              </View>
              <Text style={{ fontSize: 12.5, fontWeight: '800', color: tokens.fg, letterSpacing: 0.7 }}>
                PAYMENT RECEIPT
              </Text>
            </View>
            <View style={styles.sumRow}>
              <Text style={{ color: tokens.mutedFg, fontSize: 13.5 }}>Items Total</Text>
              <Money amount={detail.itemsTotal} style={{ fontSize: 14, color: tokens.fg }} />
            </View>
            {detail.discountTotal > 0 ? (
              <View style={styles.sumRow}>
                <Text style={{ color: '#16A34A', fontSize: 13.5, fontWeight: '600' }}>
                  Discount{detail.couponCode ? ` (${detail.couponCode})` : ''}
                </Text>
                <Text style={{ color: '#16A34A', fontSize: 14, fontWeight: '800' }}>
                  -{money(detail.discountTotal)}
                </Text>
              </View>
            ) : null}
            <View style={styles.sumRow}>
              <Text style={{ color: tokens.mutedFg, fontSize: 13.5 }}>{detail.taxLabel}</Text>
              <Money amount={detail.taxTotal} style={{ fontSize: 14, color: tokens.fg }} />
            </View>
            <View style={styles.sumRow}>
              <Text style={{ color: tokens.mutedFg, fontSize: 13.5 }}>Shipping</Text>
              <Money amount={detail.shippingTotal} style={{ fontSize: 14, color: tokens.fg }} />
            </View>
            <View style={[styles.perforatedDivider, { borderBottomColor: tokens.border }]} />
            <View style={styles.sumRow}>
              <Text style={{ fontSize: 16, fontWeight: '800', color: tokens.fg }}>Grand Total</Text>
              <Money amount={detail.grandTotal} style={{ fontSize: 20, fontWeight: '800', color: tokens.primary }} />
            </View>
            {detail.paidTotal > 0 ? (
              <View style={styles.sumRow}>
                <Text style={{ color: '#16A34A', fontSize: 12.5, fontWeight: '700' }}>Amount Paid</Text>
                <Text style={{ color: '#16A34A', fontSize: 13, fontWeight: '800' }}>{money(detail.paidTotal)}</Text>
              </View>
            ) : null}
            {detail.refundedTotal > 0 ? (
              <View style={styles.sumRow}>
                <Text style={{ color: tokens.mutedFg, fontSize: 12.5, fontWeight: '700' }}>Refunded</Text>
                <Money amount={detail.refundedTotal} style={{ fontSize: 13, color: tokens.fg }} />
              </View>
            ) : null}
          </Card>

          <View style={{ gap: 10, marginTop: 4 }}>
            {detail.payStatus !== 'PAID' && detail.paymentMethod !== 'COD' && detail.status !== 'CANCELLED' ? (
              <PrimaryButton
                title={`Retry Payment · ${money(detail.grandTotal)}`}
                icon="Lock"
                onPress={() => setRetryPayOpen(true)}
              />
            ) : null}
            <PrimaryButton
              title="Reorder Items"
              icon="ShoppingBag"
              onPress={() => {
                void reorder(detail.id).then((res) => {
                  if (res && res.added.length > 0) navigation.navigate('ShopCart');
                });
              }}
            />
            {SHOP_CANCELLABLE.includes(detail.status) ? (
              <OutlineButton title="Cancel Order" tone="danger" onPress={() => setCancelOpen(true)} />
            ) : null}
          </View>
        </ResponsiveContainer>
      </ScrollView>

      <PaymentModal
        visible={retryPayOpen}
        onClose={() => setRetryPayOpen(false)}
        title="Complete Payment"
        subtitle={`Order #${detail.ref}`}
        amountDue={detail.grandTotal}
        onConfirm={async (method, walletAmt) => {
          const intent = await api.post<{ paymentId: string; orderRef: string }>('/payments', {
            shopOrderId: detail.id,
            method,
            ...(walletAmt && walletAmt > 0 ? { amount: walletAmt } : {}),
          });
          await new Promise((r) => setTimeout(r, 900));
          const verified = await api.patch<{ receiptNo: string }>('/payments', {
            paymentId: intent.paymentId,
            action: 'verify',
          });
          void loadOrder(detail.id);
          return { receiptNo: verified.receiptNo ?? intent.orderRef };
        }}
        onSuccess={({ receiptNo, method }) => {
          setRetryPayOpen(false);
          navigation.replace('ShopOrderStatus', {
            id: detail.id,
            ref: detail.ref,
            amount: detail.grandTotal,
            status: 'success',
            receiptNo,
            paymentMethod: method.toUpperCase(),
          });
        }}
        onFailure={({ message, method }) => {
          setRetryPayOpen(false);
          navigation.replace('ShopOrderStatus', {
            id: detail.id,
            ref: detail.ref,
            amount: detail.grandTotal,
            status: 'failed',
            reason: message,
            paymentMethod: method.toUpperCase(),
          });
        }}
      />

      <BottomSheet visible={cancelOpen} onClose={() => setCancelOpen(false)} title="Cancel Order">
        <TextField label="Reason" value={reason} onChangeText={setReason} />
        <PrimaryButton
          title="Confirm Cancel"
          onPress={async () => {
            await cancelOrder(detail.id, reason);
            setCancelOpen(false);
          }}
        />
      </BottomSheet>

      <BottomSheet visible={!!returnItemId} onClose={() => setReturnItemId(null)} title="Request Item Return">
        <TextField label="Return Reason" value={returnReason} onChangeText={setReturnReason} multiline />
        <PrimaryButton
          title="Submit Return"
          onPress={async () => {
            if (!returnItemId) return;
            await requestReturn(detail.id, returnItemId, returnReason);
            setReturnItemId(null);
          }}
        />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  shopHeader: { paddingBottom: 8 },
  shopTitle: { fontFamily: SERIF_FONT, fontSize: 27, fontWeight: '700', letterSpacing: -0.4 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  ordersPill: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 42, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  cartBtn: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  cartBadge: { position: 'absolute', top: -3, right: -3, minWidth: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  cartBadgeTxt: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', includeFontPadding: false },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, height: 48, marginTop: 12 },
  dropTag: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.18)' },
  shopBannerInner: { flex: 1, paddingHorizontal: 18, paddingVertical: 16, justifyContent: 'space-between' },
  shopBannerCta: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#FFFFFF', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999 },
  shopDotsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, marginTop: 10 },
  shopDot: { height: 6, borderRadius: 3 },
  scroll: { paddingVertical: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  wishFloat: { position: 'absolute', top: 8, right: 8, width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  discBadge: { position: 'absolute', top: 10, left: 10, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  discBadgeTxt: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', letterSpacing: 0.4, includeFontPadding: false },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 5, flexWrap: 'wrap', flex: 1 },
  tileFooterRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8, gap: 6 },
  tileAddCircle: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  trustHighlightsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 12 },
  trustPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth },
  trustPillTxt: { fontSize: 11, fontWeight: '700', includeFontPadding: false },
  secureCheckoutRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: 'rgba(15,15,20,0.08)' },
  gridWrap: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start', gap: 10 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  productHeroBox: { width: '100%', position: 'relative', justifyContent: 'space-between' },
  floatingHeroBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  glassBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(15,15,20,0.58)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.24)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBottomPills: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 38 },
  heroDiscPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  heroDiscTxt: { color: '#FFFFFF', fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  heroStarPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: 'rgba(15,15,20,0.74)' },
  heroStarTxt: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  productSheet: { marginTop: -24, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 20, paddingBottom: 20 },
  sellerChip: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth },
  productTitle: { fontFamily: SERIF_FONT, fontSize: 25, fontWeight: '700', marginTop: 10, letterSpacing: -0.3, lineHeight: 31 },
  priceBlock: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  saveTag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  subLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1, marginBottom: 8 },
  varCard: { paddingHorizontal: 14, paddingVertical: 10, minHeight: 48, borderRadius: 14, borderWidth: 1.5, minWidth: 96, justifyContent: 'center' },
  qtyBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, marginTop: 16 },
  stepperPill: { flexDirection: 'row', alignItems: 'center', borderRadius: 999, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 4, paddingVertical: 3 },
  stepTouch: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepBtn: { width: 36, height: 36, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  footerInnerRow: { flexDirection: 'row', gap: 10 },
  cartLine: { flexDirection: 'row', gap: 13 },
  cartThumb: { width: 76, height: 76, borderRadius: 16 },
  cartHeadRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  trashCircle: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  cartStepTouch: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  perkStrip: { flexDirection: 'row', alignItems: 'center', gap: 9, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 11, marginBottom: 14 },
  perkStripTxt: { fontSize: 12.5, fontWeight: '700', flex: 1 },
  receiptTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  receiptIconBox: { width: 28, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  checkoutSectionHead: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  checkoutIconOrb: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  changeAddrPill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 999 },
  payTile: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13, borderRadius: 18 },
  radioOuter: { width: 20, height: 20, borderRadius: 10, borderWidth: 2 },
  orderCardBody: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
  orderListThumb: { width: 52, height: 52, borderRadius: 14 },
  orderItemThumb: { width: 64, height: 64, borderRadius: 16 },
  orderPayTag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  detailSectionLbl: { fontSize: 11, fontWeight: '800', letterSpacing: 1, marginBottom: 8, marginTop: 2 },
  cancelNoteBox: { borderRadius: 14, padding: 11, marginTop: 12 },
  shipmentRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, marginTop: 8, borderTopWidth: StyleSheet.hairlineWidth, gap: 10 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  sumTotal: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, marginTop: 6, paddingTop: 8 },
  perforatedDivider: { borderBottomWidth: 1, borderStyle: 'dashed', marginVertical: 10 },
});
