import * as React from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Check,
  CheckCircle2,
  Crown,
  Droplets,
  Flower2,
  Globe,
  Hand,
  MapPin,
  Scissors,
  Sparkles,
  Store,
  User,
} from 'lucide-react-native';
import { CATEGORY_GROUPS } from '../../config/constants';
import { getCountry } from '../../config/countries';
import { useAuthStore, useCustomerStore, useUiStore } from '../../store';
import { useTheme } from '../../components/theme/ThemeProvider';
import {
  Avatar,
  Card,
  FadeInView,
  FocusStatusBar,
  GradCard,
  OutlineButton,
  PressableScale,
  PrimaryButton,
  ResponsiveContainer,
  StepProgressBar,
  TextField,
} from '../../components/ui';
import { KEYBOARD_BEHAVIOR, useHardwareBack, useResponsiveLayout } from '../../hooks/responsive';

const GROUP_META: Record<string, { desc: string; Icon: React.ComponentType<{ size?: number; color?: string }> }> = {
  nails: { desc: 'Manicures, gel extensions & art', Icon: Hand },
  hair: { desc: 'Cuts, color, blowouts & care', Icon: Droplets },
  barber: { desc: 'Precision fades, beards & grooming', Icon: Scissors },
  beauty: { desc: 'Brows, makeup, bridal & waxing', Icon: Sparkles },
  spa: { desc: 'Massages, body rituals & glow', Icon: Flower2 },
};

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'mr', label: 'मराठी' },
] as const;

export function OnboardingScreen() {
  const { tokens, isDark } = useTheme();
  const layout = useResponsiveLayout();
  const user = useAuthStore((s) => s.user);
  const mode = useAuthStore((s) => s.mode);
  const countryCode = useAuthStore((s) => s.countryCode);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const setInterests = useCustomerStore((s) => s.setInterests);
  const currentInterests = useCustomerStore((s) => s.interests);
  const [currentLang, setCurrentLang] = React.useState<'en' | 'hi' | 'mr'>('en');

  const cfg = getCountry(countryCode);

  const [step, setStep] = React.useState(0);
  const [displayName, setDisplayName] = React.useState(user?.name ?? '');
  const [selected, setSelected] = React.useState<string[]>(
    currentInterests.length ? currentInterests : ['nails', 'hair'],
  );
  const [saving, setSaving] = React.useState(false);

  useHardwareBack(
    React.useCallback(() => {
      if (step > 0) {
        setStep((s) => Math.max(0, s - 1));
        return true;
      }
      return false;
    }, [step]),
    step > 0,
  );

  const toggleGroup = (key: string) => {
    setSelected((prev) => (prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]));
  };

  const handleFinish = async () => {
    if (!user) return;
    setSaving(true);
    try {
      if (displayName.trim() && displayName.trim() !== user.name) {
        await updateProfile({ name: displayName.trim() });
      }
      setInterests(selected);
      completeOnboarding(user.id);
      useUiStore.getState().toast('Profile ready', 'success');
    } catch (e) {
      useUiStore.getState().toast(e instanceof Error ? e.message : 'Could not update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const resolvedName = displayName.trim() || user?.name || 'Guest';
  const stepTitle =
    step === 0
      ? 'How will you use VELORIA?'
      : step === 1
        ? mode === 'artist'
          ? 'Your Studio Specialties'
          : 'Choose Your Preferences'
        : 'Your VELORIA Pass is Ready';
  const stepSub =
    step === 0
      ? 'Your experience is personalized below—update your display name and language.'
      : step === 1
        ? 'We curate salons, specialists, and packages tailored to your style.'
        : 'Discover top-rated studios, manage bookings live, and check out seamlessly.';

  return (
    <LinearGradient
      colors={isDark ? ['#0F0F14', '#171622'] : ['#FFFAF5', '#FFF5F9']}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.8, y: 0.7 }}
      style={{ flex: 1 }}
    >
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={KEYBOARD_BEHAVIOR}>
        <FocusStatusBar style={isDark ? 'light' : 'dark'} />
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[
            styles.wrap,
            {
              paddingTop: layout.screenTopPadding + 10,
              paddingBottom: layout.bottomSafePadding + 32,
              paddingHorizontal: layout.horizontalPadding,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ResponsiveContainer maxWidth={layout.formMaxWidth}>
            <StepProgressBar
              total={3}
              current={step}
              labels={['Profile', mode === 'artist' ? 'Specialties' : 'Preferences', 'Pass']}
              style={{ marginBottom: 22 }}
            />

            <View style={styles.centerTop}>
              <Text style={[styles.eyebrow, { color: tokens.accent }]}>
                STEP {step + 1} OF 3
              </Text>
              <Text style={[styles.heroTitle, { color: tokens.fg }]}>{stepTitle}</Text>
              <Text style={[styles.heroSub, { color: tokens.mutedFg }]}>{stepSub}</Text>
            </View>

            {step === 0 ? (
              <FadeInView key="onb-0" offsetY={6}>
                {/* Stitch-aligned role cards showing active mode */}
                <View style={styles.roleCardsStack}>
                  <View
                    style={[
                      styles.roleCard,
                      {
                        backgroundColor:
                          mode !== 'artist'
                            ? isDark
                              ? tokens.tintA
                              : '#EEE5FF'
                            : tokens.card,
                        borderColor: mode !== 'artist' ? tokens.primary : tokens.border,
                        borderWidth: mode !== 'artist' ? 1.75 : 1,
                      },
                    ]}
                  >
                    <View style={styles.roleCardHead}>
                      <View
                        style={[
                          styles.roleIconCircle,
                          {
                            backgroundColor:
                              mode !== 'artist' ? tokens.primary : tokens.tintA,
                          },
                        ]}
                      >
                        <User size={20} color={mode !== 'artist' ? '#FFFFFF' : tokens.primary} />
                      </View>
                      {mode !== 'artist' ? (
                        <View style={[styles.selectedPill, { backgroundColor: tokens.primary }]}>
                          <Check size={11} color="#FFFFFF" strokeWidth={3} />
                          <Text style={styles.selectedPillTxt}>Selected</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={[styles.roleTitle, { color: tokens.fg }]}>I&apos;m a Client</Text>
                    <Text style={[styles.roleDesc, { color: tokens.mutedFg }]}>
                      Discover verified artists, book studio or home visits, join live queues, and shop beauty essentials.
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.roleCard,
                      {
                        backgroundColor:
                          mode === 'artist'
                            ? isDark
                              ? tokens.tintA
                              : '#EEE5FF'
                            : tokens.card,
                        borderColor: mode === 'artist' ? tokens.primary : tokens.border,
                        borderWidth: mode === 'artist' ? 1.75 : 1,
                      },
                    ]}
                  >
                    <View style={styles.roleCardHead}>
                      <View
                        style={[
                          styles.roleIconCircle,
                          {
                            backgroundColor:
                              mode === 'artist' ? tokens.primary : isDark ? 'rgba(230,180,84,0.16)' : '#FFF7E6',
                          },
                        ]}
                      >
                        <Store size={20} color={mode === 'artist' ? '#FFFFFF' : tokens.goldInk} />
                      </View>
                      <View style={styles.roleBadgeCluster}>
                        <View
                          style={[
                            styles.proBadgePill,
                            { backgroundColor: isDark ? 'rgba(230,180,84,0.18)' : '#FFF7E6' },
                          ]}
                        >
                          <Crown size={11} color="#E6B454" />
                          <Text style={[styles.proBadgeTxt, { color: isDark ? '#E6B454' : '#946810' }]}>
                            VELORIA Pro
                          </Text>
                        </View>
                        {mode === 'artist' ? (
                          <View style={[styles.selectedPill, { backgroundColor: tokens.primary }]}>
                            <Check size={11} color="#FFFFFF" strokeWidth={3} />
                            <Text style={styles.selectedPillTxt}>Selected</Text>
                          </View>
                        ) : null}
                      </View>
                    </View>
                    <Text style={[styles.roleTitle, { color: tokens.fg }]}>I&apos;m a Beauty Artist / Pro</Text>
                    <Text style={[styles.roleDesc, { color: tokens.mutedFg }]}>
                      Manage bookings, live walk-in queues, calendar, earnings, CRM, and your seller shop.
                    </Text>
                  </View>
                </View>

                {/* Compact white profile form card */}
                <Card
                  tone="elevated"
                  style={{
                    borderRadius: 24,
                    borderWidth: 1,
                    padding: 18,
                    gap: 12,
                    backgroundColor: tokens.card,
                    borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
                    shadowColor: '#0F0F14',
                    shadowOpacity: 0.06,
                    shadowRadius: 20,
                    shadowOffset: { width: 0, height: 8 },
                    elevation: 3,
                  }}
                >
                  <View style={styles.formHeaderRow}>
                    <Avatar name={resolvedName} size={42} />
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.formCardTitle, { color: tokens.fg }]} numberOfLines={1}>
                        {resolvedName}
                      </Text>
                      <Text style={[styles.formCardSub, { color: tokens.mutedFg }]}>
                        Profile details
                      </Text>
                    </View>
                  </View>

                  <TextField
                    label="Full Name"
                    value={displayName}
                    onChangeText={setDisplayName}
                    placeholder="e.g. Ananya Sharma"
                  />

                  <View style={styles.metaField}>
                    <Text style={[styles.metaLabel, { color: tokens.fg }]}>Region</Text>
                    <View
                      style={[
                        styles.regionPill,
                        { backgroundColor: tokens.bg, borderColor: tokens.border },
                      ]}
                    >
                      <MapPin size={15} color={tokens.primary} />
                      <Text style={[styles.regionTxt, { color: tokens.fg }]}>
                        {cfg.flag}  {cfg.defaultCity}, {cfg.name}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.metaField}>
                    <View style={styles.langLabelRow}>
                      <Globe size={13} color={tokens.mutedFg} />
                      <Text style={[styles.metaLabel, { color: tokens.fg }]}>Preferred Language</Text>
                    </View>
                    <View style={styles.langRow}>
                      {LANGUAGES.map((l) => {
                        const active = currentLang === l.code;
                        return (
                          <PressableScale
                            key={l.code}
                            onPress={() => setCurrentLang(l.code)}
                            style={[
                              styles.langPill,
                              {
                                backgroundColor: active ? tokens.primary : isDark ? tokens.muted : '#EEE5FF',
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.langPillTxt,
                                { color: active ? '#FFFFFF' : isDark ? '#E9D5FF' : tokens.primary },
                              ]}
                            >
                              {l.label}
                            </Text>
                          </PressableScale>
                        );
                      })}
                    </View>
                  </View>

                  <PrimaryButton
                    title="Continue to VELORIA"
                    icon="ArrowRight"
                    onPress={() => setStep(1)}
                    style={{ marginTop: 4 }}
                  />
                </Card>
              </FadeInView>
            ) : null}

            {step === 1 ? (
              <FadeInView key="onb-1" offsetY={6}>
                <View style={styles.selectionHead}>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: tokens.mutedFg }}>
                    Choose 1 or more rituals
                  </Text>
                  <View style={[styles.countChip, { backgroundColor: tokens.tintA }]}>
                    <Text style={{ fontSize: 11.5, fontWeight: '800', color: tokens.primary }}>
                      {selected.length} selected
                    </Text>
                  </View>
                </View>

                <View style={styles.cardsGrid}>
                  {CATEGORY_GROUPS.filter((g) => g.key !== 'all').map((g) => {
                    const active = selected.includes(g.key);
                    const meta = GROUP_META[g.key] ?? { desc: 'Curated treatments', Icon: Sparkles };
                    const Icon = meta.Icon;
                    return (
                      <PressableScale
                        key={g.key}
                        accessibilityLabel={`${g.label}: ${meta.desc}`}
                        onPress={() => toggleGroup(g.key)}
                        style={[
                          styles.catCard,
                          {
                            width: layout.isCompact ? '100%' : '48%',
                            backgroundColor: active ? (isDark ? tokens.tintA : '#EEE5FF') : tokens.card,
                            borderColor: active ? tokens.primary : isDark ? tokens.border : 'rgba(15,15,20,0.05)',
                          },
                        ]}
                      >
                        <View style={styles.catCardTop}>
                          <View
                            style={[
                              styles.catIconWell,
                              { backgroundColor: active ? tokens.primary : tokens.tintB },
                            ]}
                          >
                            <Icon size={18} color={active ? '#FFFFFF' : tokens.accent} />
                          </View>
                          <View
                            style={[
                              styles.checkCircle,
                              {
                                backgroundColor: active ? tokens.primary : 'transparent',
                                borderColor: active ? tokens.primary : tokens.border,
                              },
                            ]}
                          >
                            {active && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                          </View>
                        </View>
                        <Text style={[styles.catTitle, { color: tokens.fg }]}>{g.label}</Text>
                        <Text style={[styles.catDesc, { color: tokens.mutedFg }]} numberOfLines={2}>
                          {meta.desc}
                        </Text>
                      </PressableScale>
                    );
                  })}
                </View>

                <View style={styles.btnPair}>
                  <OutlineButton title="Back" onPress={() => setStep(0)} style={{ flex: 1 }} />
                  <PrimaryButton title="Continue" icon="ArrowRight" onPress={() => setStep(2)} style={{ flex: 1.3 }} />
                </View>
              </FadeInView>
            ) : null}

            {step === 2 ? (
              <FadeInView key="onb-2" offsetY={6}>
                <GradCard style={{ borderRadius: 28, padding: 24, marginBottom: 20 }}>
                  <View style={styles.passTopRow}>
                    <View style={styles.passBadge}>
                      <Crown size={12} color="#E6B454" />
                      <Text style={styles.passBadgeTxt}>
                        {mode === 'artist' ? 'VELORIA PRO STUDIO' : 'VELORIA MEMBER'}
                      </Text>
                    </View>
                    <CheckCircle2 size={22} color="#FFFFFF" />
                  </View>

                  <Text style={styles.passWelcome}>Welcome, {resolvedName}</Text>
                  <Text style={styles.passDesc}>
                    {mode === 'artist'
                      ? 'Your studio console, booking calendar, and walk-in queue are ready.'
                      : 'Start exploring curated salons, home-visit artists, and instant booking slots.'}
                  </Text>

                  {selected.length > 0 && (
                    <View style={styles.summaryPills}>
                      {selected.map((k) => {
                        const label = CATEGORY_GROUPS.find((c) => c.key === k)?.label ?? k;
                        return (
                          <View key={k} style={styles.summaryPillDark}>
                            <Text style={{ fontSize: 11.5, fontWeight: '700', color: '#FFFFFF' }}>{label}</Text>
                          </View>
                        );
                      })}
                    </View>
                  )}
                </GradCard>

                <View style={styles.btnPair}>
                  <OutlineButton title="Back" onPress={() => setStep(1)} style={{ flex: 1 }} />
                  <PrimaryButton title="Enter VELORIA" onPress={handleFinish} loading={saving} style={{ flex: 1.5 }} />
                </View>
              </FadeInView>
            ) : null}
          </ResponsiveContainer>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingBottom: 36 },
  centerTop: { alignItems: 'center', marginBottom: 20 },
  eyebrow: { fontSize: 10.5, fontWeight: '800', letterSpacing: 1.5, marginBottom: 6 },
  heroTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5, textAlign: 'center' },
  heroSub: { fontSize: 13.5, marginTop: 6, lineHeight: 20, textAlign: 'center', maxWidth: 320 },
  roleCardsStack: { gap: 12, marginBottom: 16 },
  roleCard: {
    borderRadius: 24,
    padding: 18,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.05,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  roleCardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  roleIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleBadgeCluster: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  selectedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  selectedPillTxt: { color: '#FFFFFF', fontSize: 11, fontWeight: '800', includeFontPadding: false },
  proBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  proBadgeTxt: { fontSize: 11, fontWeight: '800', includeFontPadding: false },
  roleTitle: { fontSize: 16.5, fontWeight: '800', letterSpacing: -0.2 },
  roleDesc: { fontSize: 13, lineHeight: 19, marginTop: 4 },
  formCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 18,
    gap: 12,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.06,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  formHeaderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  formCardTitle: { fontSize: 16, fontWeight: '800' },
  formCardSub: { fontSize: 12, fontWeight: '500', marginTop: 1 },
  metaField: { gap: 7 },
  langLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaLabel: { fontSize: 13, fontWeight: '700' },
  regionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 48,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  regionTxt: { fontSize: 14, fontWeight: '600' },
  langRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  langPill: {
    minHeight: 38,
    paddingHorizontal: 16,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langPillTxt: { fontSize: 13, fontWeight: '700', includeFontPadding: false },
  selectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  countChip: { paddingHorizontal: 11, paddingVertical: 5, borderRadius: 999 },
  cardsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
  catCard: {
    borderRadius: 22,
    borderWidth: 1.5,
    padding: 16,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.04,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  catCardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  catIconWell: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  checkCircle: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  catTitle: { fontSize: 15, fontWeight: '800', letterSpacing: -0.2 },
  catDesc: { fontSize: 12, marginTop: 4, lineHeight: 17 },
  btnPair: { flexDirection: 'row', gap: 10 },
  passTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  passBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  passBadgeTxt: { color: '#FFFFFF', fontSize: 10.5, fontWeight: '800', letterSpacing: 1.1 },
  passWelcome: { color: '#FFFFFF', fontSize: 25, fontWeight: '800', marginTop: 18 },
  passDesc: { color: 'rgba(255,255,255,0.9)', fontSize: 13.5, marginTop: 6, lineHeight: 20 },
  summaryPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 18 },
  summaryPillDark: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
});
