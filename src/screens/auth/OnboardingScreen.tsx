import * as React from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Check, CheckCircle2, Crown, Droplets, Flower2, Hand, Scissors, Sparkles, Store } from 'lucide-react-native';
import { CATEGORY_GROUPS } from '../../config/constants';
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

export function OnboardingScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const user = useAuthStore((s) => s.user);
  const mode = useAuthStore((s) => s.mode);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const setInterests = useCustomerStore((s) => s.setInterests);
  const currentInterests = useCustomerStore((s) => s.interests);

  const [step, setStep] = React.useState(0);
  const [displayName, setDisplayName] = React.useState(user?.name ?? '');
  const [selected, setSelected] = React.useState<string[]>(currentInterests.length ? currentInterests : ['nails', 'hair']);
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
      ? mode === 'artist'
        ? 'Set Up Your Business'
        : 'Personalize Your Profile'
      : step === 1
        ? mode === 'artist'
          ? 'Your Studio Specialties'
          : 'Choose Your Preferences'
        : 'Your Veloria Pass is Ready';
  const stepSub =
    step === 0
      ? mode === 'artist'
        ? 'Tell us about your studio and display identity.'
        : 'Confirm your name for bookings, receipts, and concierge updates.'
      : step === 1
        ? 'We curate salons, specialists, and packages tailored to your style.'
        : 'Discover top-rated salons, manage bookings live, and check out seamlessly.';

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: tokens.bg }} behavior={KEYBOARD_BEHAVIOR}>
      <FocusStatusBar style="auto" />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.wrap,
          {
            paddingTop: layout.screenTopPadding + 10,
            paddingBottom: layout.bottomSafePadding + 28,
            paddingHorizontal: layout.horizontalPadding,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer maxWidth={layout.formMaxWidth}>
          <View style={styles.centerTop}>
            <View style={[styles.topCircleIcon, { backgroundColor: tokens.tintB }]}>
              {mode === 'artist' ? (
                <Store size={26} color={tokens.accent} />
              ) : (
                <Sparkles size={26} color={tokens.accent} />
              )}
            </View>
            <Text style={[styles.heroTitle, { color: tokens.fg }]}>{stepTitle}</Text>
            <Text style={[styles.heroSub, { color: tokens.mutedFg }]}>{stepSub}</Text>
          </View>

          <StepProgressBar
            total={3}
            current={step}
            labels={['Profile', mode === 'artist' ? 'Specialties' : 'Preferences', 'Pass']}
            style={{ marginBottom: 22 }}
          />

          {step === 0 ? (
            <FadeInView key="onb-0">
              <GradCard style={{ marginBottom: 14, borderRadius: 22, padding: 18 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Avatar name={resolvedName} size={48} />
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={{ color: '#FFE8F1', fontSize: 10.5, fontWeight: '800', letterSpacing: 1.2 }}>
                      {mode === 'artist' ? 'VELORIA PRO STUDIO' : 'VELORIA GUEST CARD'}
                    </Text>
                    <Text style={{ color: '#FFFFFF', fontSize: 19, fontWeight: '800', marginTop: 2 }} numberOfLines={1}>
                      {resolvedName}
                    </Text>
                  </View>
                </View>
              </GradCard>

              <Card tone="elevated" style={{ borderRadius: 22 }}>
                <TextField
                  label="Display Name"
                  value={displayName}
                  onChangeText={setDisplayName}
                  placeholder="Your full name"
                />
                <PrimaryButton title="Continue" icon="ArrowRight" onPress={() => setStep(1)} />
              </Card>
            </FadeInView>
          ) : null}

          {step === 1 ? (
            <FadeInView key="onb-1">
              <View style={styles.selectionHead}>
                <Text style={{ fontSize: 12.5, fontWeight: '700', color: tokens.mutedFg }}>Choose 1 or more rituals</Text>
                <View style={[styles.countChip, { backgroundColor: tokens.tintA }]}>
                  <Text style={{ fontSize: 11.5, fontWeight: '800', color: tokens.primary }}>{selected.length} selected</Text>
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
                          backgroundColor: active ? tokens.tintB : tokens.card,
                          borderColor: active ? tokens.accent : tokens.border,
                        },
                      ]}
                    >
                      <View style={styles.catCardTop}>
                        <View
                          style={[
                            styles.catIconWell,
                            { backgroundColor: active ? tokens.accent : tokens.tintA },
                          ]}
                        >
                          <Icon size={18} color={active ? '#FFFFFF' : tokens.primary} />
                        </View>
                        <View
                          style={[
                            styles.checkCircle,
                            {
                              backgroundColor: active ? tokens.accent : 'transparent',
                              borderColor: active ? tokens.accent : tokens.border,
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
                <PrimaryButton title="Continue" icon="ArrowRight" onPress={() => setStep(2)} style={{ flex: 1 }} />
              </View>
            </FadeInView>
          ) : null}

          {step === 2 ? (
            <FadeInView key="onb-2">
              <GradCard style={{ borderRadius: 24, padding: 22, marginBottom: 18 }}>
                <View style={styles.passTopRow}>
                  <View style={styles.passBadge}>
                    <Crown size={12} color="#E6B454" />
                    <Text style={{ color: '#FFFFFF', fontSize: 10.5, fontWeight: '800', letterSpacing: 1.2 }}>
                      {mode === 'artist' ? 'VELORIA PRO STUDIO' : 'VELORIA MEMBER'}
                    </Text>
                  </View>
                  <CheckCircle2 size={22} color="#FFFFFF" />
                </View>

                <Text style={{ color: '#FFFFFF', fontSize: 24, fontWeight: '800', marginTop: 18 }}>
                  Welcome, {resolvedName}
                </Text>
                <Text style={{ color: 'rgba(255,255,255,0.88)', fontSize: 13.5, marginTop: 6, lineHeight: 20 }}>
                  {mode === 'artist'
                    ? 'Your studio console, booking calendar, and walk-in queue are ready.'
                    : 'Start exploring curated salons, services, and instant booking slots.'}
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
                <PrimaryButton title="Enter VELORIA" onPress={handleFinish} loading={saving} style={{ flex: 1.4 }} />
              </View>
            </FadeInView>
          ) : null}
        </ResponsiveContainer>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingBottom: 36 },
  centerTop: { alignItems: 'center', marginBottom: 18 },
  topCircleIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  heroTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.4, textAlign: 'center' },
  heroSub: { fontSize: 14, marginTop: 6, lineHeight: 20, textAlign: 'center' },
  selectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  countChip: { paddingHorizontal: 11, paddingVertical: 4, borderRadius: 999 },
  cardsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 18 },
  catCard: { borderRadius: 18, borderWidth: 1.5, padding: 14 },
  catCardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  catIconWell: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  checkCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  catTitle: { fontSize: 14.5, fontWeight: '800', letterSpacing: -0.2 },
  catDesc: { fontSize: 11.5, marginTop: 3, lineHeight: 16 },
  btnPair: { flexDirection: 'row', gap: 10 },
  passTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  passBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  summaryPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 18 },
  summaryPillDark: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
});
