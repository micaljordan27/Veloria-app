import * as React from 'react';
import { FlatList, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation, useScrollToTop } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { MapPin, Search, SlidersHorizontal, Star, X } from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { SERIF_FONT, type ThemeTokens } from '../../config/theme';
import { Avatar, Card, Chip, DiscoverSkeleton, EmptyState, FadeInView, FocusStatusBar, Money, OutlineButton, PressableScale, ResponsiveContainer } from '../../components/ui';
import { CATEGORY_GROUPS } from '../../config/constants';
import { useCustomerStore } from '../../store';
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

const DiscoverStudioCard = React.memo(function DiscoverStudioCard({
  item,
  tokens,
  onPress,
}: {
  item: DiscoverArtist;
  tokens: ThemeTokens;
  onPress: (id: string) => void;
}) {
  const cover = resolveMediaUrl(item.coverUrl);
  return (
    <Card
      tone="elevated"
      onPress={() => onPress(item.id)}
      style={{ marginBottom: 14, padding: 0, overflow: 'hidden', borderRadius: 22 }}
    >
      <View style={styles.coverBox}>
        {cover ? (
          <Image source={{ uri: cover }} style={StyleSheet.absoluteFill} resizeMode="cover" />
        ) : (
          <LinearGradient colors={[tokens.deep2, tokens.plum]} style={StyleSheet.absoluteFill} />
        )}
        <LinearGradient
          colors={['rgba(28,16,32,0.10)', 'rgba(28,16,32,0.62)']}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.coverOverlayTop}>
          <View style={styles.distancePill}>
            <MapPin size={11} color="#E6B454" />
            <Text style={styles.distancePillTxt}>{item.distanceLabel}</Text>
          </View>
          <View style={styles.starOverlayPill}>
            <Star size={11} color="#E6B454" fill="#E6B454" />
            <Text style={styles.starOverlayTxt}>
              {item.rating.toFixed(1)} ({item.reviewCount})
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.cardBody}>
        <View style={styles.avatarOverlapRow}>
          <View style={[styles.avatarRing, { borderColor: tokens.card, backgroundColor: tokens.card }]}>
            <Avatar uri={item.avatarUrl} name={item.businessName} size={52} />
          </View>
          <View style={styles.badges}>
            {item.studioEligible && (
              <View style={[styles.modeBadge, { backgroundColor: tokens.muted, borderColor: tokens.border }]}>
                <Text style={[styles.modeBadgeTxt, { color: tokens.fg }]}>Salon</Text>
              </View>
            )}
            {item.homeEligible && (
              <View style={[styles.modeBadge, { backgroundColor: tokens.tintA, borderColor: tokens.border }]}>
                <Text style={[styles.modeBadgeTxt, { color: tokens.goldInk }]}>
                  {item.travelFee != null ? `Home +${item.travelFee}` : 'Home Visit'}
                </Text>
              </View>
            )}
            {item.queueLive && (
              <View style={[styles.modeBadge, { backgroundColor: tokens.tintC, borderColor: tokens.border }]}>
                <Text style={[styles.modeBadgeTxt, { color: tokens.goldInk }]}>Queue: {item.queueLive.waiting}</Text>
              </View>
            )}
          </View>
        </View>

        <Text style={[styles.name, { color: tokens.fg }]} numberOfLines={1}>
          {item.businessName}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 }}>
          <MapPin size={12} color={tokens.mutedFg} />
          <Text style={[styles.meta, { color: tokens.mutedFg, flex: 1 }]} numberOfLines={1}>
            {item.area}
          </Text>
        </View>

        <View style={[styles.cardFooter, { borderTopColor: tokens.border }]}>
          <Text style={{ fontSize: 12.5, color: tokens.primary, fontWeight: '700', flex: 1, minWidth: 0 }} numberOfLines={1}>
            {item.popularService}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text style={{ fontSize: 11.5, color: tokens.mutedFg, includeFontPadding: false }}>From</Text>
            <Money amount={item.startingPrice} style={{ fontSize: 15 }} />
          </View>
        </View>
      </View>
    </Card>
  );
});

export function DiscoverScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const listRef = React.useRef<FlatList<DiscoverArtist>>(null);
  useScrollToTop(listRef);

  const discoverLoc = useCustomerStore((s) => s.discoverLoc);
  const filters = useCustomerStore((s) => s.artistFilters);
  const setFilters = useCustomerStore((s) => s.setArtistFilters);
  const discover = useCustomerStore((s) => s.discover);
  const setRadius = useCustomerStore((s) => s.setDiscoverRadius);
  const loadDiscover = useCustomerStore((s) => s.loadDiscover);

  const [query, setQuery] = React.useState(filters.search ?? '');
  const [filtersExpanded, setFiltersExpanded] = React.useState(false);

  const activeFilterCount =
    (filters.sort && filters.sort !== 'nearest' ? 1 : 0) +
    (filters.mode ? 1 : 0) +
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

  const renderItem = React.useCallback(
    ({ item }: { item: DiscoverArtist }) => (
      <DiscoverStudioCard item={item} tokens={tokens} onPress={openArtist} />
    ),
    [openArtist, tokens],
  );

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <FocusStatusBar style="auto" />
      <View
        style={[
          styles.header,
          {
            paddingTop: layout.headerTopPadding,
            paddingHorizontal: layout.horizontalPadding,
          },
        ]}
      >
        <ResponsiveContainer>
          <View style={styles.headerTitleRow}>
            <Text style={[styles.pageTitle, { color: tokens.fg }]}>Explore Studios</Text>
            <PressableScale
              accessibilityLabel="Toggle sort and radius filters"
              onPress={() => setFiltersExpanded((v) => !v)}
              style={[
                styles.filterToggleBtn,
                {
                  backgroundColor: filtersExpanded || activeFilterCount > 0 ? tokens.primary : tokens.card,
                  borderColor: filtersExpanded || activeFilterCount > 0 ? tokens.primary : tokens.border,
                },
              ]}
            >
              <SlidersHorizontal size={14} color={filtersExpanded || activeFilterCount > 0 ? tokens.primaryFg : tokens.fg} />
              <Text style={{ fontSize: 12, fontWeight: '800', color: filtersExpanded || activeFilterCount > 0 ? tokens.primaryFg : tokens.fg, includeFontPadding: false }}>
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
              </Text>
            </PressableScale>
          </View>

          <View style={[styles.searchBox, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
            <Search size={16} color={tokens.primary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={submitSearch}
              returnKeyType="search"
              placeholder="Search salon, service, nail art, barber…"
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
                <X size={16} color={tokens.mutedFg} />
              </Pressable>
            ) : null}
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            style={{ marginTop: 10, marginHorizontal: -layout.horizontalPadding }}
            contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 7 }}
          >
            {CATEGORY_GROUPS.map((g) => (
              <Chip
                key={g.key}
                label={g.label}
                active={(filters.group ?? 'all') === g.key}
                onPress={() => setFilters({ ...filters, group: g.key === 'all' ? null : g.key, category: null })}
              />
            ))}
          </ScrollView>

          {filtersExpanded && (
            <FadeInView offsetY={4}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                style={{ marginTop: 8, marginHorizontal: -layout.horizontalPadding }}
                contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 7 }}
              >
                {SORTS.map((s) => (
                  <Chip
                    key={s.key}
                    label={s.label}
                    active={(filters.sort ?? 'nearest') === s.key}
                    onPress={() => setFilters({ ...filters, sort: s.key })}
                  />
                ))}
                <Chip
                  label="Home Visit"
                  active={filters.mode === 'home'}
                  onPress={() => setFilters({ ...filters, mode: filters.mode === 'home' ? null : 'home' })}
                />
                <Chip
                  label="At Salon"
                  active={filters.mode === 'salon'}
                  onPress={() => setFilters({ ...filters, mode: filters.mode === 'salon' ? null : 'salon' })}
                />
                {RADII.map((km) => (
                  <Chip
                    key={km}
                    label={`${km} km`}
                    active={(discover.radiusKm ?? discover.defaultRadiusKm) === km}
                    onPress={() => setRadius(km)}
                  />
                ))}
              </ScrollView>
            </FadeInView>
          )}
        </ResponsiveContainer>
      </View>

      <FlatList
        ref={listRef}
        data={discover.results}
        keyExtractor={(x) => x.id}
        renderItem={renderItem}
        initialNumToRender={6}
        maxToRenderPerBatch={6}
        windowSize={7}
        removeClippedSubviews
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[
          styles.list,
          {
            paddingHorizontal: layout.horizontalPadding,
            paddingBottom: layout.bottomSafePadding + 20,
            maxWidth: layout.contentMaxWidth,
            width: '100%',
            alignSelf: 'center',
          },
        ]}
        ListHeaderComponent={
          <Text style={[styles.countTxt, { color: tokens.mutedFg }]}>
            {discover.total} curated studio{discover.total === 1 ? '' : 's'} within {discover.radiusKm ?? discover.defaultRadiusKm} km
          </Text>
        }
        ListEmptyComponent={
          discover.loading ? (
            <DiscoverSkeleton count={3} />
          ) : (
            <EmptyState
              icon="MapPin"
              title="No studios in this radius"
              body="Try expanding your search radius or clearing a filter."
              actionLabel={discover.suggestedRadiusKm ? `Expand to ${discover.suggestedRadiusKm} km` : 'Reset Filters'}
              onAction={() => {
                if (discover.suggestedRadiusKm) setRadius(discover.suggestedRadiusKm);
                else setFilters({ sort: 'nearest' });
              }}
            />
          )
        }
        ListFooterComponent={
          discover.page < discover.pages ? (
            <OutlineButton
              title={discover.loading ? 'Loading…' : 'Load More Studios'}
              onPress={() => void loadDiscover(discover.page + 1)}
              style={{ marginTop: 6 }}
            />
          ) : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingBottom: 10 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, gap: 10 },
  pageTitle: { fontFamily: SERIF_FONT, fontSize: 27, fontWeight: '700', letterSpacing: -0.4 },
  filterToggleBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 40, paddingHorizontal: 13, borderRadius: 999, borderWidth: 1 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, height: 48 },
  searchInput: { flex: 1, fontSize: 14 },
  clearBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  list: { paddingVertical: 14 },
  countTxt: { fontSize: 11.5, fontWeight: '700', letterSpacing: 0.3, marginBottom: 12 },
  coverBox: { height: 162, position: 'relative', justifyContent: 'flex-start', padding: 12 },
  coverOverlayTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  distancePill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(15,15,20,0.74)' },
  distancePillTxt: { color: '#FFFFFF', fontSize: 11, fontWeight: '700', includeFontPadding: false },
  starOverlayPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(15,15,20,0.74)' },
  starOverlayTxt: { color: '#FFFFFF', fontSize: 11, fontWeight: '700', includeFontPadding: false },
  cardBody: { paddingHorizontal: 15, paddingBottom: 15 },
  avatarOverlapRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: -26, marginBottom: 10, gap: 10 },
  avatarRing: { borderRadius: 30, borderWidth: 3, padding: 1 },
  badges: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 5 },
  modeBadge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth },
  modeBadgeTxt: { fontSize: 10.5, fontWeight: '700', includeFontPadding: false },
  name: { fontFamily: SERIF_FONT, fontSize: 19, fontWeight: '700', letterSpacing: -0.2 },
  meta: { fontSize: 12 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, borderTopWidth: StyleSheet.hairlineWidth, marginTop: 12, paddingTop: 11 },
});
