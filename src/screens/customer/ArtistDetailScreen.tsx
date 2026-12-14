import * as React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowLeft, Award, ChevronRight, Clock, Heart, MapPin, MessageSquare, Sparkles, Star, Ticket, Users } from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { Avatar, Card, FocusStatusBar, GradCard, Money, OutlineButton, PressableScale, PrimaryButton, ResponsiveContainer, ScreenHeader, SegmentedControl, SkeletonCard, SkeletonList, StarRow, StickyFooter } from '../../components/ui';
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

  const [sectionTab, setSectionTab] = React.useState<'services' | 'team' | 'info'>('services');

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
      <FocusStatusBar style="light" />
      <ScrollView
        contentContainerStyle={{ paddingBottom: layout.stickySpacerHeight + 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.heroBox, { height: layout.isTablet ? 290 : 240 }]}>
          {cover ? (
            <Image source={{ uri: cover }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          ) : (
            <LinearGradient colors={[tokens.deep2, tokens.deep, tokens.plum]} style={StyleSheet.absoluteFill} />
          )}
          <LinearGradient
            colors={['rgba(16,11,17,0.58)', 'rgba(16,11,17,0.12)', 'rgba(16,11,17,0.62)']}
            locations={[0, 0.45, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View
            style={[
              styles.floatingBar,
              {
                paddingTop: Math.max(layout.insets.top + 8, 22),
                paddingHorizontal: layout.horizontalPadding,
              },
            ]}
          >
            <PressableScale onPress={() => navigation.goBack()} style={styles.glassBtn}>
              <ArrowLeft size={19} color="#FFFFFF" />
            </PressableScale>
            <PressableScale onPress={() => void toggleFavorite(detail.id)} style={styles.glassBtn}>
              <Heart size={19} color={isFav ? '#F06A9E' : '#FFFFFF'} fill={isFav ? '#F06A9E' : 'none'} />
            </PressableScale>
          </View>
        </View>

        <View style={[styles.sheet, { backgroundColor: tokens.bg }]}>
          <ResponsiveContainer style={[styles.body, { paddingHorizontal: layout.horizontalPadding }]}>
            <View style={styles.avatarRow}>
              <View style={[styles.avatarRing, { borderColor: tokens.bg, backgroundColor: tokens.card }]}>
                <Avatar uri={detail.avatarUrl} name={detail.businessName} size={74} />
              </View>
              <View style={styles.topPills}>
                {bizMeta ? (
                  <View style={[styles.metaPill, { backgroundColor: tokens.tintA, borderColor: tokens.border }]}>
                    <Sparkles size={11} color={tokens.primary} />
                    <Text style={[styles.metaPillTxt, { color: tokens.primary }]}>{bizMeta.label}</Text>
                  </View>
                ) : null}
                {detail.distanceLabel ? (
                  <View style={[styles.metaPill, { backgroundColor: tokens.muted, borderColor: tokens.border }]}>
                    <MapPin size={11} color={tokens.mutedFg} />
                    <Text style={[styles.metaPillTxt, { color: tokens.mutedFg }]}>{detail.distanceLabel}</Text>
                  </View>
                ) : null}
              </View>
            </View>

            <Text style={[styles.bizName, { color: tokens.fg }]}>{detail.businessName}</Text>
            <Text style={[styles.artistSub, { color: tokens.mutedFg }]}>
              By {detail.name} · {detail.area}, {detail.city}
            </Text>

            {detail.bio ? <Text style={[styles.bio, { color: tokens.fg }]}>{detail.bio}</Text> : null}

            <View style={[styles.bentoStrip, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
              <View style={styles.bentoCell}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Star size={14} color="#D4A64A" fill="#D4A64A" />
                  <Text style={[styles.bentoVal, { color: tokens.fg }]}>{detail.rating.toFixed(1)}</Text>
                </View>
                <Text style={[styles.bentoLbl, { color: tokens.mutedFg }]}>{detail.reviewCount} Reviews</Text>
              </View>
              <View style={[styles.bentoDiv, { backgroundColor: tokens.border }]} />
              <View style={styles.bentoCell}>
                <Text style={[styles.bentoVal, { color: tokens.fg }]}>{detail.experienceYears} yrs</Text>
                <Text style={[styles.bentoLbl, { color: tokens.mutedFg }]}>Experience</Text>
              </View>
              <View style={[styles.bentoDiv, { backgroundColor: tokens.border }]} />
              <View style={styles.bentoCell}>
                <Text style={[styles.bentoVal, { color: tokens.primary }]}>{detail.services.length}</Text>
                <Text style={[styles.bentoLbl, { color: tokens.mutedFg }]}>Services</Text>
              </View>
            </View>

            <View style={styles.actionsDock}>
              {hasQueue && (
                <PressableScale
                  onPress={() => navigation.navigate('QueueJoin', { artistId: detail.id })}
                  style={[styles.dockChip, { backgroundColor: tokens.tintA, borderColor: tokens.border }]}
                >
                  <Ticket size={16} color={tokens.primary} />
                  <Text style={[styles.dockChipTxt, { color: tokens.primary }]} numberOfLines={1}>
                    {detail.queueSnapshot?.status === 'OPEN' ? `Queue (${detail.queueSnapshot.waitingCount})` : 'Walk-In'}
                  </Text>
                </PressableScale>
              )}
              <PressableScale
                onPress={() => navigation.navigate('ConsultationNew', { artistId: detail.id })}
                style={[styles.dockChip, { backgroundColor: tokens.card, borderColor: tokens.border }]}
              >
                <MessageSquare size={16} color={tokens.fg} />
                <Text style={[styles.dockChipTxt, { color: tokens.fg }]} numberOfLines={1}>
                  Consult
                </Text>
              </PressableScale>
              <PressableScale
                onPress={() => navigation.navigate('GroupNew', { artistId: detail.id })}
                style={[styles.dockChip, { backgroundColor: tokens.card, borderColor: tokens.border }]}
              >
                <Users size={16} color={tokens.fg} />
                <Text style={[styles.dockChipTxt, { color: tokens.fg }]} numberOfLines={1}>
                  Group
                </Text>
              </PressableScale>
            </View>

            <PressableScale
              onPress={() => navigation.navigate('LoyaltyWallet', { artistId: detail.id })}
              style={[styles.loyaltyBar, { backgroundColor: tokens.tintC, borderColor: tokens.border }]}
            >
              <View style={[styles.loyaltyIcon, { backgroundColor: tokens.card }]}>
                <Award size={16} color={tokens.goldInk} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: '800', color: tokens.goldInk }}>Studio Loyalty & Tiers</Text>
                <Text style={{ fontSize: 11, color: tokens.mutedFg }}>Collect points and unlock member perks</Text>
              </View>
              <ChevronRight size={16} color={tokens.goldInk} />
            </PressableScale>

            <SegmentedControl
              options={[
                { key: 'services', label: `Services (${detail.services.length})` },
                { key: 'team', label: 'Team & Work' },
                { key: 'info', label: `Reviews (${detail.reviews.length})` },
              ]}
              value={sectionTab}
              onChange={setSectionTab}
              style={{ marginTop: 18, marginBottom: 16 }}
            />

            {sectionTab === 'services' && (
              <View>
                {detail.services.map((sv) => (
                  <Card key={sv.id} tone="elevated" style={{ marginBottom: 10 }}>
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
                        <View style={styles.svcMetaRow}>
                          <Clock size={11} color={tokens.mutedFg} />
                          <Text style={{ fontSize: 11, color: tokens.mutedFg, fontWeight: '600' }}>
                            {sv.durationMin} min · {sv.homeAvailable ? 'Home & Salon' : 'Salon only'}
                          </Text>
                        </View>
                      </View>
                      <View style={{ alignItems: 'flex-end', gap: 8 }}>
                        <Money amount={sv.basePrice} style={{ fontSize: 16 }} />
                        <OutlineButton
                          title="Book"
                          tone="primary"
                          onPress={() => startBooking(sv.id)}
                          style={{ paddingVertical: 6, paddingHorizontal: 14, borderRadius: 10 }}
                        />
                      </View>
                    </View>
                  </Card>
                ))}

                {artistPackages.length > 0 && (
                  <View style={styles.section}>
                    <View style={styles.rowBetween}>
                      <Text style={[styles.secTitle, { color: tokens.fg }]}>Curated Bundles</Text>
                      <Pressable onPress={() => navigation.navigate('PackagesList', { artistId: detail.id })}>
                        <Text style={{ color: tokens.primary, fontSize: 12, fontWeight: '700' }}>View all</Text>
                      </Pressable>
                    </View>
                    {artistPackages.slice(0, 3).map((pkg) => (
                      <Card
                        key={pkg.id}
                        tone="subtle"
                        onPress={() => navigation.navigate('PackageDetail', { id: pkg.id })}
                        style={{ marginBottom: 10 }}
                      >
                        <View style={styles.rowBetween}>
                          <View style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
                            <Text style={[styles.svcName, { color: tokens.fg }]} numberOfLines={1}>
                              {pkg.name}
                            </Text>
                            <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }}>
                              {pkg.services.length} services · {pkg.durationMin} min
                            </Text>
                          </View>
                          <Money amount={pkg.price} style={{ fontSize: 15 }} />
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
                            <Text style={{ color: '#F2E2B8', fontSize: 10, fontWeight: '800', letterSpacing: 1 }}>{plan.tier}</Text>
                            <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '800', marginTop: 2 }} numberOfLines={1}>
                              {plan.name}
                            </Text>
                            <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 3 }}>
                              {plan.discountPct}% off services {plan.waiveHomeFee ? '· Free travel' : ''}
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
              </View>
            )}

            {sectionTab === 'team' && (
              <View>
                {detail.staff.length > 0 && (
                  <View style={{ marginBottom: 20 }}>
                    <Text style={[styles.secTitle, { color: tokens.fg }]}>Specialists ({detail.staff.length})</Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={{ marginHorizontal: -layout.horizontalPadding }}
                      contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 10 }}
                    >
                      {detail.staff.map((st) => (
                        <Card key={st.id} tone="elevated" style={{ width: 138, alignItems: 'center', padding: 12 }}>
                          <Avatar uri={st.avatarUrl} name={st.name} size={52} />
                          <Text style={[styles.staffName, { color: tokens.fg }]} numberOfLines={1}>
                            {st.name}
                          </Text>
                          <Text style={{ fontSize: 11, color: tokens.mutedFg, marginTop: 2 }} numberOfLines={1}>
                            {st.role}
                          </Text>
                        </Card>
                      ))}
                    </ScrollView>
                  </View>
                )}

                {detail.portfolio.length > 0 ? (
                  <View>
                    <Text style={[styles.secTitle, { color: tokens.fg }]}>Lookbook ({detail.portfolio.length})</Text>
                    <View style={styles.lookGrid}>
                      {detail.portfolio.map((p) => {
                        const uri = resolveMediaUrl(p.imageUrl);
                        return uri ? (
                          <Image key={p.id} source={{ uri }} style={styles.lookTile} resizeMode="cover" />
                        ) : null;
                      })}
                    </View>
                  </View>
                ) : (
                  <Card tone="subtle">
                    <Text style={{ color: tokens.mutedFg, fontSize: 13 }}>Portfolio lookbook items coming soon.</Text>
                  </Card>
                )}
              </View>
            )}

            {sectionTab === 'info' && (
              <View>
                {detail.workingHours.length > 0 && (
                  <Card tone="elevated" style={{ marginBottom: 16 }}>
                    <Text style={[styles.secTitle, { color: tokens.fg }]}>Studio Hours & Policy</Text>
                    {detail.workingHours.map((h) => (
                      <View key={h.dayOfWeek} style={[styles.hourRow, { borderBottomColor: tokens.border }]}>
                        <Text style={{ fontSize: 13, color: tokens.fg, fontWeight: '600' }}>{DAY_NAMES[h.dayOfWeek]}</Text>
                        <Text style={{ fontSize: 13, color: h.closed ? tokens.mutedFg : tokens.fg, fontWeight: h.closed ? '500' : '700' }}>
                          {h.closed ? 'Closed' : `${fmtTime(h.open)} – ${fmtTime(h.close)}`}
                        </Text>
                      </View>
                    ))}
                    {detail.cancellationPolicy ? (
                      <View style={[styles.policyNote, { backgroundColor: tokens.muted }]}>
                        <Text style={{ fontSize: 12, color: tokens.mutedFg, lineHeight: 18 }}>{detail.cancellationPolicy}</Text>
                      </View>
                    ) : null}
                  </Card>
                )}

                {detail.reviews.length > 0 && (
                  <View>
                    <Text style={[styles.secTitle, { color: tokens.fg }]}>Client Reviews ({detail.reviews.length})</Text>
                    {detail.reviews.slice(0, 8).map((r) => (
                      <Card key={r.id} tone="subtle" style={{ marginBottom: 8 }}>
                        <View style={styles.rowBetween}>
                          <Text style={{ fontSize: 13, fontWeight: '700', color: tokens.fg, flex: 1, minWidth: 0 }} numberOfLines={1}>
                            {r.customerName}
                          </Text>
                          <StarRow rating={r.rating} />
                        </View>
                        <Text style={{ fontSize: 13, color: tokens.mutedFg, marginTop: 5, lineHeight: 18 }}>{r.comment}</Text>
                      </Card>
                    ))}
                  </View>
                )}
              </View>
            )}
          </ResponsiveContainer>
        </View>
      </ScrollView>

      <StickyFooter>
        <PrimaryButton title="Book Appointment" icon="CalendarCheck" onPress={() => startBooking()} />
      </StickyFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  heroBox: { width: '100%', position: 'relative' },
  floatingBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  glassBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(16,11,17,0.52)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: {
    marginTop: -26,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingBottom: 20,
  },
  body: { paddingTop: 0 },
  avatarRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: -36, marginBottom: 12, gap: 10 },
  avatarRing: { borderRadius: 42, borderWidth: 4, padding: 1 },
  topPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'flex-end', flex: 1 },
  metaPill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: StyleSheet.hairlineWidth },
  metaPillTxt: { fontSize: 11, fontWeight: '700' },
  bizName: { fontSize: 23, fontWeight: '800', letterSpacing: -0.4 },
  artistSub: { fontSize: 13, marginTop: 3 },
  bio: { fontSize: 13, lineHeight: 20, marginTop: 10 },
  bentoStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: 16,
    paddingVertical: 12,
  },
  bentoCell: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  bentoDiv: { width: StyleSheet.hairlineWidth, height: 28 },
  bentoVal: { fontSize: 16, fontWeight: '800' },
  bentoLbl: { fontSize: 11, fontWeight: '600' },
  actionsDock: { flexDirection: 'row', gap: 8, marginTop: 14 },
  dockChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 13,
    borderWidth: StyleSheet.hairlineWidth,
  },
  dockChipTxt: { fontSize: 12, fontWeight: '700' },
  loyaltyBar: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, marginTop: 12 },
  loyaltyIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  section: { marginTop: 22 },
  secTitle: { fontSize: 16, fontWeight: '800', marginBottom: 10, letterSpacing: -0.2 },
  staffName: { fontSize: 13, fontWeight: '800', marginTop: 8 },
  svcRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  svcName: { fontSize: 15, fontWeight: '800' },
  svcDesc: { fontSize: 12, marginTop: 3, lineHeight: 17 },
  svcMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  lookGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  lookTile: { width: '48.5%', aspectRatio: 1, borderRadius: 16 },
  hourRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth },
  policyNote: { marginTop: 10, padding: 10, borderRadius: 10 },
});
