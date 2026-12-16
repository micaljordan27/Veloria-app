import * as React from 'react';
import {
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
import { ArrowLeft, ArrowRight, Heart, MapPin, Minus, Package, Plus, Search, ShoppingBag, Sparkles, Star, Trash2 } from 'lucide-react-native';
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
  const { tokens } = useTheme();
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
      style={{ width, padding: 0, overflow: 'hidden', borderRadius: 20 }}
    >
      <View style={{ position: 'relative', backgroundColor: tokens.muted }}>
        {uri ? (
          <Image source={{ uri }} style={{ width: '100%', height: 154 }} resizeMode="cover" />
        ) : (
          <View style={{ width: '100%', height: 154, backgroundColor: tokens.tintA, alignItems: 'center', justifyContent: 'center' }}>
            <ShoppingBag size={28} color={tokens.primary} />
          </View>
        )}
        {discountPct > 0 && (
          <View style={[styles.discBadge, { backgroundColor: tokens.deep }]}>
            <Text style={styles.discBadgeTxt}>{discountPct}% OFF</Text>
          </View>
        )}
        <PressableScale
          accessibilityLabel={wished ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
          onPress={() => void toggleWishlist(item.id)}
          style={[styles.wishFloat, { backgroundColor: 'rgba(255,255,255,0.92)' }]}
        >
          <Heart size={15} color={wished ? '#CA8A04' : '#57534E'} fill={wished ? '#CA8A04' : 'none'} />
        </PressableScale>
      </View>
      <View style={{ padding: 12 }}>
        <Text style={{ fontSize: 10, color: tokens.primary, fontWeight: '800', letterSpacing: 0.5, textTransform: 'uppercase' }} numberOfLines={1}>
          {item.sellerName}
        </Text>
        <Text style={{ fontSize: 14, fontWeight: '700', color: tokens.fg, marginTop: 3, lineHeight: 19, minHeight: 38 }} numberOfLines={2}>
          {item.name}
        </Text>
        <View style={styles.priceRow}>
          <Money amount={item.price} style={{ fontSize: 15 }} />
          {item.mrp && item.mrp > item.price ? (
            <Text style={{ fontSize: 11.5, color: tokens.mutedFg, textDecorationLine: 'line-through' }}>
              {money(item.mrp)}
            </Text>
          ) : null}
        </View>
        <StarRow rating={item.rating} count={item.reviewCount} />
      </View>
    </Card>
  );
});

export function ShopHomeScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const scrollRef = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scrollRef);
  const boot = useShopStore((s) => s.boot);
  const loading = useShopStore((s) => s.bootLoading);
  const loadBoot = useShopStore((s) => s.loadBoot);
  const cartCount = useShopStore((s) => s.cartCount);
  const loadCart = useShopStore((s) => s.loadCart);
  const loadWishlist = useShopStore((s) => s.loadWishlist);

  const loadAll = React.useCallback(async () => {
    await Promise.all([loadBoot(true), loadCart(), loadWishlist()]);
  }, [loadBoot, loadCart, loadWishlist]);

  React.useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const tileWidth = layout.getTileWidth(layout.gridColumns, layout.horizontalPadding * 2, 10, layout.contentMaxWidth);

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
              <Text style={{ fontSize: 10, fontWeight: '800', letterSpacing: 1.4, color: tokens.primary }}>VELORIA APOTHECARY</Text>
              <Text style={[styles.shopTitle, { color: tokens.fg }]} numberOfLines={1}>
                Atelier Shop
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

          {(boot?.banners?.length ?? 0) > 0 && (
            <GradCard
              onPress={() => navigation.navigate('ShopCategory', { title: 'Featured Drops' })}
              style={{ marginBottom: 22, borderRadius: 24, padding: 20 }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <View style={styles.dropTag}>
                  <Sparkles size={11} color="#E6B454" />
                  <Text style={{ color: '#FFE8F1', fontSize: 10, fontWeight: '800', letterSpacing: 1 }}>ATELIER DROP</Text>
                </View>
                <ArrowRight size={16} color="#FFFFFF" />
              </View>
              <Text style={{ color: '#FFFFFF', fontSize: 21, fontWeight: '800', letterSpacing: -0.3 }}>
                {boot!.banners[0].title}
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.82)', fontSize: 13, marginTop: 6, lineHeight: 19 }}>
                {boot!.banners[0].subtitle}
              </Text>
            </GradCard>
          )}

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
                style={{ marginHorizontal: -layout.horizontalPadding }}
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
                style={{ marginHorizontal: -layout.horizontalPadding }}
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
        ListFooterComponent={
          listing?.hasMore ? (
            <OutlineButton
              title={loading ? 'Loading…' : 'Load More'}
              onPress={() => void loadListing({ category: params?.categoryKey, sort, page: listing.page + 1 }, true)}
            />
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

            {loading ? (
              <SkeletonList count={3} />
            ) : result ? (
              <View style={styles.gridWrap}>
                {result.items.map((item) => (
                  <ProductCardTile key={item.id} item={item} width={tileWidth} />
                ))}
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
              <Sparkles size={11} color={tokens.primary} />
              <Text style={{ fontSize: 11, color: tokens.primary, fontWeight: '800', letterSpacing: 0.4 }}>
                {detail.seller.name} · {detail.product.categoryName}
              </Text>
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
  const { tokens } = useTheme();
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
      <ScreenHeader title="Beauty Bag" subtitle={`${cart?.itemCount ?? 0} items`} onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: layout.horizontalPadding,
          paddingVertical: 16,
          paddingBottom: layout.stickySpacerHeight,
        }}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer maxWidth={layout.formMaxWidth}>
          {!cart || cart.lines.length === 0 ? (
            <EmptyState
              icon="ShoppingBag"
              title="Your beauty bag is empty"
              body="Explore salon-grade serums, nail kits, and styling essentials."
              actionLabel="Browse Shop"
              onAction={() => navigation.navigate('CustomerTabs', { screen: 'ShopTab' })}
            />
          ) : (
            <View>
              {cart.lines.map((line) => {
                const uri = resolveMediaUrl(line.imageUrl);
                return (
                  <Card key={line.id} style={{ marginBottom: 10 }}>
                    <View style={styles.cartLine}>
                      {uri ? <Image source={{ uri }} style={styles.cartThumb} /> : <View style={[styles.cartThumb, { backgroundColor: tokens.tintA }]} />}
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={{ fontSize: 14, fontWeight: '700', color: tokens.fg }} numberOfLines={2}>
                          {line.name}
                        </Text>
                        <Text style={{ fontSize: 12, color: tokens.mutedFg }} numberOfLines={1}>
                          {line.variantName} · {line.sellerStoreName}
                        </Text>
                        <View style={[styles.rowBetween, { marginTop: 8 }]}>
                          <Money amount={line.lineTotal} />
                          <View style={styles.stepper}>
                            <Pressable onPress={() => void setCartQty(line.id, Math.max(0, line.qty - 1))} style={[styles.stepBtn, { borderColor: tokens.border }]}>
                              <Minus size={13} color={tokens.fg} />
                            </Pressable>
                            <Text style={{ fontSize: 13, fontWeight: '800', color: tokens.fg, minWidth: 20, textAlign: 'center' }}>{line.qty}</Text>
                            <Pressable onPress={() => void setCartQty(line.id, line.qty + 1)} style={[styles.stepBtn, { borderColor: tokens.border }]}>
                              <Plus size={13} color={tokens.fg} />
                            </Pressable>
                            <Pressable onPress={() => void removeCartLine(line.id)} style={{ marginLeft: 8 }}>
                              <Trash2 size={16} color="#DC2626" />
                            </Pressable>
                          </View>
                        </View>
                      </View>
                    </View>
                  </Card>
                );
              })}

              <Card tone="elevated" style={{ marginTop: 10, borderRadius: 20 }}>
                <Text style={{ fontSize: 12, fontWeight: '800', color: tokens.mutedFg, letterSpacing: 0.7, marginBottom: 8 }}>ORDER RECEIPT</Text>
                <View style={styles.sumRow}>
                  <Text style={{ color: tokens.mutedFg }}>Items Total</Text>
                  <Money amount={cart.itemsTotal} />
                </View>
                <View style={styles.sumRow}>
                  <Text style={{ color: tokens.mutedFg }}>{cart.taxLabel}</Text>
                  <Money amount={cart.taxTotal} />
                </View>
                <View style={styles.sumRow}>
                  <Text style={{ color: tokens.mutedFg }}>Shipping</Text>
                  <Money amount={cart.shippingTotal} />
                </View>
                <View style={[styles.perforatedDivider, { borderBottomColor: tokens.border }]} />
                <View style={styles.sumRow}>
                  <Text style={{ fontSize: 16, fontWeight: '800', color: tokens.fg }}>Grand Total</Text>
                  <Money amount={cart.grandTotal} style={{ fontSize: 20 }} />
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
            onPress={() => navigation.navigate('ShopCheckout')}
          />
        </StickyFooter>
      )}
    </View>
  );
}

export function ShopCheckoutScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const countryCode = useAuthStore((s) => s.countryCode);
  const cart = useShopStore((s) => s.cart);
  const loadCart = useShopStore((s) => s.loadCart);
  const loadOrders = useShopStore((s) => s.loadOrders);
  const addresses = useCustomerStore((s) => s.addresses);
  const selectedAddressId = useCustomerStore((s) => s.selectedAddressId);

  const [addrOpen, setAddrOpen] = React.useState(false);
  const [payMode, setPayMode] = React.useState<'GATEWAY' | 'COD'>('GATEWAY');
  const [couponCode, setCouponCode] = React.useState('');
  const [placing, setPlacing] = React.useState(false);
  const [placedOrder, setPlacedOrder] = React.useState<{ id: string; ref: string; grandTotal: number } | null>(null);
  const [payModalOpen, setPayModalOpen] = React.useState(false);

  const activeAddress = addresses.find((a) => a.id === selectedAddressId) ?? addresses[0] ?? null;

  const handlePlaceOrder = async () => {
    if (!activeAddress) {
      setAddrOpen(true);
      return;
    }
    setPlacing(true);
    try {
      const idemKey = `mob-${Date.now()}`;
      const res = await api.post<{ ok: true; order: { id: string; ref: string; grandTotal: number } }>('/shop/checkout', {
        addressId: activeAddress.id,
        paymentMethod: payMode,
        couponCode: couponCode.trim() || undefined,
        idemKey,
        country: countryCode,
      });
      await loadCart();
      await loadOrders();
      if (payMode === 'GATEWAY') {
        setPlacedOrder(res.order);
        setPayModalOpen(true);
      } else {
        useUiStore.getState().toast(`Order ${res.order.ref} placed!`, 'success');
        navigation.replace('ShopOrderDetail', { id: res.order.id });
      }
    } catch (e) {
      useUiStore.getState().toast(e instanceof Error ? e.message : 'Checkout failed', 'error');
    } finally {
      setPlacing(false);
    }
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
            <Card style={{ marginBottom: 12 }}>
              <View style={styles.rowBetween}>
                <Text style={{ fontSize: 15, fontWeight: '800', color: tokens.fg, flex: 1, minWidth: 0 }}>Delivery Address</Text>
                <OutlineButton title="Change" onPress={() => setAddrOpen(true)} style={{ paddingVertical: 5, paddingHorizontal: 10 }} />
              </View>
              {activeAddress ? (
                <View style={{ marginTop: 8 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <MapPin size={14} color={tokens.primary} />
                    <Text style={{ fontWeight: '700', color: tokens.fg }}>{addressTitle(activeAddress)}</Text>
                  </View>
                  <Text style={{ color: tokens.mutedFg, fontSize: 13, marginTop: 3 }}>{addressShortLine(activeAddress)}</Text>
                </View>
              ) : (
                <OutlineButton title="Add Delivery Address" onPress={() => setAddrOpen(true)} style={{ marginTop: 8 }} />
              )}
            </Card>

            <Card style={{ marginBottom: 12 }}>
              <Text style={{ fontSize: 15, fontWeight: '800', color: tokens.fg, marginBottom: 10 }}>Payment Method</Text>
              <SegmentedControl
                options={[
                  { key: 'GATEWAY', label: 'Online / Wallet' },
                  { key: 'COD', label: 'Cash on Delivery' },
                ]}
                value={payMode}
                onChange={setPayMode}
              />
            </Card>

            <Card style={{ marginBottom: 12 }}>
              <TextField label="Coupon Code (optional)" value={couponCode} onChangeText={setCouponCode} autoCapitalize="characters" placeholder="e.g. GLOW10" />
              <View style={styles.sumRow}>
                <Text style={{ fontWeight: '700', color: tokens.fg }}>Grand Total</Text>
                <Money amount={cart?.grandTotal ?? 0} style={{ fontSize: 18 }} />
              </View>
            </Card>
          </ResponsiveContainer>
        </ScrollView>
      </KeyboardAvoidingView>

      <StickyFooter maxWidth={layout.formMaxWidth}>
        <PrimaryButton
          title={payMode === 'GATEWAY' ? 'Place Order & Pay' : 'Place COD Order'}
          onPress={handlePlaceOrder}
          loading={placing}
        />
      </StickyFooter>

      <AddressSheet visible={addrOpen} onClose={() => setAddrOpen(false)} />

      {placedOrder && (
        <PaymentModal
          visible={payModalOpen}
          onClose={() => {
            setPayModalOpen(false);
            navigation.replace('ShopOrderDetail', { id: placedOrder.id });
          }}
          title="Pay for Order"
          subtitle={`Order #${placedOrder.ref}`}
          amountDue={placedOrder.grandTotal}
          onConfirm={async (method, walletAmt) => {
            const intent = await api.post<{ paymentId: string; orderRef: string }>('/payments', {
              shopOrderId: placedOrder.id,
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
        />
      )}
    </View>
  );
}

export function ShopOrdersScreen() {
  const { tokens } = useTheme();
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
      <ScreenHeader title="My Orders" onBack={() => navigation.goBack()} />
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
          paddingBottom: layout.bottomSafePadding + 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer>
          {loading ? (
            <BookingListSkeleton count={4} />
          ) : orders.length === 0 ? (
            <EmptyState icon="Package" title="No orders yet" body="Your beauty marketplace orders will appear here." />
          ) : (
            orders.map((o, idx) => (
              <FadeInView key={o.id} delay={Math.min(idx * 45, 220)}>
              <Card tone="elevated" onPress={() => navigation.navigate('ShopOrderDetail', { id: o.id })} style={{ marginBottom: 12, borderRadius: 20 }}>
                <View style={styles.rowBetween}>
                  <Text style={{ fontWeight: '800', color: tokens.fg, flex: 1, minWidth: 0, paddingRight: 8 }} numberOfLines={1}>
                    {o.ref}
                  </Text>
                  <StatusPill status={o.status} tone={SHOP_ORDER_STATUS_HEX[o.status]} />
                </View>
                <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 4 }}>
                  {fmtDate(o.placedAt)} · {o.itemCount} item(s)
                </Text>
                <View style={[styles.rowBetween, { marginTop: 10 }]}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: tokens.fg, flex: 1, minWidth: 0, paddingRight: 8 }} numberOfLines={1}>
                    {o.items[0]?.name}
                  </Text>
                  <Money amount={o.grandTotal} style={{ fontSize: 15 }} />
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

export function ShopOrderDetailScreen() {
  const { tokens } = useTheme();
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

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title={detail.ref} subtitle={detail.status} onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: layout.horizontalPadding,
          paddingVertical: 16,
          paddingBottom: layout.bottomSafePadding + 24,
        }}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer maxWidth={layout.contentMaxWidth}>
          <Card tone="elevated" style={{ marginBottom: 14, borderRadius: 20 }}>
            <View style={styles.rowBetween}>
              <StatusPill status={detail.status} tone={SHOP_ORDER_STATUS_HEX[detail.status]} />
              <Money amount={detail.grandTotal} style={{ fontSize: 20 }} />
            </View>
            <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 8 }}>
              Payment: {detail.paymentMethod} · {detail.payStatus}
            </Text>
            {orderStepIdx >= 0 && (
              <StepProgressBar
                total={5}
                current={orderStepIdx}
                labels={['Placed', 'Confirmed', 'Packed', 'Shipped', 'Delivered']}
                style={{ marginTop: 16 }}
              />
            )}
          </Card>

          {detail.items.map((it) => (
            <Card key={it.id} style={{ marginBottom: 10 }}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
                  <Text style={{ fontSize: 14, fontWeight: '700', color: tokens.fg }} numberOfLines={2}>
                    {it.name}
                  </Text>
                  <Text style={{ fontSize: 12, color: tokens.mutedFg }}>{it.variantName} × {it.qty}</Text>
                </View>
                <Money amount={it.lineTotal} />
              </View>
              {SHOP_RETURNABLE.includes(it.status) && (
                <OutlineButton
                  title="Request Return"
                  onPress={() => setReturnItemId(it.id)}
                  style={{ marginTop: 8, paddingVertical: 6 }}
                />
              )}
            </Card>
          ))}

          <View style={{ gap: 10, marginTop: 8 }}>
            <PrimaryButton
              title="Reorder Items"
              onPress={() => {
                void reorder(detail.id).then((res) => {
                  if (res && res.added.length > 0) navigation.navigate('ShopCart');
                });
              }}
            />
            {SHOP_CANCELLABLE.includes(detail.status) && (
              <OutlineButton title="Cancel Order" tone="danger" onPress={() => setCancelOpen(true)} />
            )}
          </View>
        </ResponsiveContainer>
      </ScrollView>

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
  scroll: { paddingVertical: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  wishFloat: { position: 'absolute', top: 8, right: 8, width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  discBadge: { position: 'absolute', top: 10, left: 10, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  discBadgeTxt: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', letterSpacing: 0.4, includeFontPadding: false },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginVertical: 5 },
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
  cartLine: { flexDirection: 'row', gap: 12 },
  cartThumb: { width: 68, height: 68, borderRadius: 14 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  sumTotal: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, marginTop: 6, paddingTop: 8 },
  perforatedDivider: { borderBottomWidth: 1, borderStyle: 'dashed', marginVertical: 10 },
});
