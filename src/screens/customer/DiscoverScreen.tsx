import * as React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useNavigation, useScrollToTop } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowRight,
  BadgeCheck,
  ChevronDown,
  ChevronRight,
  Heart,
  MapPin,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { SERIF_FONT, TYPE, type ThemeTokens } from '../../config/theme';
import {
  Avatar,
  BottomSheet,
  Card,
  Chip,
  DiscoverSkeleton,
  EmptyState,
  FocusStatusBar,
  LucideIcon,
  Money,
  OutlineButton,
  PrimaryButton,
  PulseDot,
} from '../../components/ui';
import { LocationPickerSheet } from '../../components/map/LocationPickerSheet';
import { CATEGORY_GROUPS } from '../../config/constants';
import { getCountry } from '../../config/countries';
import { useAuthStore, useCustomerStore } from '../../store';
import { useResponsiveLayout } from '../../hooks';
import { resolveMediaUrl } from '../../services/apiClient';
import type { CustomerStackParamList } from '../../types/navigation';
import type { DiscoverArtist } from '../../types/veloria';

type Nav = NativeStackNavigationProp<CustomerStackParamList>;

const SORTS: { key: 'nearest' | 'rating' | 'price_low' | 'recommended'; label: string }[] = [
  { key: 'nearest', label: 'Nearest' },
  { key: 'rating', label: 'Top Rated' },
  { key: 'price_low', label: 'Price: Low' },
  { key: 'recommended', label: 'Recommended' },
];

const RADII = [5, 10, 20, 40];

const GROUP_ICONS: Record<string, string> = {
  all: 'Sparkles',
  nails: 'Hand',
  hair: 'Scissors',
  barber: 'Scissors',
  beauty: 'Sparkles',
  spa: 'Flower2',
};

const SpotlightCard = React.memo(function SpotlightCard({
  item,
  tokens,
  isDark,
  isFav,
  onToggleFav,
  onPress,
}: {
  item: DiscoverArtist;
  tokens: ThemeTokens;
  isDark: boolean;
  isFav: boolean;
  onToggleFav: (id: string) => void;
  onPress: (id: string) => void;
}) {
  const cover = resolveMediaUrl(item.coverUrl ?? item.avatarUrl);
  return (
    <View style={styles.spotlightWrap}>
      <View style={styles.spotlightHeader}>
        <View style={styles.spotlightEyebrowRow}>
          <Sparkles size={13} color="#E6B454" />
          <Text style={[styles.spotlightEyebrow, { color: tokens.accent }]}>TOP PICK NEAR YOU</Text>
        </View>
      </View>

      <Card
        tone="elevated"
        onPress={() => onPress(item.id)}
        style={{
          padding: 0,
          borderRadius: 26,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.05)',
          backgroundColor: tokens.card,
          shadowColor: '#0F0F14',
          shadowOpacity: 0.08,
          shadowRadius: 20,
          shadowOffset: { width: 0, height: 8 },
          elevation: 4,
        }}
      >
        <View style={styles.spotlightMedia}>
          {cover ? (
            <Image source={{ uri: cover }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          ) : (
            <LinearGradient colors={[tokens.cta1, tokens.cta2, tokens.cta3]} style={StyleSheet.absoluteFill} />
          )}
          <LinearGradient
            colors={['rgba(15,15,20,0.12)', 'rgba(15,15,20,0.04)', 'rgba(15,15,20,0.72)']}
            locations={[0, 0.45, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.spotlightTopOverlay}>
            <View style={styles.spotlightRatingPill}>
              <Star size={11} color="#E6B454" fill="#E6B454" />
              <Text style={[styles.spotlightRatingTxt, TYPE.tabular]}>
                {item.rating.toFixed(1)} · {item.reviewCount} reviews
              </Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isFav ? `Remove ${item.businessName}` : `Save ${item.businessName}`}
              hitSlop={8}
              onPress={() => onToggleFav(item.id)}
              style={styles.spotlightFavBtn}
            >
              <Heart
                size={15}
                color={isFav ? '#EC1E79' : '#FFFFFF'}
                fill={isFav ? '#EC1E79' : 'none'}
              />
            </Pressable>
          </View>

          <View style={styles.spotlightBottomOverlay}>
            <View style={styles.nameBadgeLine}>
              <Text style={styles.spotlightTitle} numberOfLines={1}>
                {item.businessName}
              </Text>
              <BadgeCheck size={16} color="#E6B454" />
            </View>
            <Text style={styles.spotlightArea} numberOfLines={1}>
              {item.area} · {item.distanceLabel} · {item.popularService}
            </Text>
          </View>
        </View>

        <View style={styles.spotlightFooter}>
          <View>
            <Text style={[styles.fromLbl, { color: tokens.mutedFg }]}>STARTING FROM</Text>
            <Money amount={item.startingPrice} style={{ fontSize: 17, fontWeight: '800', color: tokens.fg }} />
          </View>
          <LinearGradient
            colors={[tokens.cta1, tokens.cta3]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.spotlightCta}
          >
            <Text style={styles.spotlightCtaTxt}>Book Now</Text>
            <ArrowRight size={13} color="#FFFFFF" />
          </LinearGradient>
        </View>
      </Card>
    </View>
  );
});

const CleanStudioRow = React.memo(function CleanStudioRow({
  item,
  tokens,
  isDark,
  isFav,
  onToggleFav,
  onPress,
}: {
  item: DiscoverArtist;
  tokens: ThemeTokens;
  isDark: boolean;
  isFav: boolean;
  onToggleFav: (id: string) => void;
  onPress: (id: string) => void;
}) {
  return (
    <Card
      tone="elevated"
      onPress={() => onPress(item.id)}
      style={{
        borderRadius: 22,
        borderWidth: 1,
        padding: 14,
        marginBottom: 12,
        borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.05)',
        backgroundColor: tokens.card,
        shadowColor: '#0F0F14',
        shadowOpacity: 0.04,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        elevation: 2,
      }}
    >
      <View style={styles.rowTop}>
        <View style={[styles.rowAvatarRing, { borderColor: tokens.tintB }]}>
          <Avatar uri={item.avatarUrl ?? item.coverUrl} name={item.businessName} size={58} />
        </View>

        <View style={styles.rowMain}>
          <View style={styles.rowTitleLine}>
            <Text style={[styles.rowTitle, { color: tokens.fg }]} numberOfLines={1}>
              {item.businessName}
            </Text>
            <BadgeCheck size={14} color="#E6B454" />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isFav ? `Remove ${item.businessName}` : `Save ${item.businessName}`}
              hitSlop={8}
              onPress={() => onToggleFav(item.id)}
              style={styles.rowFavBtn}
            >
              <Heart
                size={15}
                color={isFav ? '#EC1E79' : tokens.mutedFg}
                fill={isFav ? '#EC1E79' : 'none'}
              />
            </Pressable>
          </View>

          <View style={styles.rowMetaLine}>
            <Star size={12} color="#E6B454" fill="#E6B454" />
            <Text style={[styles.rowRatingTxt, TYPE.tabular, { color: tokens.fg }]}>
              {item.rating.toFixed(1)}
            </Text>
            <Text style={[styles.rowMutedTxt, { color: tokens.mutedFg }]}>
              ({item.reviewCount}) · {item.area} · {item.distanceLabel}
            </Text>
          </View>

          <View style={styles.rowTags}>
            <View style={[styles.specPill, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' }]}>
              <Text style={[styles.specTxt, { color: tokens.primary }]} numberOfLines={1}>
                {item.popularService}
              </Text>
            </View>
            {item.homeEligible ? (
              <View style={[styles.modePill, { backgroundColor: tokens.bg }]}>
                <Text style={[styles.modeTxt, { color: tokens.mutedFg }]}>Home Visit</Text>
              </View>
            ) : null}
            {item.queueLive ? (
              <View style={[styles.queuePill, { backgroundColor: tokens.tintB }]}>
                <PulseDot color="#22C55E" size={5} />
                <Text style={[styles.queueTxt, { color: tokens.accent }]}>
                  {item.queueLive.waiting} waiting
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </View>

      <View style={[styles.rowFooter, { borderTopColor: tokens.border }]}>
        <View style={styles.rowPriceWrap}>
          <Text style={[styles.rowFromTxt, { color: tokens.mutedFg }]}>From </Text>
          <Money amount={item.startingPrice} style={{ fontSize: 15, fontWeight: '800', color: tokens.fg }} />
        </View>
        <View style={styles.rowActionWrap}>
          <Text style={[styles.rowActionTxt, { color: tokens.primary }]}>View Studio</Text>
          <View style={[styles.rowChevron, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' }]}>
            <ChevronRight size={14} color={tokens.primary} />
          </View>
        </View>
      </View>
    </Card>
  );
});

export function DiscoverScreen() {
  const { tokens, isDark } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const listRef = React.useRef<FlatList<DiscoverArtist>>(null);
  useScrollToTop(listRef);

  const countryCode = useAuthStore((s) => s.countryCode);
  const cfg = getCountry(countryCode);
  const discoverLoc = useCustomerStore((s) => s.discoverLoc);
  const filters = useCustomerStore((s) => s.artistFilters);
  const setFilters = useCustomerStore((s) => s.setArtistFilters);
  const discover = useCustomerStore((s) => s.discover);
  const setRadius = useCustomerStore((s) => s.setDiscoverRadius);
  const loadDiscover = useCustomerStore((s) => s.loadDiscover);
  const favorites = useCustomerStore((s) => s.favorites);
  const toggleFavorite = useCustomerStore((s) => s.toggleFavorite);

  const [query, setQuery] = React.useState(filters.search ?? '');
  const [filterSheetOpen, setFilterSheetOpen] = React.useState(false);
  const [locSheetOpen, setLocSheetOpen] = React.useState(false);
  const [onlyTopRated, setOnlyTopRated] = React.useState(false);
  const [onlyLiveQueue, setOnlyLiveQueue] = React.useState(false);

  const favoriteIds = React.useMemo(() => new Set(favorites), [favorites]);

  const filteredResults = React.useMemo(() => {
    return discover.results.filter((a) => {
      if (onlyTopRated && a.rating < 4.8) return false;
      if (onlyLiveQueue && !a.queueLive) return false;
      return true;
    });
  }, [discover.results, onlyLiveQueue, onlyTopRated]);

  const spotlight = filteredResults[0] ?? null;
  const restResults = filteredResults.length > 1 ? filteredResults.slice(1) : [];

  const activeFilterCount =
    (filters.sort && filters.sort !== 'nearest' ? 1 : 0) +
    (filters.mode ? 1 : 0) +
    (onlyTopRated ? 1 : 0) +
    (onlyLiveQueue ? 1 : 0) +
    ((discover.radiusKm ?? discover.defaultRadiusKm) !== discover.defaultRadiusKm ? 1 : 0);

  React.useEffect(() => {
    void loadDiscover(1);
  }, [filters, discoverLoc, discover.radiusKm, loadDiscover]);

  const submitSearch = React.useCallback(() => {
    setFilters({ ...filters, search: query.trim() || undefined });
  }, [filters, query, setFilters]);

  const openArtist = React.useCallback(
    (id: string) => {
      navigation.navigate('ArtistDetail', { id });
    },
    [navigation],
  );

  const handleToggleFav = React.useCallback(
    (id: string) => {
      void toggleFavorite(id);
    },
    [toggleFavorite],
  );

  const resetAllFilters = () => {
    setOnlyTopRated(false);
    setOnlyLiveQueue(false);
    setRadius(discover.defaultRadiusKm);
    setFilters({ sort: 'nearest' });
  };

  const renderItem = React.useCallback(
    ({ item }: { item: DiscoverArtist }) => (
      <CleanStudioRow
        item={item}
        tokens={tokens}
        isDark={isDark}
        isFav={favoriteIds.has(item.id)}
        onToggleFav={handleToggleFav}
        onPress={openArtist}
      />
    ),
    [favoriteIds, handleToggleFav, isDark, openArtist, tokens],
  );

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />

      <FlatList
        ref={listRef}
        style={{ flex: 1 }}
        data={restResults}
        keyExtractor={(x) => x.id}
        renderItem={renderItem}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={7}
        refreshControl={
          <RefreshControl
            refreshing={discover.loading}
            onRefresh={() => void loadDiscover(1)}
            tintColor={tokens.primary}
          />
        }
        onEndReached={() => {
          if (!discover.loading && discover.page < discover.pages) {
            void loadDiscover(discover.page + 1);
          }
        }}
        onEndReachedThreshold={0.4}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{
          paddingTop: layout.headerTopPadding,
          paddingHorizontal: layout.horizontalPadding,
          paddingBottom: layout.bottomSafePadding + 28,
          maxWidth: layout.contentMaxWidth,
          width: '100%',
          alignSelf: 'center',
        }}
        ListHeaderComponent={
          <View>
            {/* Airy Single-Row Header */}
            <View style={styles.topRow}>
              <Text style={[styles.pageTitle, { color: tokens.fg }]}>Discover</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Change location"
                onPress={() => setLocSheetOpen(true)}
                style={[
                  styles.locPill,
                  {
                    backgroundColor: tokens.card,
                    borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.06)',
                  },
                ]}
              >
                <MapPin size={14} color={tokens.primary} />
                <Text style={[styles.locPillTxt, { color: tokens.fg }]} numberOfLines={1}>
                  {discoverLoc?.label ?? cfg.defaultCity}
                </Text>
                <ChevronDown size={13} color={tokens.mutedFg} />
              </Pressable>
            </View>

            {/* Floating Pill Search Bar */}
            <View
              style={[
                styles.searchBar,
                {
                  backgroundColor: tokens.card,
                  borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.06)',
                },
              ]}
            >
              <Search size={17} color={tokens.primary} />
              <TextInput
                value={query}
                onChangeText={setQuery}
                onSubmitEditing={submitSearch}
                returnKeyType="search"
                placeholder="Search studios, bridal, nails, hair…"
                placeholderTextColor={tokens.mutedFg}
                style={[styles.searchInput, { color: tokens.fg }]}
              />
              {query ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear search"
                  hitSlop={10}
                  onPress={() => {
                    setQuery('');
                    setFilters({ ...filters, search: undefined });
                  }}
                  style={styles.clearBtn}
                >
                  <X size={15} color={tokens.mutedFg} />
                </Pressable>
              ) : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Open filters"
                onPress={() => setFilterSheetOpen(true)}
                style={[
                  styles.filterCircle,
                  {
                    backgroundColor:
                      activeFilterCount > 0 ? tokens.primary : isDark ? tokens.tintA : '#EEE5FF',
                  },
                ]}
              >
                <SlidersHorizontal
                  size={14}
                  color={activeFilterCount > 0 ? '#FFFFFF' : tokens.primary}
                />
              </Pressable>
            </View>

            {/* Editorial Icon-Circle Categories Strip */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              style={{ flexGrow: 0, marginTop: 18, marginBottom: 22 }}
              contentContainerStyle={{ gap: 16, paddingRight: 8 }}
            >
              {CATEGORY_GROUPS.map((g, idx) => {
                const active = (filters.group ?? 'all') === g.key;
                const isPink = idx % 2 === 1;
                return (
                  <Pressable
                    key={g.key}
                    onPress={() =>
                      setFilters({
                        ...filters,
                        group: g.key === 'all' ? null : g.key,
                        category: null,
                      })
                    }
                    style={styles.catCircleItem}
                  >
                    <View
                      style={[
                        styles.catCircle,
                        {
                          backgroundColor: active
                            ? tokens.primary
                            : isPink
                              ? tokens.tintB
                              : isDark
                                ? tokens.tintA
                                : '#EEE5FF',
                        },
                      ]}
                    >
                      <LucideIcon
                        name={GROUP_ICONS[g.key] ?? 'Sparkles'}
                        size={19}
                        color={active ? '#FFFFFF' : isPink ? tokens.accent : tokens.primary}
                      />
                    </View>
                    <Text
                      style={[
                        styles.catCircleLbl,
                        { color: active ? tokens.primary : tokens.fg, fontWeight: active ? '800' : '600' },
                      ]}
                      numberOfLines={1}
                    >
                      {g.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {/* Spotlight Featured Studio */}
            {spotlight ? (
              <SpotlightCard
                item={spotlight}
                tokens={tokens}
                isDark={isDark}
                isFav={favoriteIds.has(spotlight.id)}
                onToggleFav={handleToggleFav}
                onPress={openArtist}
              />
            ) : null}

            {/* Section Header for remaining studios */}
            {restResults.length > 0 ? (
              <View style={styles.listSectionHeader}>
                <Text style={[styles.listSectionTitle, { color: tokens.fg }]}>
                  More Studios Nearby
                </Text>
                <Text style={[styles.listSectionCount, { color: tokens.mutedFg }]}>
                  {filteredResults.length} within {discover.radiusKm ?? discover.defaultRadiusKm} km
                </Text>
              </View>
            ) : null}

            {!spotlight && discover.loading ? <DiscoverSkeleton count={4} /> : null}
          </View>
        }
        ListEmptyComponent={
          !spotlight && !discover.loading ? (
            <EmptyState
              icon="MapPin"
              title="No studios in this area"
              body="Try expanding your search radius or resetting filters."
              actionLabel={
                discover.suggestedRadiusKm
                  ? `Expand to ${discover.suggestedRadiusKm} km`
                  : 'Reset Filters'
              }
              onAction={() => {
                if (discover.suggestedRadiusKm) setRadius(discover.suggestedRadiusKm);
                else resetAllFilters();
              }}
            />
          ) : undefined
        }
        ListFooterComponent={
          discover.loading && filteredResults.length > 0 ? (
            <View style={{ paddingVertical: 16, alignItems: 'center' }}>
              <ActivityIndicator size="small" color={tokens.primary} />
            </View>
          ) : undefined
        }
      />

      {/* Filters Bottom Sheet */}
      <BottomSheet
        visible={filterSheetOpen}
        onClose={() => setFilterSheetOpen(false)}
        title="Filter Studios"
      >
        <View style={styles.sheetGroup}>
          <Text style={[styles.sheetLabel, { color: tokens.mutedFg }]}>SORT BY</Text>
          <View style={styles.sheetChips}>
            {SORTS.map((s) => (
              <Chip
                key={s.key}
                label={s.label}
                active={(filters.sort ?? 'nearest') === s.key}
                onPress={() => setFilters({ ...filters, sort: s.key })}
              />
            ))}
          </View>
        </View>

        <View style={styles.sheetGroup}>
          <Text style={[styles.sheetLabel, { color: tokens.mutedFg }]}>SERVICE MODE</Text>
          <View style={styles.sheetChips}>
            <Chip
              label="Any"
              active={!filters.mode}
              onPress={() => setFilters({ ...filters, mode: null })}
            />
            <Chip
              label="At Studio"
              active={filters.mode === 'salon'}
              onPress={() => setFilters({ ...filters, mode: 'salon' })}
            />
            <Chip
              label="Home Visit"
              active={filters.mode === 'home'}
              onPress={() => setFilters({ ...filters, mode: 'home' })}
            />
          </View>
        </View>

        <View style={styles.sheetGroup}>
          <Text style={[styles.sheetLabel, { color: tokens.mutedFg }]}>SEARCH RADIUS</Text>
          <View style={styles.sheetChips}>
            {RADII.map((km) => (
              <Chip
                key={km}
                label={`${km} km`}
                active={(discover.radiusKm ?? discover.defaultRadiusKm) === km}
                onPress={() => setRadius(km)}
              />
            ))}
          </View>
        </View>

        <View style={styles.sheetGroup}>
          <Text style={[styles.sheetLabel, { color: tokens.mutedFg }]}>QUICK FILTERS</Text>
          <View style={styles.sheetChips}>
            <Chip
              label="Top Rated 4.8+"
              active={onlyTopRated}
              onPress={() => setOnlyTopRated((v) => !v)}
            />
            <Chip
              label="Live Queue"
              active={onlyLiveQueue}
              onPress={() => setOnlyLiveQueue((v) => !v)}
            />
          </View>
        </View>

        <View style={styles.sheetActions}>
          <OutlineButton title="Reset" onPress={resetAllFilters} style={{ flex: 1 }} />
          <PrimaryButton
            title={`Show ${filteredResults.length}`}
            onPress={() => setFilterSheetOpen(false)}
            style={{ flex: 1.4 }}
          />
        </View>
      </BottomSheet>

      <LocationPickerSheet
        visible={locSheetOpen}
        onClose={() => setLocSheetOpen(false)}
        onLocationChanged={() => void loadDiscover(1)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    gap: 12,
  },
  pageTitle: { fontFamily: SERIF_FONT, fontSize: 28, fontWeight: '700', letterSpacing: -0.4 },
  locPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: 175,
    minHeight: 40,
    paddingHorizontal: 13,
    borderRadius: 999,
    borderWidth: 1,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  locPillTxt: { fontSize: 12.5, fontWeight: '700', flexShrink: 1 },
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
  searchInput: { flex: 1, fontSize: 14, fontWeight: '500', paddingVertical: 0 },
  clearBtn: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  filterCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catCircleItem: { width: 62, alignItems: 'center', gap: 6 },
  catCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catCircleLbl: { fontSize: 11.5, textAlign: 'center', includeFontPadding: false },
  spotlightWrap: { marginBottom: 24 },
  spotlightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  spotlightEyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  spotlightEyebrow: { fontSize: 10.5, fontWeight: '800', letterSpacing: 1.3 },
  spotlightMedia: {
    height: 186,
    padding: 14,
    justifyContent: 'space-between',
    position: 'relative',
  },
  spotlightTopOverlay: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  spotlightRatingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(15,15,20,0.72)',
  },
  spotlightRatingTxt: { color: '#FFFFFF', fontSize: 11, fontWeight: '700', includeFontPadding: false },
  spotlightFavBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(15,15,20,0.46)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  spotlightBottomOverlay: { gap: 3 },
  nameBadgeLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  spotlightTitle: { color: '#FFFFFF', fontFamily: SERIF_FONT, fontSize: 22, fontWeight: '700', flexShrink: 1 },
  spotlightArea: { color: 'rgba(255,255,255,0.9)', fontSize: 12.5, fontWeight: '600' },
  spotlightFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  fromLbl: { fontSize: 9.5, fontWeight: '800', letterSpacing: 0.9, marginBottom: 1 },
  spotlightCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
  },
  spotlightCtaTxt: { color: '#FFFFFF', fontSize: 13, fontWeight: '800', includeFontPadding: false },
  listSectionHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  listSectionTitle: { fontSize: 17.5, fontWeight: '800', letterSpacing: -0.2 },
  listSectionCount: { fontSize: 12, fontWeight: '600' },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  rowAvatarRing: { borderWidth: 2, borderRadius: 999, padding: 2 },
  rowMain: { flex: 1, minWidth: 0, gap: 4 },
  rowTitleLine: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  rowTitle: { fontSize: 15.5, fontWeight: '800', flexShrink: 1 },
  rowFavBtn: { marginLeft: 'auto', padding: 2 },
  rowMetaLine: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rowRatingTxt: { fontSize: 12, fontWeight: '800' },
  rowMutedTxt: { fontSize: 12, fontWeight: '500', flex: 1 },
  rowTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 2 },
  specPill: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 999 },
  specTxt: { fontSize: 10.5, fontWeight: '800', includeFontPadding: false },
  modePill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  modeTxt: { fontSize: 10.5, fontWeight: '700', includeFontPadding: false },
  queuePill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  queueTxt: { fontSize: 10.5, fontWeight: '800', includeFontPadding: false },
  rowFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  rowPriceWrap: { flexDirection: 'row', alignItems: 'baseline' },
  rowFromTxt: { fontSize: 12, fontWeight: '500' },
  rowActionWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowActionTxt: { fontSize: 12.5, fontWeight: '800' },
  rowChevron: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  sheetGroup: { marginBottom: 16 },
  sheetLabel: { fontSize: 10.5, fontWeight: '800', letterSpacing: 1, marginBottom: 8 },
  sheetChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sheetActions: { flexDirection: 'row', gap: 10, marginTop: 6, marginBottom: 12 },
});
