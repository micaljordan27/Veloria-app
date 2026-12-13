import * as React from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useNavigation, useScrollToTop } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MapPin, Search, X } from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { Avatar, Card, Chip, EmptyState, FocusStatusBar, Money, OutlineButton, ResponsiveContainer, StarRow } from '../../components/ui';
import { CATEGORY_GROUPS } from '../../config/constants';
import { useCustomerStore, useUiStore } from '../../store';
import { useResponsiveLayout } from '../../hooks';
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

  const renderItem = ({ item }: { item: DiscoverArtist }) => (
    <Card onPress={() => navigation.navigate('ArtistDetail', { id: item.id })} style={{ marginBottom: 12 }}>
      <View style={styles.cardRow}>
        <Avatar uri={item.avatarUrl} name={item.businessName} size={56} />
        <View style={{ flex: 1 }}>
          <View style={styles.rowBetween}>
            <Text style={[styles.name, { color: tokens.fg }]} numberOfLines={1}>
              {item.businessName}
            </Text>
            <StarRow rating={item.rating} count={item.reviewCount} />
          </View>
          <Text style={[styles.meta, { color: tokens.mutedFg }]} numberOfLines={1}>
            {item.area} · {item.distanceLabel}
          </Text>
          <View style={styles.badges}>
            {item.studioEligible && <Chip label="Salon" />}
            {item.homeEligible && (
              <Chip label={item.travelFee != null ? `Home (+${item.travelFee})` : 'Home Visit'} />
            )}
            {item.queueLive && <Chip label={`Queue: ${item.queueLive.waiting}`} active />}
          </View>
          <View style={[styles.rowBetween, { marginTop: 8 }]}>
            <Text style={{ fontSize: 12, color: tokens.primary, fontWeight: '700', flex: 1, minWidth: 0 }} numberOfLines={1}>
              {item.popularService}
            </Text>
            <Money amount={item.startingPrice} style={{ fontSize: 14 }} />
          </View>
        </View>
      </View>
    </Card>
  );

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
          <Pressable onPress={openLocSheet} style={styles.locPill}>
            <MapPin size={15} color={tokens.primary} />
            <Text style={[styles.locTxt, { color: tokens.fg }]} numberOfLines={1}>
              {discoverLoc?.label ?? 'Select search area'}
            </Text>
          </Pressable>

          <View style={[styles.searchBox, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
            <Search size={16} color={tokens.mutedFg} />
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
            {discover.total} studio{discover.total === 1 ? '' : 's'} found
          </Text>
        }
        ListEmptyComponent={
          discover.loading ? (
            <ActivityIndicator size="large" color={tokens.primary} style={{ marginTop: 40 }} />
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
  header: { paddingBottom: 12, borderBottomWidth: 1 },
  locPill: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 10 },
  locTxt: { fontSize: 14, fontWeight: '800', flex: 1 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderRadius: 12, paddingHorizontal: 12, height: 42 },
  searchInput: { flex: 1, fontSize: 13 },
  list: { paddingVertical: 16 },
  countTxt: { fontSize: 12, fontWeight: '600', marginBottom: 10 },
  cardRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 },
  name: { fontSize: 15, fontWeight: '800', flex: 1 },
  meta: { fontSize: 12, marginTop: 2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
});
