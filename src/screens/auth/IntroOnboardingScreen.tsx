import * as React from 'react';
import {
  Animated,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft,
  CalendarCheck,
  Check,
  Clock,
  Crown,
  Home,
  Scissors,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react-native';
import { BRAND } from '../../config/brand';
import { TYPE } from '../../config/theme';
import { useUiStore } from '../../store';
import { useTheme } from '../../components/theme/ThemeProvider';
import {
  FadeInView,
  FocusStatusBar,
  GradCard,
  PressableScale,
  PrimaryButton,
  PulseDot,
  ResponsiveContainer,
} from '../../components/ui';
import { useHardwareBack, useResponsiveLayout } from '../../hooks/responsive';

interface IntroSlide {
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  highlights: string[];
}

const SLIDES: IntroSlide[] = [
  {
    id: 'discover',
    eyebrow: 'CURATED BEAUTY',
    title: 'Book Your Beauty Experience',
    subtitle: 'Discover vetted salons, top nail & hair artists near you with transparent pricing.',
    highlights: ['Verified studios', 'Instant booking', 'Honest reviews'],
  },
  {
    id: 'booking',
    eyebrow: 'SEAMLESS SCHEDULING',
    title: 'Chairs, Home Visits & Live Queue',
    subtitle: 'Reserve a salon chair, invite an artist to your doorstep, or track walk-in tokens live.',
    highlights: ['Live token tracker', 'Doorstep luxury', 'Smart reminders'],
  },
  {
    id: 'tools',
    eyebrow: 'GUESTS & STUDIO PRO',
    title: 'Grow with Smart Beauty Tools',
    subtitle: 'Enjoy VIP memberships and salon apothecary—or manage your studio in Artist Pro mode.',
    highlights: ['VIP cashback', 'Pro agenda suite', 'OTP sign-in'],
  },
];

export function IntroOnboardingScreen() {
  const { tokens, isDark } = useTheme();
  const layout = useResponsiveLayout();
  const { width: winWidth } = useWindowDimensions();
  const setIntroSeen = useUiStore((s) => s.setIntroSeen);

  const pagerRef = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const scrollX = React.useRef(new Animated.Value(0)).current;
  const [index, setIndex] = React.useState(0);

  const pageWidth = Math.min(winWidth, layout.contentMaxWidth ?? winWidth);

  const handleFinish = React.useCallback(() => {
    setIntroSeen(true);
  }, [setIntroSeen]);

  const goToIndex = React.useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(SLIDES.length - 1, next));
      setIndex(clamped);
      pagerRef.current?.scrollTo({ x: clamped * pageWidth, animated: true });
    },
    [pageWidth],
  );

  useHardwareBack(
    React.useCallback(() => {
      if (index > 0) {
        goToIndex(index - 1);
        return true;
      }
      return false;
    }, [goToIndex, index]),
    index > 0,
  );

  const onMomentumEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (pageWidth <= 0) return;
    const next = Math.round(e.nativeEvent.contentOffset.x / pageWidth);
    if (next !== index && next >= 0 && next < SLIDES.length) {
      setIndex(next);
    }
  };

  const renderHeroVisual = (slideIndex: number) => {
    if (slideIndex === 0) {
      return (
        <View style={styles.heroArtStage}>
          <LinearGradient
            colors={['#6A0DAD', '#EC1E79']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.outerRingFrame}
          >
            <View style={[styles.innerRingSurface, { backgroundColor: isDark ? tokens.card : '#FFF6FA' }]}>
              <Image
                source={require('../../../assets/logo-mark.png')}
                style={styles.heroLogoMark}
                resizeMode="contain"
              />
            </View>
          </LinearGradient>

          <View style={[styles.floatingStatLeft, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
            <Star size={14} color="#E6B454" fill="#E6B454" />
            <Text style={[styles.floatPillTxt, TYPE.tabular, { color: tokens.fg }]}>4.9 Rating</Text>
          </View>

          <View style={[styles.floatingStatRight, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
            <ShieldCheck size={14} color={tokens.primary} />
            <Text style={[styles.floatPillTxt, { color: tokens.fg }]}>Verified</Text>
          </View>
        </View>
      );
    }

    if (slideIndex === 1) {
      return (
        <View style={styles.bentoHeroStage}>
          <View style={styles.bentoPair}>
            <View style={[styles.modeTile, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
              <View style={[styles.modeIconCircle, { backgroundColor: tokens.tintA }]}>
                <CalendarCheck size={20} color={tokens.primary} />
              </View>
              <Text style={[styles.modeTitle, { color: tokens.fg }]}>In-Salon</Text>
              <Text style={[styles.modeSub, { color: tokens.mutedFg }]}>Exact slot lock</Text>
            </View>
            <View style={[styles.modeTile, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
              <View style={[styles.modeIconCircle, { backgroundColor: tokens.tintB }]}>
                <Home size={20} color={tokens.accent} />
              </View>
              <Text style={[styles.modeTitle, { color: tokens.fg }]}>At Home</Text>
              <Text style={[styles.modeSub, { color: tokens.mutedFg }]}>Doorstep visit</Text>
            </View>
          </View>

          <GradCard style={styles.queueMiniCard}>
            <View style={styles.queueRow}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                <PulseDot color="#22C55E" size={8} />
                <Text style={styles.queueTitle}>LIVE WALK-IN TOKEN</Text>
              </View>
              <Text style={[styles.queueNum, TYPE.tabular]}>#04</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
              <Clock size={13} color="#FFE8F1" />
              <Text style={styles.queueSub}>Ready in ~12 mins · Stylist Chair 2</Text>
            </View>
          </GradCard>
        </View>
      );
    }

    return (
      <View style={styles.bentoHeroStage}>
        <GradCard style={styles.vipMiniCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <View style={styles.vipBadgePill}>
              <Crown size={12} color="#E6B454" />
              <Text style={styles.vipBadgeTxt}>VELORIA MEMBER PASS</Text>
            </View>
            <Sparkles size={16} color="#E6B454" />
          </View>
          <Text style={styles.vipHeadline}>Rewards & Beauty Shop</Text>
          <Text style={styles.vipDesc}>Earn points on every appointment & curated formulation.</Text>
        </GradCard>

        <View style={[styles.studioBannerRow, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
          <View style={[styles.modeIconCircle, { backgroundColor: tokens.tintA }]}>
            <Scissors size={19} color={tokens.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.modeTitle, { color: tokens.fg }]}>Artist Pro Suite Included</Text>
            <Text style={[styles.modeSub, { color: tokens.mutedFg }]} numberOfLines={1}>
              Manage bookings, walk-in queue & studio analytics
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <LinearGradient
      colors={isDark ? ['#0F0F14', '#1F1F2E'] : ['#FFFAF5', '#FFE8F1']}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.8, y: 0.7 }}
      style={styles.root}
    >
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />

      <ResponsiveContainer
        maxWidth={layout.contentMaxWidth}
        style={{
          flex: 1,
          paddingTop: Math.max(layout.insets.top + 8, 18),
        }}
      >
        <View style={[styles.topBar, { paddingHorizontal: layout.horizontalPadding }]}>
          <View style={styles.brandRow}>
            <Image source={require('../../../assets/logo-mark.png')} style={styles.topMark} resizeMode="contain" />
            <Text style={[styles.brandWordmark, { color: tokens.primary }]}>{BRAND.name}</Text>
          </View>

          <PressableScale
            accessibilityLabel="Skip onboarding"
            onPress={handleFinish}
            style={[styles.skipBtn, { backgroundColor: tokens.card, borderColor: tokens.border }]}
          >
            <Text style={[styles.skipTxt, { color: tokens.primary }]}>
              {index === SLIDES.length - 1 ? 'Done' : 'Skip'}
            </Text>
          </PressableScale>
        </View>

        <Animated.ScrollView
          ref={pagerRef as never}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          bounces={false}
          onMomentumScrollEnd={onMomentumEnd}
          scrollEventThrottle={16}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
            useNativeDriver: true,
          })}
          style={{ flex: 1 }}
        >
          {SLIDES.map((s, idx) => (
            <View key={s.id} style={[styles.slidePage, { width: pageWidth }]}>
              <View style={[styles.visualZone, { paddingHorizontal: layout.horizontalPadding }]}>
                {renderHeroVisual(idx)}
              </View>

              <View
                style={[
                  styles.bottomSheetCard,
                  {
                    backgroundColor: tokens.card,
                    borderColor: tokens.border,
                    paddingHorizontal: layout.horizontalPadding + 4,
                  },
                ]}
              >
                <FadeInView offsetY={6}>
                  <Text style={[styles.eyebrow, { color: tokens.accent }]}>{s.eyebrow}</Text>
                  <Text
                    style={[
                      styles.title,
                      {
                        color: tokens.fg,
                        fontSize: layout.isCompact ? 24 : 28,
                        lineHeight: layout.isCompact ? 30 : 34,
                      },
                    ]}
                  >
                    {s.title}
                  </Text>
                  <Text style={[styles.subtitle, { color: tokens.mutedFg }]}>{s.subtitle}</Text>

                  <View style={styles.highlightRow}>
                    {s.highlights.map((item) => (
                      <View key={item} style={[styles.highlightPill, { backgroundColor: tokens.tintA }]}>
                        <Check size={12} color={tokens.primary} strokeWidth={2.5} />
                        <Text style={[styles.highlightTxt, { color: tokens.primary }]}>{item}</Text>
                      </View>
                    ))}
                  </View>
                </FadeInView>
              </View>
            </View>
          ))}
        </Animated.ScrollView>

        <View
          style={[
            styles.dockFooter,
            {
              backgroundColor: tokens.card,
              paddingHorizontal: layout.horizontalPadding + 4,
              paddingBottom: Math.max(layout.bottomSafePadding + 14, 24),
            },
          ]}
        >
          <View style={styles.dotsWrap}>
            {SLIDES.map((s, i) => {
              const inputRange = [(i - 1) * pageWidth, i * pageWidth, (i + 1) * pageWidth];
              const scaleXAnim = scrollX.interpolate({
                inputRange,
                outputRange: [1, 2.2, 1],
                extrapolate: 'clamp',
              });
              const opacityAnim = scrollX.interpolate({
                inputRange,
                outputRange: [0.35, 1, 0.35],
                extrapolate: 'clamp',
              });
              return (
                <Pressable
                  key={s.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Slide ${i + 1} of ${SLIDES.length}`}
                  onPress={() => goToIndex(i)}
                  hitSlop={10}
                >
                  <Animated.View
                    style={[
                      styles.dot,
                      {
                        width: 12,
                        opacity: opacityAnim,
                        transform: [{ scaleX: scaleXAnim }],
                        backgroundColor: i === index ? tokens.accent : tokens.mutedFg,
                      },
                    ]}
                  />
                </Pressable>
              );
            })}
          </View>

          <View style={styles.ctaRow}>
            {index > 0 ? (
              <PressableScale
                accessibilityLabel="Previous slide"
                onPress={() => goToIndex(index - 1)}
                style={[styles.backStepBtn, { backgroundColor: tokens.tintA, borderColor: tokens.border }]}
              >
                <ArrowLeft size={18} color={tokens.primary} />
              </PressableScale>
            ) : null}

            <PrimaryButton
              title={index === SLIDES.length - 1 ? 'Get Started' : 'Next'}
              icon="ArrowRight"
              onPress={() => {
                if (index < SLIDES.length - 1) {
                  goToIndex(index + 1);
                } else {
                  handleFinish();
                }
              }}
              style={{ flex: 1 }}
            />
          </View>

          <PressableScale
            accessibilityLabel="Already have an account? Sign in"
            onPress={handleFinish}
            style={styles.signInLinkBtn}
          >
            <Text style={[styles.signInHint, { color: tokens.mutedFg }]}>
              Already have an account? <Text style={{ color: tokens.accent, fontWeight: '800' }}>Sign In</Text>
            </Text>
          </PressableScale>
        </View>
      </ResponsiveContainer>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  topMark: { width: 32, height: 32 },
  brandWordmark: { fontSize: 16, fontWeight: '800', letterSpacing: 3.2 },
  skipBtn: {
    minHeight: 38,
    minWidth: 64,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipTxt: { fontSize: 13, fontWeight: '700', includeFontPadding: false },
  slidePage: { flex: 1, justifyContent: 'space-between' },
  visualZone: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 14 },
  heroArtStage: { width: '100%', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  outerRingFrame: { width: 196, height: 196, borderRadius: 98, padding: 5, alignItems: 'center', justifyContent: 'center' },
  innerRingSurface: { width: '100%', height: '100%', borderRadius: 93, alignItems: 'center', justifyContent: 'center' },
  heroLogoMark: { width: 126, height: 126 },
  floatingStatLeft: {
    position: 'absolute',
    bottom: 6,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  floatingStatRight: {
    position: 'absolute',
    top: 12,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  floatPillTxt: { fontSize: 12, fontWeight: '800', includeFontPadding: false },
  bentoHeroStage: { width: '100%', gap: 10 },
  bentoPair: { flexDirection: 'row', gap: 10 },
  modeTile: { flex: 1, borderRadius: 20, borderWidth: 1, padding: 15, gap: 6 },
  modeIconCircle: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  modeTitle: { fontSize: 15, fontWeight: '800' },
  modeSub: { fontSize: 12, lineHeight: 17 },
  queueMiniCard: { borderRadius: 20, padding: 16 },
  queueRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  queueTitle: { color: '#FFFFFF', fontSize: 10.5, fontWeight: '800', letterSpacing: 1 },
  queueNum: { color: '#E6B454', fontSize: 21, fontWeight: '800' },
  queueSub: { color: '#FFE8F1', fontSize: 13, fontWeight: '600' },
  vipMiniCard: { borderRadius: 20, padding: 18 },
  vipBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  vipBadgeTxt: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', letterSpacing: 0.9 },
  vipHeadline: { color: '#FFFFFF', fontSize: 20, fontWeight: '800' },
  vipDesc: { color: 'rgba(255,255,255,0.88)', fontSize: 12.5, lineHeight: 18, marginTop: 4 },
  studioBannerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, borderWidth: 1, padding: 14 },
  bottomSheetCard: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderTopWidth: 1,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderRightWidth: StyleSheet.hairlineWidth,
    paddingTop: 22,
    paddingBottom: 14,
  },
  eyebrow: { fontSize: 11, fontWeight: '800', letterSpacing: 1.4, marginBottom: 6 },
  title: { fontWeight: '800', letterSpacing: -0.4 },
  subtitle: { fontSize: 14, lineHeight: 20, marginTop: 8 },
  highlightRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  highlightPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  highlightTxt: { fontSize: 11.5, fontWeight: '700', includeFontPadding: false },
  dockFooter: { gap: 12, paddingTop: 6 },
  dotsWrap: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  dot: { height: 7, borderRadius: 4 },
  ctaRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backStepBtn: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signInLinkBtn: { minHeight: 36, alignItems: 'center', justifyContent: 'center' },
  signInHint: { fontSize: 13.5, fontWeight: '500' },
});
