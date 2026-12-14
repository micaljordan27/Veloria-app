import * as React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Award, Heart, MapPin, MessageSquare, Package, Ticket, Users } from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { Avatar, Card, Chip, GradCard, Money, OutlineButton, PrimaryButton, ResponsiveContainer, ScreenHeader, SkeletonCard, SkeletonList, StarRow, StickyFooter } from '../../components/ui';
import { BUSINESS_TYPE_META, queueEnabled } from '../../config/constants';
import { useCustomerStore, useUiStore } from '../../store';
import { useResponsiveLayout } from '../../hooks';
import { resolveMediaUrl } from '../../services/apiClient';
import { DAY_NAMES, fmtTime } from '../../services/format';
import type { CustomerStackParamList } from '../../types/navigation';

type Nav = NativeStackNavigationProp<CustomerStackParamList>;
type Rt = RouteProp<CustomerStackParamList, 'ArtistDetail'>;

export function ArtistDetailScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Rt>();

  const detail = useCustomerStore((s) => s.artistDetail);
  const loading = useCustomerStore((s) => s.artistLoading);
  const loadArtist = useCustomerStore((s) => s.loadArtist);
  const favorites = useCustomerStore((s) => s.favorites);
  const toggleFavorite = useCustomerStore((s) => s.toggleFavorite);
  const resetDraft = useCustomerStore((s) => s.resetDraft);
  const setDraft = useCustomerStore((s) => s.setDraft);
  const artistPlans = useCustomerStore((s) => s.artistPlans);
  const loadArtistPlans = useCustomerStore((s) => s.loadArtistPlans);
  const artistPackages = useCustomerStore((s) => s.artistPackages);
  const loadArtistPackages = useCustomerStore((s) => s.loadArtistPackages);
  const subscribePlan = useCustomerStore((s) => s.subscribePlan);

  React.useEffect(() => {
    void loadArtist(params.id);
    void loadArtistPlans(params.id).catch(() => undefined);
    void loadArtistPackages(params.id).catch(() => undefined);
  }, [params.id, loadArtist, loadArtistPlans, loadArtistPackages]);

  const isFav = favorites.includes(params.id);

  if (loading || !detail || detail.id !== params.id) {
    return (
      <View style={{ flex: 1, backgroundColor: tokens.bg }}>
        <ScreenHeader title="Studio Details" onBack={() => navigation.goBack()} />
        <View style={{ paddingHorizontal: layout.horizontalPadding, paddingTop: 16 }}>
          <ResponsiveContainer>
            <SkeletonCard style={{ marginBottom: 12 }} />
            <SkeletonList count={3} />
          </ResponsiveContainer>
        </View>
      </View>
    );
  }

  const cover = resolveMediaUrl(detail.coverUrl);
  const bizMeta = detail.businessType ? BUSINESS_TYPE_META[detail.businessType] : null;
  const hasQueue = queueEnabled(detail.bookingMode ?? 'APPOINTMENT');

  const startBooking = (serviceId?: string) => {
    resetDraft(detail.id);
    if (serviceId) setDraft({ serviceIds: [serviceId] });
    navigation.navigate('BookingWizard', { artistId: detail.id, serviceId });
  };

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader
        title={detail.businessName}
        subtitle={`${detail.area}, ${detail.city}`}
        onBack={() => navigation.goBack()}
        right={
          <Pressable onPress={() => void toggleFavorite(detail.id)} style={{ padding: 6 }}>
            <Heart size={20} color={isFav ? tokens.accent : tokens.fg} fill={isFav ? tokens.accent : 'none'} />
          </Pressable>
        }
      />
      <ScrollView
        contentContainerStyle={{ paddingBottom: layout.stickySpacerHeight }}
        showsVerticalScrollIndicator={false}
      >
        {cover ? <Image source={{ uri: cover }} style={[styles.cover, layout.isTablet && { height: 240 }]} /> : null}

        <ResponsiveContainer style={[styles.body, { paddingHorizontal: layout.horizontalPadding }]}>
          <View style={styles.profileRow}>
            <Avatar uri={detail.avatarUrl} name={detail.businessName} size={64} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[styles.bizName, { color: tokens.fg }]} numberOfLines={2}>
                {detail.businessName}
              </Text>
              <Text style={[styles.artistSub, { color: tokens.mutedFg }]} numberOfLines={2}>
                {detail.name} {bizMeta ? `· ${bizMeta.label}` : ''} · {detail.experienceYears}y exp
              </Text>
              <View style={styles.ratingRow}>
                <StarRow rating={detail.rating} count={detail.reviewCount} />
                {detail.distanceLabel ? (
                  <View style={styles.locInline}>
                    <MapPin size={12} color={tokens.mutedFg} />
                    <Text style={{ fontSize: 12, color: tokens.mutedFg }} numberOfLines={1}>
                      {detail.distanceLabel}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          </View>

          {detail.bio ? <Text style={[styles.bio, { color: tokens.fg }]}>{detail.bio}</Text> : null}

          <View style={[styles.quickRow, layout.isCompact && styles.quickRowCompact]}>
            {hasQueue && (
              <OutlineButton
                title={detail.queueSnapshot?.status === 'OPEN' ? `Live Queue (${detail.queueSnapshot.waitingCount})` : 'Walk-in Queue'}
                icon="Ticket"
                tone="primary"
                onPress={() => navigation.navigate('QueueJoin', { artistId: detail.id })}
                style={layout.isCompact ? { flexBasis: '100%' } : { flex: 1 }}
              />
            )}
            <OutlineButton
              title="Consult"
              icon="MessageSquare"
              onPress={() => navigation.navigate('ConsultationNew', { artistId: detail.id })}
              style={{ flex: 1 }}
            />
            <OutlineButton
              title="Group"
              icon="Users"
              onPress={() => navigation.navigate('GroupNew', { artistId: detail.id })}
              style={{ flex: 1 }}
            />
          </View>

          <Pressable
            onPress={() => navigation.navigate('LoyaltyWallet', { artistId: detail.id })}
            style={[styles.loyaltyBar, { backgroundColor: tokens.tintA, borderColor: tokens.border }]}
          >
            <Award size={16} color={tokens.primary} />
            <Text style={{ fontSize: 13, fontWeight: '700', color: tokens.primary, flex: 1 }}>
              View Loyalty Rewards & Tiers
            </Text>
            <Text style={{ fontSize: 12, fontWeight: '700', color: tokens.primary }}>Open →</Text>
          </Pressable>

          {detail.staff.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.secTitle, { color: tokens.fg }]}>Team & Specialists</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginHorizontal: -layout.horizontalPadding }}
                contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 10 }}
              >
                {detail.staff.map((st) => (
                  <Card key={st.id} style={{ width: 132, alignItems: 'center', padding: 10 }}>
                    <Avatar uri={st.avatarUrl} name={st.name} size={46} />
                    <Text style={[styles.staffName, { color: tokens.fg }]} numberOfLines={1}>
                      {st.name}
                    </Text>
                    <Text style={{ fontSize: 11, color: tokens.mutedFg }} numberOfLines={1}>
                      {st.role}
                    </Text>
                  </Card>
                ))}
              </ScrollView>
            </View>
          )}

          <View style={styles.section}>
            <Text style={[styles.secTitle, { color: tokens.fg }]}>Services ({detail.services.length})</Text>
            {detail.services.map((sv) => (
              <Card key={sv.id} style={{ marginBottom: 10 }}>
                <View style={styles.svcRow}>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={[styles.svcName, { color: tokens.fg }]} numberOfLines={2}>
                      {sv.name}
                    </Text>
                    {sv.description ? (
                      <Text style={[styles.svcDesc, { color: tokens.mutedFg }]} numberOfLines={2}>
                        {sv.description}
                      </Text>
                    ) : null}
                    <Text style={{ fontSize: 11, color: tokens.mutedFg, marginTop: 4 }}>
                      {sv.durationMin} min · {sv.homeAvailable ? 'Home & Salon' : 'Salon only'}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end', gap: 6 }}>
                    <Money amount={sv.basePrice} style={{ fontSize: 15 }} />
                    <OutlineButton title="Book" tone="primary" onPress={() => startBooking(sv.id)} style={{ paddingVertical: 6, paddingHorizontal: 14 }} />
                  </View>
                </View>
              </Card>
            ))}
          </View>

          {artistPackages.length > 0 && (
            <View style={styles.section}>
              <View style={styles.rowBetween}>
                <Text style={[styles.secTitle, { color: tokens.fg }]}>Bundles & Packages</Text>
                <Pressable onPress={() => navigation.navigate('PackagesList', { artistId: detail.id })}>
                  <Text style={{ color: tokens.primary, fontSize: 12, fontWeight: '700' }}>View all</Text>
                </Pressable>
              </View>
              {artistPackages.slice(0, 3).map((pkg) => (
                <Card
                  key={pkg.id}
                  onPress={() => navigation.navigate('PackageDetail', { id: pkg.id })}
                  style={{ marginBottom: 10 }}
                >
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
                      <Text style={[styles.svcName, { color: tokens.fg }]} numberOfLines={1}>
                        {pkg.name}
                      </Text>
                      <Text style={{ fontSize: 12, color: tokens.mutedFg }}>
                        {pkg.services.length} services · {pkg.durationMin} min
                      </Text>
                    </View>
                    <Money amount={pkg.price} />
                  </View>
                </Card>
              ))}
            </View>
          )}

          {artistPlans.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.secTitle, { color: tokens.fg }]}>VIP Memberships</Text>
              {artistPlans.map((plan) => (
                <GradCard key={plan.id} style={{ marginBottom: 10 }}>
                  <View style={styles.rowBetween}>
                    <View style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
                      <Text style={{ color: '#F2E2B8', fontSize: 11, fontWeight: '800' }}>{plan.tier}</Text>
                      <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '800' }} numberOfLines={1}>
                        {plan.name}
                      </Text>
                      <Text style={{ color: 'rgba(255,255,255,0.84)', fontSize: 12, marginTop: 3 }}>
                        {plan.discountPct}% off services {plan.waiveHomeFee ? '· Free doorstep travel' : ''}
                      </Text>
                    </View>
                    <OutlineButton
                      title="Join"
                      onPress={() => {
                        void subscribePlan(plan.id).then(() => {
                          useUiStore.getState().toast(`Joined ${plan.name}`, 'success');
                        });
                      }}
                    />
                  </View>
                </GradCard>
              ))}
            </View>
          )}

          {detail.portfolio.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.secTitle, { color: tokens.fg }]}>Portfolio</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginHorizontal: -layout.horizontalPadding }}
                contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 10 }}
              >
                {detail.portfolio.map((p) => {
                  const uri = resolveMediaUrl(p.imageUrl);
                  return uri ? (
                    <Image key={p.id} source={{ uri }} style={styles.portImg} />
                  ) : null;
                })}
              </ScrollView>
            </View>
          )}

          {detail.workingHours.length > 0 && (
            <Card style={{ marginBottom: 16 }}>
              <Text style={[styles.secTitle, { color: tokens.fg }]}>Hours & Policy</Text>
              {detail.workingHours.map((h) => (
                <View key={h.dayOfWeek} style={styles.hourRow}>
                  <Text style={{ fontSize: 13, color: tokens.fg, fontWeight: '600' }}>{DAY_NAMES[h.dayOfWeek]}</Text>
                  <Text style={{ fontSize: 13, color: tokens.mutedFg }}>
                    {h.closed ? 'Closed' : `${fmtTime(h.open)} – ${fmtTime(h.close)}`}
                  </Text>
                </View>
              ))}
              {detail.cancellationPolicy ? (
                <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 8 }}>{detail.cancellationPolicy}</Text>
              ) : null}
            </Card>
          )}

          {detail.reviews.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.secTitle, { color: tokens.fg }]}>Reviews ({detail.reviews.length})</Text>
              {detail.reviews.slice(0, 5).map((r) => (
                <Card key={r.id} style={{ marginBottom: 8 }}>
                  <View style={styles.rowBetween}>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: tokens.fg, flex: 1, minWidth: 0 }} numberOfLines={1}>
                      {r.customerName}
                    </Text>
                    <StarRow rating={r.rating} />
                  </View>
                  <Text style={{ fontSize: 13, color: tokens.mutedFg, marginTop: 4 }}>{r.comment}</Text>
                </Card>
              ))}
            </View>
          )}
        </ResponsiveContainer>
      </ScrollView>

      <StickyFooter>
        <PrimaryButton title="Book Appointment" icon="CalendarCheck" onPress={() => startBooking()} />
      </StickyFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { width: '100%', height: 180 },
  body: { paddingVertical: 16 },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  bizName: { fontSize: 20, fontWeight: '800' },
  artistSub: { fontSize: 13, marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 6 },
  locInline: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bio: { fontSize: 13, lineHeight: 19, marginTop: 12 },
  quickRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  quickRowCompact: { flexWrap: 'wrap' },
  loyaltyBar: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 14, borderWidth: 1, marginTop: 12 },
  section: { marginTop: 20 },
  secTitle: { fontSize: 16, fontWeight: '800', marginBottom: 10 },
  staffName: { fontSize: 13, fontWeight: '700', marginTop: 6 },
  svcRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  svcName: { fontSize: 15, fontWeight: '800' },
  svcDesc: { fontSize: 12, marginTop: 3 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  portImg: { width: 124, height: 124, borderRadius: 14 },
  hourRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
});
