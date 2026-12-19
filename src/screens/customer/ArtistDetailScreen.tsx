import * as React from 'react';
import { Image, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  ChevronRight,
  Clock,
  Crown,
  Heart,
  MapPin,
  MessageSquare,
  Package,
  Scissors,
  Share2,
  Sparkles,
  Star,
  Ticket,
  Users,
} from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { SERIF_FONT, TYPE } from '../../config/theme';
import {
  Avatar,
  Card,
  FocusStatusBar,
  GradCard,
  Money,
  PressableScale,
  PrimaryButton,
  ResponsiveContainer,
  ScreenHeader,
  SegmentedControl,
  SkeletonCard,
  SkeletonList,
  StarRow,
  StickyFooter,
} from '../../components/ui';
import { BUSINESS_TYPE_META, queueEnabled } from '../../config/constants';
import { useCustomerStore, useUiStore } from '../../store';
import { useResponsiveLayout } from '../../hooks';
import { resolveMediaUrl } from '../../services/apiClient';
import { DAY_NAMES, fmtTime } from '../../services/format';
import type { CustomerStackParamList } from '../../types/navigation';

type Nav = NativeStackNavigationProp<CustomerStackParamList>;
type Rt = RouteProp<CustomerStackParamList, 'ArtistDetail'>;

export function ArtistDetailScreen() {
  const { tokens, isDark } = useTheme();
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
  const [svcFilter, setSvcFilter] = React.useState<'ALL' | 'SALON' | 'HOME'>('ALL');

  React.useEffect(() => {
    void loadArtist(params.id);
    void loadArtistPlans(params.id).catch(() => undefined);
    void loadArtistPackages(params.id).catch(() => undefined);
  }, [params.id, loadArtist, loadArtistPlans, loadArtistPackages]);

  const isFav = favorites.includes(params.id);

  const filteredServices = React.useMemo(() => {
    const services = detail?.services ?? [];
    if (svcFilter === 'HOME') return services.filter((sv) => sv.homeAvailable);
    if (svcFilter === 'SALON') return services.filter((sv) => !sv.homeAvailable || detail?.salonService);
    return services;
  }, [detail?.salonService, detail?.services, svcFilter]);

  if (loading || !detail || detail.id !== params.id) {
    return (
      <View style={{ flex: 1, backgroundColor: tokens.bg }}>
        <ScreenHeader title="Studio Profile" onBack={() => navigation.goBack()} />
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
  const hasHomeServices = detail.services.some((sv) => sv.homeAvailable);
  const minPrice =
    detail.services.length > 0
      ? Math.min(...detail.services.map((s) => s.basePrice))
      : null;

  const startBooking = (serviceId?: string) => {
    resetDraft(detail.id);
    if (serviceId) setDraft({ serviceIds: [serviceId] });
    navigation.navigate('BookingWizard', { artistId: detail.id, serviceId });
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out ${detail.businessName} on VELORIA — ${detail.area}, ${detail.city}`,
      });
    } catch {
      /* dismissed */
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <FocusStatusBar style="light" />
      <ScrollView
        contentContainerStyle={{ paddingBottom: layout.stickySpacerHeight + 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Stitch Editorial Hero Cover */}
        <View style={[styles.heroBox, { height: layout.isTablet ? 310 : 256 }]}>
          {cover ? (
            <Image source={{ uri: cover }} style={StyleSheet.absoluteFill} resizeMode="cover" />
          ) : (
            <LinearGradient colors={[tokens.cta1, tokens.cta2, tokens.cta3]} style={StyleSheet.absoluteFill} />
          )}
          <LinearGradient
            colors={['rgba(15,15,20,0.52)', 'rgba(15,15,20,0.08)', 'rgba(15,15,20,0.62)']}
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
            <PressableScale
              accessibilityLabel="Go back"
              onPress={() => navigation.goBack()}
              style={styles.glassBtn}
            >
              <ArrowLeft size={19} color="#FFFFFF" />
            </PressableScale>
            <View style={styles.floatingRightGroup}>
              <PressableScale
                accessibilityLabel="Share studio profile"
                onPress={() => void handleShare()}
                style={styles.glassBtn}
              >
                <Share2 size={17} color="#FFFFFF" />
              </PressableScale>
              <PressableScale
                accessibilityLabel={isFav ? 'Remove from favorites' : 'Save studio to favorites'}
                onPress={() => void toggleFavorite(detail.id)}
                style={styles.glassBtn}
              >
                <Heart
                  size={18}
                  color={isFav ? '#EC1E79' : '#FFFFFF'}
                  fill={isFav ? '#EC1E79' : 'none'}
                />
              </PressableScale>
            </View>
          </View>
        </View>

        <View style={[styles.sheet, { backgroundColor: tokens.bg }]}>
          <ResponsiveContainer style={[styles.body, { paddingHorizontal: layout.horizontalPadding }]}>
            <View style={styles.avatarRow}>
              <View style={[styles.avatarRing, { borderColor: tokens.bg, backgroundColor: tokens.card }]}>
                <Avatar uri={detail.avatarUrl} name={detail.businessName} size={76} />
              </View>
              <View style={styles.topPills}>
                <View
                  style={[
                    styles.verifiedProPill,
                    { backgroundColor: isDark ? 'rgba(230,180,84,0.18)' : '#FFF7E6' },
                  ]}
                >
                  <BadgeCheck size={12} color="#E6B454" />
                  <Text style={[styles.verifiedProTxt, { color: isDark ? '#E6B454' : '#946810' }]}>
                    Verified Pro
                  </Text>
                </View>
                {bizMeta ? (
                  <View style={[styles.metaPill, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' }]}>
                    <Sparkles size={11} color={tokens.primary} />
                    <Text style={[styles.metaPillTxt, { color: tokens.primary }]}>{bizMeta.label}</Text>
                  </View>
                ) : null}
              </View>
            </View>

            <Text style={[styles.bizName, { color: tokens.fg }]}>{detail.businessName}</Text>
            <View style={styles.subLocRow}>
              <MapPin size={13} color={tokens.accent} />
              <Text style={[styles.artistSub, { color: tokens.mutedFg }]} numberOfLines={1}>
                By {detail.name} · {detail.area}, {detail.city}
                {detail.distanceLabel ? ` (${detail.distanceLabel})` : ''}
              </Text>
            </View>

            {detail.bio ? <Text style={[styles.bio, { color: tokens.fg }]}>{detail.bio}</Text> : null}

            {/* Stitch Bento Stats Card */}
            <View
              style={[
                styles.bentoStrip,
                {
                  backgroundColor: tokens.card,
                  borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
                },
              ]}
            >
              <View style={styles.bentoCell}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Star size={14} color="#E6B454" fill="#E6B454" />
                  <Text style={[styles.bentoVal, TYPE.tabular, { color: tokens.fg }]}>
                    {detail.rating.toFixed(1)}
                  </Text>
                </View>
                <Text style={[styles.bentoLbl, { color: tokens.mutedFg }]}>
                  {detail.reviewCount} reviews
                </Text>
              </View>
              <View style={[styles.bentoDiv, { backgroundColor: tokens.border }]} />
              <View style={styles.bentoCell}>
                <Text style={[styles.bentoVal, TYPE.tabular, { color: tokens.fg }]}>
                  {detail.experienceYears} yrs
                </Text>
                <Text style={[styles.bentoLbl, { color: tokens.mutedFg }]}>Experience</Text>
              </View>
              <View style={[styles.bentoDiv, { backgroundColor: tokens.border }]} />
              <View style={styles.bentoCell}>
                <Text style={[styles.bentoVal, TYPE.tabular, { color: tokens.primary }]}>
                  {detail.queueSnapshot?.status === 'OPEN'
                    ? `${detail.queueSnapshot.waitingCount} waiting`
                    : detail.services.length}
                </Text>
                <Text style={[styles.bentoLbl, { color: tokens.mutedFg }]}>
                  {detail.queueSnapshot?.status === 'OPEN' ? 'Live Queue' : 'Services'}
                </Text>
              </View>
            </View>

            {/* Stitch Action Pills Row */}
            <View style={styles.actionsDock}>
              {hasQueue ? (
                <PressableScale
                  onPress={() => navigation.navigate('QueueJoin', { artistId: detail.id })}
                  style={[
                    styles.actionPillBtn,
                    {
                      backgroundColor: isDark ? tokens.tintA : '#EEE5FF',
                    },
                  ]}
                >
                  <Ticket size={15} color={tokens.primary} />
                  <Text style={[styles.actionPillTxt, { color: tokens.primary }]} numberOfLines={1}>
                    {detail.queueSnapshot?.status === 'OPEN'
                      ? `Queue (${detail.queueSnapshot.waitingCount})`
                      : 'Join Queue'}
                  </Text>
                </PressableScale>
              ) : null}
              <PressableScale
                onPress={() => navigation.navigate('ConsultationNew', { artistId: detail.id })}
                style={[
                  styles.actionPillBtn,
                  {
                    backgroundColor: tokens.card,
                    borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.06)',
                    borderWidth: 1,
                  },
                ]}
              >
                <MessageSquare size={15} color={tokens.primary} />
                <Text style={[styles.actionPillTxt, { color: tokens.fg }]} numberOfLines={1}>
                  Consult
                </Text>
              </PressableScale>
              <PressableScale
                onPress={() => navigation.navigate('GroupNew', { artistId: detail.id })}
                style={[
                  styles.actionPillBtn,
                  {
                    backgroundColor: tokens.card,
                    borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.06)',
                    borderWidth: 1,
                  },
                ]}
              >
                <Users size={15} color={tokens.primary} />
                <Text style={[styles.actionPillTxt, { color: tokens.fg }]} numberOfLines={1}>
                  Group
                </Text>
              </PressableScale>
              <PressableScale
                onPress={() => navigation.navigate('LoyaltyWallet', { artistId: detail.id })}
                style={[
                  styles.actionPillBtn,
                  {
                    backgroundColor: tokens.card,
                    borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.06)',
                    borderWidth: 1,
                  },
                ]}
              >
                <Award size={15} color={tokens.goldInk} />
                <Text style={[styles.actionPillTxt, { color: tokens.fg }]} numberOfLines={1}>
                  Rewards
                </Text>
              </PressableScale>
            </View>

            <SegmentedControl
              options={[
                { key: 'services', label: `Services (${detail.services.length})` },
                { key: 'team', label: 'Portfolio & Team' },
                { key: 'info', label: `Reviews (${detail.reviews.length})` },
              ]}
              value={sectionTab}
              onChange={setSectionTab}
              style={{ marginTop: 18, marginBottom: 16 }}
            />

            {sectionTab === 'services' ? (
              <View>
                <View style={styles.svcTabHeader}>
                  <View>
                    <Text style={[styles.secTitle, { color: tokens.fg, marginBottom: 2 }]}>
                      Signature Services
                    </Text>
                    <Text style={{ fontSize: 12.5, color: tokens.mutedFg, fontWeight: '500' }}>
                      {filteredServices.length} treatment{filteredServices.length === 1 ? '' : 's'} available
                    </Text>
                  </View>
                  <View style={[styles.svcCountPill, { backgroundColor: tokens.tintB }]}>
                    <Sparkles size={12} color={tokens.accent} />
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: '800',
                        color: tokens.accent,
                        includeFontPadding: false,
                      }}
                    >
                      Instant Book
                    </Text>
                  </View>
                </View>

                {hasHomeServices ? (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={{ marginBottom: 14, marginHorizontal: -layout.horizontalPadding }}
                    contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 8 }}
                  >
                    {[
                      { key: 'ALL' as const, label: `All (${detail.services.length})` },
                      { key: 'SALON' as const, label: 'At Studio' },
                      { key: 'HOME' as const, label: 'Home Visit' },
                    ].map((f) => {
                      const active = svcFilter === f.key;
                      return (
                        <PressableScale
                          key={f.key}
                          onPress={() => setSvcFilter(f.key)}
                          scaleTo={0.96}
                          style={[
                            styles.svcFilterChip,
                            {
                              backgroundColor: active ? tokens.primary : tokens.card,
                              borderColor: active
                                ? tokens.primary
                                : isDark
                                  ? tokens.border
                                  : 'rgba(15,15,20,0.06)',
                            },
                          ]}
                        >
                          <Text
                            style={{
                              fontSize: 12.5,
                              fontWeight: '700',
                              color: active ? '#FFFFFF' : tokens.fg,
                              includeFontPadding: false,
                            }}
                          >
                            {f.label}
                          </Text>
                        </PressableScale>
                      );
                    })}
                  </ScrollView>
                ) : null}

                {filteredServices.map((sv, idx) => {
                  const thumb = resolveMediaUrl(sv.imageUrl);
                  const isPinkTile = idx % 2 === 1;
                  return (
                    <Card
                      key={sv.id}
                      tone="elevated"
                      style={{
                        marginBottom: 12,
                        borderRadius: 22,
                        padding: 14,
                        borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
                        shadowColor: '#0F0F14',
                        shadowOpacity: 0.05,
                        shadowRadius: 14,
                        shadowOffset: { width: 0, height: 5 },
                        elevation: 2,
                      }}
                    >
                      <View style={styles.svcTopRow}>
                        <View style={styles.svcThumbFrame}>
                          {thumb ? (
                            <Image source={{ uri: thumb }} style={styles.svcThumbImg} resizeMode="cover" />
                          ) : (
                            <LinearGradient
                              colors={isPinkTile ? [tokens.tintB, '#FBCFE8'] : [tokens.tintA, '#DDD6FE']}
                              start={{ x: 0, y: 0 }}
                              end={{ x: 1, y: 1 }}
                              style={styles.svcThumbPlaceholder}
                            >
                              <Scissors size={22} color={isPinkTile ? tokens.accent : tokens.primary} />
                            </LinearGradient>
                          )}
                        </View>

                        <View style={styles.svcTextCol}>
                          <Text style={[styles.svcName, { color: tokens.fg }]} numberOfLines={2}>
                            {sv.name}
                          </Text>
                          {sv.description ? (
                            <Text style={[styles.svcDesc, { color: tokens.mutedFg }]} numberOfLines={2}>
                              {sv.description}
                            </Text>
                          ) : null}
                          <View style={styles.svcTagsRow}>
                            <View style={[styles.svcMetaTag, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' }]}>
                              <Clock size={11} color={tokens.primary} />
                              <Text style={[styles.svcMetaTagTxt, { color: tokens.primary }]}>
                                {sv.durationMin} min
                              </Text>
                            </View>
                            <View
                              style={[
                                styles.svcMetaTag,
                                { backgroundColor: sv.homeAvailable ? tokens.tintB : tokens.bg2 },
                              ]}
                            >
                              <MapPin size={10} color={sv.homeAvailable ? tokens.accent : tokens.mutedFg} />
                              <Text
                                style={[
                                  styles.svcMetaTagTxt,
                                  { color: sv.homeAvailable ? tokens.accent : tokens.mutedFg },
                                ]}
                              >
                                {sv.homeAvailable ? 'Home & Studio' : 'Studio Only'}
                              </Text>
                            </View>
                          </View>
                        </View>
                      </View>

                      <View style={[styles.svcBottomRow, { borderTopColor: tokens.border }]}>
                        <View>
                          <Text style={[styles.svcPriceEyebrow, { color: tokens.mutedFg }]}>PRICE</Text>
                          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }}>
                            <Money
                              amount={sv.basePrice}
                              style={{ fontSize: 17, color: tokens.fg, fontWeight: '800' }}
                            />
                            {sv.pricingType === 'HOURLY' ? (
                              <Text style={{ fontSize: 11.5, color: tokens.mutedFg, fontWeight: '600' }}>
                                / hr
                              </Text>
                            ) : null}
                          </View>
                        </View>

                        <PressableScale
                          accessibilityLabel={`Book ${sv.name}`}
                          onPress={() => startBooking(sv.id)}
                          scaleTo={0.96}
                          style={styles.bookGradPillWrap}
                        >
                          <LinearGradient
                            colors={[tokens.cta1, tokens.cta3]}
                            start={{ x: 0, y: 0.5 }}
                            end={{ x: 1, y: 0.5 }}
                            style={styles.bookGradPillInner}
                          >
                            <Text style={styles.bookGradPillTxt}>Book</Text>
                            <ChevronRight size={14} color="#FFFFFF" />
                          </LinearGradient>
                        </PressableScale>
                      </View>
                    </Card>
                  );
                })}

                {artistPackages.length > 0 ? (
                  <View style={styles.section}>
                    <View style={styles.rowBetween}>
                      <Text style={[styles.secTitle, { color: tokens.fg }]}>Curated Packages</Text>
                      <Pressable onPress={() => navigation.navigate('PackagesList', { artistId: detail.id })}>
                        <Text style={{ color: tokens.accent, fontSize: 12.5, fontWeight: '800' }}>
                          View all
                        </Text>
                      </Pressable>
                    </View>
                    {artistPackages.slice(0, 3).map((pkg, idx) => (
                      <Card
                        key={pkg.id}
                        tone="elevated"
                        onPress={() => navigation.navigate('PackageDetail', { id: pkg.id })}
                        style={{ marginBottom: 10, borderRadius: 22, padding: 14 }}
                      >
                        <View style={styles.pkgRow}>
                          <View style={[styles.pkgIconWell, { backgroundColor: tokens.tintC }]}>
                            <Package size={20} color={tokens.goldInk} />
                          </View>
                          <View style={{ flex: 1, minWidth: 0 }}>
                            <View style={styles.pkgTitleLine}>
                              <Text style={[styles.svcName, { color: tokens.fg, flex: 1 }]} numberOfLines={1}>
                                {pkg.name}
                              </Text>
                              {idx === 0 ? (
                                <View style={[styles.popularBadge, { backgroundColor: tokens.accent }]}>
                                  <Text style={styles.popularBadgeTxt}>POPULAR</Text>
                                </View>
                              ) : null}
                            </View>
                            <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }}>
                              {pkg.services.length} services · {pkg.durationMin} min
                            </Text>
                          </View>
                          <View style={{ alignItems: 'flex-end', gap: 4 }}>
                            <Money amount={pkg.price} style={{ fontSize: 15.5, fontWeight: '800' }} />
                            <View style={[styles.pkgArrowCircle, { backgroundColor: tokens.tintA }]}>
                              <ChevronRight size={13} color={tokens.primary} />
                            </View>
                          </View>
                        </View>
                      </Card>
                    ))}
                  </View>
                ) : null}

                {artistPlans.length > 0 ? (
                  <View style={styles.section}>
                    <Text style={[styles.secTitle, { color: tokens.fg }]}>VIP Memberships</Text>
                    {artistPlans.map((plan) => (
                      <GradCard key={plan.id} style={{ marginBottom: 10, borderRadius: 24, padding: 18 }}>
                        <View style={styles.rowBetween}>
                          <View style={{ flex: 1, minWidth: 0, paddingRight: 10 }}>
                            <View style={styles.planTierPill}>
                              <Crown size={11} color="#E6B454" />
                              <Text style={styles.planTierTxt}>{plan.tier}</Text>
                            </View>
                            <Text
                              style={{ color: '#FFFFFF', fontSize: 17.5, fontWeight: '800', marginTop: 6 }}
                              numberOfLines={1}
                            >
                              {plan.name}
                            </Text>
                            <Text style={{ color: 'rgba(255,255,255,0.88)', fontSize: 12.5, marginTop: 3 }}>
                              {plan.discountPct}% off services {plan.waiveHomeFee ? '· Free home travel' : ''}
                            </Text>
                          </View>
                          <PressableScale
                            onPress={() => {
                              void subscribePlan(plan.id).then(() => {
                                useUiStore.getState().toast(`Joined ${plan.name}`, 'success');
                              });
                            }}
                            style={styles.joinPlanBtn}
                          >
                            <Text style={[styles.joinPlanTxt, { color: tokens.primary }]}>Join</Text>
                          </PressableScale>
                        </View>
                      </GradCard>
                    ))}
                  </View>
                ) : null}
              </View>
            ) : null}

            {sectionTab === 'team' ? (
              <View>
                {detail.staff.length > 0 ? (
                  <View style={{ marginBottom: 20 }}>
                    <Text style={[styles.secTitle, { color: tokens.fg }]}>
                      Specialists ({detail.staff.length})
                    </Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      style={{ marginHorizontal: -layout.horizontalPadding }}
                      contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 10 }}
                    >
                      {detail.staff.map((st) => (
                        <Card
                          key={st.id}
                          tone="elevated"
                          style={{ width: 140, alignItems: 'center', padding: 14, borderRadius: 20 }}
                        >
                          <Avatar uri={st.avatarUrl} name={st.name} size={54} />
                          <Text style={[styles.staffName, { color: tokens.fg }]} numberOfLines={1}>
                            {st.name}
                          </Text>
                          <Text style={{ fontSize: 11.5, color: tokens.mutedFg, marginTop: 2 }} numberOfLines={1}>
                            {st.role}
                          </Text>
                        </Card>
                      ))}
                    </ScrollView>
                  </View>
                ) : null}

                {detail.portfolio.length > 0 ? (
                  <View>
                    <Text style={[styles.secTitle, { color: tokens.fg }]}>
                      Lookbook ({detail.portfolio.length})
                    </Text>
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
                    <Text style={{ color: tokens.mutedFg, fontSize: 13 }}>
                      Portfolio lookbook items coming soon.
                    </Text>
                  </Card>
                )}
              </View>
            ) : null}

            {sectionTab === 'info' ? (
              <View>
                {detail.workingHours.length > 0 ? (
                  <Card tone="elevated" style={{ marginBottom: 16, borderRadius: 22 }}>
                    <Text style={[styles.secTitle, { color: tokens.fg }]}>Studio Hours & Policy</Text>
                    {detail.workingHours.map((h) => (
                      <View key={h.dayOfWeek} style={[styles.hourRow, { borderBottomColor: tokens.border }]}>
                        <Text style={{ fontSize: 13, color: tokens.fg, fontWeight: '600' }}>
                          {DAY_NAMES[h.dayOfWeek]}
                        </Text>
                        <Text
                          style={{
                            fontSize: 13,
                            color: h.closed ? tokens.mutedFg : tokens.fg,
                            fontWeight: h.closed ? '500' : '700',
                          }}
                        >
                          {h.closed ? 'Closed' : `${fmtTime(h.open)} – ${fmtTime(h.close)}`}
                        </Text>
                      </View>
                    ))}
                    {detail.cancellationPolicy ? (
                      <View style={[styles.policyNote, { backgroundColor: tokens.muted }]}>
                        <Text style={{ fontSize: 12, color: tokens.mutedFg, lineHeight: 18 }}>
                          {detail.cancellationPolicy}
                        </Text>
                      </View>
                    ) : null}
                  </Card>
                ) : null}

                {detail.reviews.length > 0 ? (
                  <View>
                    <Text style={[styles.secTitle, { color: tokens.fg }]}>
                      Client Reviews ({detail.reviews.length})
                    </Text>
                    {detail.reviews.slice(0, 8).map((r) => (
                      <Card key={r.id} tone="subtle" style={{ marginBottom: 8, borderRadius: 18 }}>
                        <View style={styles.rowBetween}>
                          <Text
                            style={{ fontSize: 13.5, fontWeight: '700', color: tokens.fg, flex: 1, minWidth: 0 }}
                            numberOfLines={1}
                          >
                            {r.customerName}
                          </Text>
                          <StarRow rating={r.rating} />
                        </View>
                        <Text style={{ fontSize: 13, color: tokens.mutedFg, marginTop: 5, lineHeight: 18 }}>
                          {r.comment}
                        </Text>
                      </Card>
                    ))}
                  </View>
                ) : null}
              </View>
            ) : null}
          </ResponsiveContainer>
        </View>
      </ScrollView>

      <StickyFooter>
        <View style={styles.stickyRow}>
          {minPrice != null ? (
            <View style={styles.stickyPriceCol}>
              <Text style={[styles.stickyPriceLbl, { color: tokens.mutedFg }]}>STARTING FROM</Text>
              <Money amount={minPrice} style={{ fontSize: 17, fontWeight: '800', color: tokens.fg }} />
            </View>
          ) : null}
          <PrimaryButton
            title="Book Appointment"
            icon="CalendarCheck"
            onPress={() => startBooking()}
            style={{ flex: 1 }}
          />
        </View>
      </StickyFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  heroBox: { width: '100%', position: 'relative' },
  floatingBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  floatingRightGroup: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  glassBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(15,15,20,0.48)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: {
    marginTop: -28,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingBottom: 24,
  },
  body: { paddingTop: 0 },
  avatarRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: -38,
    marginBottom: 12,
    gap: 10,
  },
  avatarRing: { borderRadius: 42, borderWidth: 4, padding: 1 },
  topPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'flex-end', flex: 1 },
  verifiedProPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  verifiedProTxt: { fontSize: 11, fontWeight: '800', includeFontPadding: false },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  metaPillTxt: { fontSize: 11, fontWeight: '700', includeFontPadding: false },
  bizName: { fontFamily: SERIF_FONT, fontSize: 26, fontWeight: '700', letterSpacing: -0.3 },
  subLocRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  artistSub: { fontSize: 13, fontWeight: '500', flex: 1 },
  bio: { fontSize: 14, lineHeight: 21, marginTop: 10 },
  bentoStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 22,
    borderWidth: 1,
    marginTop: 16,
    paddingVertical: 14,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.04,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  bentoCell: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2 },
  bentoDiv: { width: StyleSheet.hairlineWidth, height: 30 },
  bentoVal: { fontSize: 16, fontWeight: '800' },
  bentoLbl: { fontSize: 11, fontWeight: '600' },
  actionsDock: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 16,
  },
  actionPillBtn: {
    flex: 1,
    minWidth: '22%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    minHeight: 42,
    paddingHorizontal: 10,
    borderRadius: 999,
  },
  actionPillTxt: { fontSize: 12, fontWeight: '800', includeFontPadding: false },
  section: { marginTop: 22 },
  secTitle: { fontSize: 16.5, fontWeight: '800', marginBottom: 10, letterSpacing: -0.2 },
  staffName: { fontSize: 13.5, fontWeight: '800', marginTop: 8 },
  svcTabHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 10,
  },
  svcCountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  svcFilterChip: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    minHeight: 38,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  svcTopRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 13 },
  svcThumbFrame: { width: 70, height: 70, borderRadius: 18, overflow: 'hidden' },
  svcThumbImg: { width: '100%', height: '100%' },
  svcThumbPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  svcTextCol: { flex: 1, minWidth: 0 },
  svcName: { fontSize: 16, fontWeight: '800', letterSpacing: -0.2 },
  svcDesc: { fontSize: 12.5, marginTop: 3, lineHeight: 17 },
  svcTagsRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6, marginTop: 8 },
  svcMetaTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  svcMetaTagTxt: { fontSize: 11, fontWeight: '700', includeFontPadding: false },
  svcBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 11,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  svcPriceEyebrow: { fontSize: 9.5, fontWeight: '800', letterSpacing: 0.7, marginBottom: 1 },
  bookGradPillWrap: { borderRadius: 999, overflow: 'hidden' },
  bookGradPillInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 18,
    paddingVertical: 9,
    minHeight: 38,
  },
  bookGradPillTxt: { color: '#FFFFFF', fontSize: 13, fontWeight: '800', includeFontPadding: false },
  pkgRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pkgIconWell: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  pkgTitleLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  popularBadge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999 },
  popularBadgeTxt: { color: '#FFFFFF', fontSize: 9, fontWeight: '800', letterSpacing: 0.6, includeFontPadding: false },
  pkgArrowCircle: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  planTierPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  planTierTxt: { color: '#FFE8F1', fontSize: 10, fontWeight: '800', letterSpacing: 0.9, includeFontPadding: false },
  joinPlanBtn: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 999,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinPlanTxt: { fontSize: 13.5, fontWeight: '800', includeFontPadding: false },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  lookGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  lookTile: { width: '48.2%', aspectRatio: 1, borderRadius: 18 },
  hourRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, borderBottomWidth: StyleSheet.hairlineWidth },
  policyNote: { marginTop: 10, padding: 12, borderRadius: 12 },
  stickyRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stickyPriceCol: { minWidth: 88 },
  stickyPriceLbl: { fontSize: 9.5, fontWeight: '800', letterSpacing: 0.8, marginBottom: 1 },
});
