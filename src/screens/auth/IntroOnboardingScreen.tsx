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
    eyebrow: 'THE ART OF BEAUTY BUSINESS',
    title: 'Curated Beauty Artists, At Studio or Home',
    subtitle: 'Book verified bridal, makeup, mehndi, hair & wellness professionals with transparent pricing.',
    highlights: ['Verified studios', 'Home visits', 'Honest reviews'],
  },
  {
    id: 'booking',
    eyebrow: 'SEAMLESS SCHEDULING',
    title: 'Salon Chairs, Doorstep Visits & Live Queue',
    subtitle: 'Lock an exact slot at the atelier, invite an artist home, or track walk-in tokens live.',
    highlights: ['Live queue tracker', 'Instant confirmation', 'Smart reminders'],
  },
  {
    id: 'tools',
    eyebrow: 'CLIENTS & VELORIA PRO',
    title: 'Curated Shop & Studio Pro Suite',
    subtitle: 'Earn VIP rewards on every booking—or manage bookings, queue, earnings & shop as an artist.',
    highlights: ['Member rewards', 'Artist Pro tools', 'OTP sign-in'],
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
        <View style={styles.archStage}>
          {/* Stitch arched editorial showcase */}
          <LinearGradient
            colors={isDark ? ['#3B0764', '#6A0DAD', '#EC1E79'] : ['#EEE5FF', '#FFE8F1', '#FFF1E6']}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.9, y: 1 }}
            style={[
              styles.archFrame,
              {
                borderColor: isDark ? 'rgba(255,255,255,0.14)' : 'rgba(106,13,173,0.10)',
              },
            ]}
          >
            <View
              style={[
                styles.archInnerWell,
                { backgroundColor: isDark ? '#1F1F2E' : '#FFFFFF' },
              ]}
            >
              <Image
                source={require('../../../assets/logo-mark.png')}
                style={styles.heroLogoMark}
                resizeMode="contain"
              />
              <View style={[styles.goldAccentPill, { backgroundColor: isDark ? 'rgba(230,180,84,0.16)' : '#FFF7E6' }]}>
                <Sparkles size={12} color="#E6B454" />
                <Text style={[styles.goldAccentTxt, { color: isDark ? '#E6B454' : '#946810' }]}>
                  Curated Atelier
                </Text>
              </View>
            </View>
          </LinearGradient>

          <View
            style={[
              styles.floatingStatLeft,
              {
                backgroundColor: tokens.card,
                shadowColor: '#0F0F14',
                borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
              },
            ]}
          >
            <Star size={14} color="#E6B454" fill="#E6B454" />
            <Text style={[styles.floatPillTxt, TYPE.tabular, { color: tokens.fg }]}>4.9 Rating</Text>
          </View>

          <View
            style={[
              styles.floatingStatRight,
              {
                backgroundColor: tokens.card,
                shadowColor: '#0F0F14',
                borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
              },
            ]}
          >
            <ShieldCheck size={14} color={tokens.primary} />
            <Text style={[styles.floatPillTxt, { color: tokens.fg }]}>Verified Pro</Text>
          </View>
        </View>
      );
    }

    if (slideIndex === 1) {
      return (
        <View style={styles.bentoHeroStage}>
          <View style={styles.bentoPair}>
            <View
              style={[
                styles.modeTile,
                {
                  backgroundColor: tokens.card,
                  borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
                },
              ]}
            >
              <View style={[styles.modeIconCircle, { backgroundColor: tokens.tintA }]}>
                <CalendarCheck size={22} color={tokens.primary} />
              </View>
              <Text style={[styles.modeTitle, { color: tokens.fg }]}>At Studio</Text>
              <Text style={[styles.modeSub, { color: tokens.mutedFg }]}>Exact slot lock at top ateliers</Text>
            </View>
            <View
              style={[
                styles.modeTile,
                {
                  backgroundColor: tokens.card,
                  borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
                },
              ]}
            >
              <View style={[styles.modeIconCircle, { backgroundColor: tokens.tintB }]}>
                <Home size={22} color={tokens.accent} />
              </View>
              <Text style={[styles.modeTitle, { color: tokens.fg }]}>Home Visit</Text>
              <Text style={[styles.modeSub, { color: tokens.mutedFg }]}>Verified artist to your door</Text>
            </View>
          </View>

          <GradCard style={styles.queueMiniCard}>
            <View style={styles.queueRow}>
              <View style={styles.queueLiveLabelRow}>
                <PulseDot color="#4ADE80" size={8} />
                <Text style={styles.queueTitle}>LIVE WALK-IN TOKEN</Text>
              </View>
              <Text style={[styles.queueNum, TYPE.tabular]}>#14</Text>
            </View>
            <View style={styles.queueEtaRow}>
              <Clock size={13} color="#FFE8F1" />
              <Text style={styles.queueSub}>2 ahead · Ready in ~15 mins</Text>
            </View>
          </GradCard>
        </View>
      );
    }

    return (
      <View style={styles.bentoHeroStage}>
        <GradCard style={styles.vipMiniCard}>
          <View style={styles.vipTopRow}>
            <View style={styles.vipBadgePill}>
              <Crown size={12} color="#E6B454" />
              <Text style={styles.vipBadgeTxt}>VELORIA MEMBER PASS</Text>
            </View>
            <Sparkles size={16} color="#E6B454" />
          </View>
          <Text style={styles.vipHeadline}>Rewards & Curated Shop</Text>
          <Text style={styles.vipDesc}>
            Earn loyalty points on every appointment, bridal kit & artist-curated essential.
          </Text>
        </GradCard>

        <View
          style={[
            styles.studioBannerRow,
            {
              backgroundColor: tokens.card,
              borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
            },
          ]}
        >
          <View style={[styles.modeIconCircle, { backgroundColor: tokens.tintA }]}>
            <Scissors size={20} color={tokens.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.modeTitle, { color: tokens.fg }]}>VELORIA Pro Suite</Text>
            <Text style={[styles.modeSub, { color: tokens.mutedFg }]} numberOfLines={2}>
              Bookings, live queue, CRM, earnings & seller shop in one place
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <LinearGradient
      colors={isDark ? ['#0F0F14', '#171622', '#231330'] : ['#FFFAF5', '#FFF5F8', '#F4EEFF']}
      start={{ x: 0.15, y: 0 }}
      end={{ x: 0.85, y: 0.9 }}
      style={styles.root}
    >
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />

      <View
        pointerEvents="none"
        style={[
          styles.glowTopLeft,
          { backgroundColor: isDark ? 'rgba(106,13,173,0.18)' : 'rgba(238,229,255,0.75)' },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.glowMidRight,
          { backgroundColor: isDark ? 'rgba(236,30,121,0.14)' : 'rgba(255,232,241,0.75)' },
        ]}
      />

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
            <Text style={[styles.brandWordmark, { color: isDark ? '#F3E8FF' : tokens.primary }]}>{BRAND.name}</Text>
          </View>

          <PressableScale
            accessibilityLabel="Skip onboarding"
            onPress={handleFinish}
            style={[
              styles.skipBtn,
              {
                backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.86)',
                borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.06)',
              },
            ]}
          >
            <Text style={[styles.skipTxt, { color: isDark ? '#E9D5FF' : tokens.primary }]}>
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
                  styles.editorialTextBlock,
                  { paddingHorizontal: layout.horizontalPadding + 4 },
                ]}
              >
                <FadeInView offsetY={6}>
                  <Text style={[styles.eyebrow, { color: tokens.accent }]}>{s.eyebrow}</Text>
                  <Text
                    style={[
                      styles.title,
                      {
                        color: tokens.fg,
                        fontSize: layout.isCompact ? 25 : 29,
                        lineHeight: layout.isCompact ? 32 : 36,
                      },
                    ]}
                  >
                    {s.title}
                  </Text>
                  <Text style={[styles.subtitle, { color: tokens.mutedFg }]}>{s.subtitle}</Text>

                  <View style={styles.highlightRow}>
                    {s.highlights.map((item) => (
                      <View
                        key={item}
                        style={[
                          styles.highlightPill,
                          { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' },
                        ]}
                      >
                        <Check size={12} color={tokens.primary} strokeWidth={2.6} />
                        <Text style={[styles.highlightTxt, { color: isDark ? '#E9D5FF' : tokens.primary }]}>
                          {item}
                        </Text>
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
              paddingHorizontal: layout.horizontalPadding + 4,
              paddingBottom: Math.max(layout.bottomSafePadding + 14, 26),
            },
          ]}
        >
          <View style={styles.dotsWrap}>
            {SLIDES.map((s, i) => {
              const inputRange = [(i - 1) * pageWidth, i * pageWidth, (i + 1) * pageWidth];
              const scaleXAnim = scrollX.interpolate({
                inputRange,
                outputRange: [1, 2.4, 1],
                extrapolate: 'clamp',
              });
              const opacityAnim = scrollX.interpolate({
                inputRange,
                outputRange: [0.32, 1, 0.32],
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
                        width: 10,
                        opacity: opacityAnim,
                        transform: [{ scaleX: scaleXAnim }],
                        backgroundColor: i === index ? tokens.primary : tokens.mutedFg,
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
                style={[
                  styles.backStepBtn,
                  {
                    backgroundColor: tokens.card,
                    borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.06)',
                  },
                ]}
              >
                <ArrowLeft size={19} color={tokens.primary} />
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
              Already have an account?{' '}
              <Text style={{ color: tokens.primary, fontWeight: '800' }}>Sign in</Text>
            </Text>
          </PressableScale>
        </View>
      </ResponsiveContainer>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  glowTopLeft: {
    position: 'absolute',
    top: -80,
    left: -90,
    width: 240,
    height: 240,
    borderRadius: 120,
  },
  glowMidRight: {
    position: 'absolute',
    top: 220,
    right: -100,
    width: 240,
    height: 240,
    borderRadius: 120,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  topMark: { width: 32, height: 32 },
  brandWordmark: { fontSize: 16, fontWeight: '800', letterSpacing: 3.2 },
  skipBtn: {
    minHeight: 38,
    minWidth: 64,
    paddingHorizontal: 15,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  skipTxt: { fontSize: 13, fontWeight: '700', includeFontPadding: false },
  slidePage: { flex: 1, justifyContent: 'space-between' },
  visualZone: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  archStage: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    paddingVertical: 10,
  },
  archFrame: {
    width: 236,
    height: 274,
    borderTopLeftRadius: 120,
    borderTopRightRadius: 120,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    padding: 8,
    borderWidth: 1,
  },
  archInnerWell: {
    flex: 1,
    borderTopLeftRadius: 112,
    borderTopRightRadius: 112,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.06,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  heroLogoMark: { width: 128, height: 128 },
  goldAccentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  goldAccentTxt: { fontSize: 11.5, fontWeight: '800', letterSpacing: 0.3 },
  floatingStatLeft: {
    position: 'absolute',
    bottom: 22,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  floatingStatRight: {
    position: 'absolute',
    top: 26,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  floatPillTxt: { fontSize: 12, fontWeight: '800', includeFontPadding: false },
  bentoHeroStage: { width: '100%', gap: 12 },
  bentoPair: { flexDirection: 'row', gap: 12 },
  modeTile: {
    flex: 1,
    borderRadius: 24,
    borderWidth: 1,
    padding: 18,
    gap: 8,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.05,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  modeIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeTitle: { fontSize: 15.5, fontWeight: '800' },
  modeSub: { fontSize: 12.5, lineHeight: 18 },
  queueMiniCard: { borderRadius: 24, padding: 18 },
  queueRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  queueLiveLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  queueTitle: { color: '#FFFFFF', fontSize: 11, fontWeight: '800', letterSpacing: 1.1 },
  queueNum: { color: '#E6B454', fontSize: 22, fontWeight: '800' },
  queueEtaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  queueSub: { color: '#FFE8F1', fontSize: 13, fontWeight: '600' },
  vipMiniCard: { borderRadius: 24, padding: 20 },
  vipTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  vipBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  vipBadgeTxt: { color: '#FFFFFF', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  vipHeadline: { color: '#FFFFFF', fontSize: 21, fontWeight: '800' },
  vipDesc: { color: 'rgba(255,255,255,0.88)', fontSize: 13, lineHeight: 19, marginTop: 5 },
  studioBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 22,
    borderWidth: 1,
    padding: 16,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.05,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  editorialTextBlock: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 14,
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 8,
    textAlign: 'center',
  },
  title: {
    fontWeight: '800',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14.5,
    lineHeight: 21,
    marginTop: 10,
    textAlign: 'center',
    maxWidth: 340,
  },
  highlightRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
  },
  highlightPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  highlightTxt: { fontSize: 11.5, fontWeight: '700', includeFontPadding: false },
  dockFooter: { gap: 14, paddingTop: 6 },
  dotsWrap: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  dot: { height: 7, borderRadius: 4 },
  ctaRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backStepBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0F0F14',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  signInLinkBtn: { minHeight: 36, alignItems: 'center', justifyContent: 'center' },
  signInHint: { fontSize: 13.5, fontWeight: '500' },
});
