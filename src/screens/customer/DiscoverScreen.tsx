import * as React from 'react';
import { FlatList, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation, useScrollToTop } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronDown, MapPin, Search, Star, X } from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { Avatar, Card, Chip, EmptyState, FocusStatusBar, Money, OutlineButton, PressableScale, ResponsiveContainer, SkeletonList } from '../../components/ui';
import { CATEGORY_GROUPS } from '../../config/constants';
import { useCustomerStore, useUiStore } from '../../store';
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

export function DiscoverScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const listRef = React.useRef<FlatList<DiscoverArtist>>(null);
  useScrollToTop(listRef);

  const discoverLoc = useCustomerStore((s) => s.discoverLoc);
  const openLocSheet = useUiStore((s) => s.openLocSheet);
  const filters = useCustomerStore((s) => s.artistFilters);
  const setFilters = useCustomerStore((s) => s.setArtistFilters);
  const discover = useCustomerStore((s) => s.discover);
  const setRadius = useCustomerStore((s) => s.setDiscoverRadius);
  const loadDiscover = useCustomerStore((s) => s.loadDiscover);

  const [query, setQuery] = React.useState(filters.search ?? '');

  React.useEffect(() => {
    void loadDiscover(1);
  }, [filters, discoverLoc, discover.radiusKm, loadDiscover]);

  const submitSearch = () => {
    setFilters({ ...filters, search: query.trim() || undefined });
  };

  const renderItem = ({ item }: { item: DiscoverArtist }) => {
    const cover = resolveMediaUrl(item.coverUrl);
    return (
      <Card
        tone="elevated"
        onPress={() => navigation.navigate('ArtistDetail', { id: item.id })}
        style={{ marginBottom: 14, padding: 0, overflow: 'hidden', borderRadius: 22 }}
      >
        <View style={styles.coverBox}>
          {cover ? (
            <Image source={{ uri: cover }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          ) : (
            <LinearGradient colors={[tokens.deep2, tokens.plum]} style={StyleSheet.absoluteFill} />
          )}
          <LinearGradient
            colors={['rgba(16,11,17,0.12)', 'rgba(16,11,17,0.55)']}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.coverOverlayTop}>
            <View style={styles.distancePill}>
              <MapPin size={11} color="#F2E2B8" />
              <Text style={styles.distancePillTxt}>{item.distanceLabel}</Text>
            </View>
            <View style={styles.starOverlayPill}>
              <Star size={11} color="#F2E2B8" fill="#F2E2B8" />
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
                  <Text style={[styles.modeBadgeTxt, { color: tokens.primary }]}>
                    {item.travelFee != null ? `Home +${item.travelFee}` : 'Home Visit'}
                  </Text>
                </View>
              )}
              {item.queueLive && (
                <View style={[styles.modeBadge, { backgroundColor: tokens.tintB, borderColor: tokens.border }]}>
                  <Text style={[styles.modeBadgeTxt, { color: tokens.accent }]}>Queue: {item.queueLive.waiting}</Text>
                </View>
              )}
            </View>
          </View>

          <Text style={[styles.name, { color: tokens.fg }]} numberOfLines={1}>
            {item.businessName}
          </Text>
          <Text style={[styles.meta, { color: tokens.mutedFg }]} numberOfLines={1}>
            {item.area}
          </Text>

          <View style={[styles.cardFooter, { borderTopColor: tokens.border }]}>
            <Text style={{ fontSize: 12, color: tokens.primary, fontWeight: '700', flex: 1, minWidth: 0 }} numberOfLines={1}>
              {item.popularService}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
              <Text style={{ fontSize: 11, color: tokens.mutedFg }}>From</Text>
              <Money amount={item.startingPrice} style={{ fontSize: 15 }} />
            </View>
          </View>
        </View>
      </Card>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <FocusStatusBar style="auto" />
      <View
        style={[
          styles.header,
          {
            borderBottomColor: tokens.border,
            paddingTop: layout.headerTopPadding,
            paddingHorizontal: layout.horizontalPadding,
          },
        ]}
      >
        <ResponsiveContainer>
          <View style={styles.topRow}>
            <PressableScale onPress={openLocSheet} scaleTo={0.98} style={[styles.locPill, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
              <MapPin size={14} color={tokens.primary} />
              <Text style={[styles.locTxt, { color: tokens.fg }]} numberOfLines={1}>
                {discoverLoc?.label ?? 'Select search area'}
              </Text>
              <ChevronDown size={14} color={tokens.mutedFg} />
            </PressableScale>
            <View style={[styles.countPill, { backgroundColor: tokens.tintA }]}>
              <Text style={[styles.countPillTxt, { color: tokens.primary }]}>{discover.total}</Text>
            </View>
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
                onPress={() => {
                  setQuery('');
                  setFilters({ ...filters, search: undefined });
                }}
              >
                <X size={15} color={tokens.mutedFg} />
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
        </ResponsiveContainer>
      </View>

      <FlatList
        ref={listRef}
        data={discover.results}
        keyExtractor={(x) => x.id}
        renderItem={renderItem}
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
            <SkeletonList count={3} />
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
  header: { paddingBottom: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  locPill: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth },
  locTxt: { fontSize: 13, fontWeight: '800', flex: 1 },
  countPill: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 999 },
  countPillTxt: { fontSize: 12, fontWeight: '800' },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: StyleSheet.hairlineWidth, borderRadius: 999, paddingHorizontal: 14, height: 44 },
  searchInput: { flex: 1, fontSize: 13 },
  list: { paddingVertical: 16 },
  countTxt: { fontSize: 11, fontWeight: '700', letterSpacing: 0.3, marginBottom: 12 },
  coverBox: { height: 138, position: 'relative', justifyContent: 'flex-start', padding: 12 },
  coverOverlayTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  distancePill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(16,11,17,0.68)' },
  distancePillTxt: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  starOverlayPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(16,11,17,0.68)' },
  starOverlayTxt: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  cardBody: { paddingHorizontal: 14, paddingBottom: 14 },
  avatarOverlapRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: -26, marginBottom: 8, gap: 10 },
  avatarRing: { borderRadius: 30, borderWidth: 3, padding: 1 },
  badges: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 5 },
  modeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth },
  modeBadgeTxt: { fontSize: 10, fontWeight: '700' },
  name: { fontSize: 17, fontWeight: '800', letterSpacing: -0.2 },
  meta: { fontSize: 12, marginTop: 2 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, borderTopWidth: StyleSheet.hairlineWidth, marginTop: 12, paddingTop: 10 },
});
