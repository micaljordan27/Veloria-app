import * as React from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Check, CheckCircle2, Droplets, Flower2, Hand, Scissors, Sparkles } from 'lucide-react-native';
import { CATEGORY_GROUPS } from '../../config/constants';
import { useAuthStore, useCustomerStore, useUiStore } from '../../store';
import { useTheme } from '../../components/theme/ThemeProvider';
import { Card, FadeInView, FocusStatusBar, OutlineButton, PressableScale, PrimaryButton, ResponsiveContainer, StepProgressBar, TextField } from '../../components/ui';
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

  const stepTitle =
    step === 0
      ? 'How should we address you?'
      : step === 1
        ? mode === 'artist'
          ? 'Your core service categories'
          : 'What services do you love?'
        : "You're all set!";
  const stepSub =
    step === 0
      ? 'Personalize your VELORIA bookings, digital receipts, and concierge profile.'
      : step === 1
        ? 'We tailor curated studios, packages, and recommendations around your preferences.'
        : 'Explore nearby studios, manage live queues, and enjoy seamless checkout.';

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
          <View style={styles.editorialHeader}>
            <View style={styles.topStepBar}>
              <View style={[styles.stepPill, { backgroundColor: tokens.tintA, borderColor: tokens.border }]}>
                <Sparkles size={13} color={tokens.primary} />
                <Text style={[styles.stepPillTxt, { color: tokens.primary }]}>STEP 0{step + 1} / 03</Text>
              </View>
              <Text style={[styles.watermarkNum, { color: tokens.tintB }]}>0{step + 1}</Text>
            </View>
            <Text style={[styles.heroTitle, { color: tokens.fg }]}>{stepTitle}</Text>
            <Text style={[styles.heroSub, { color: tokens.mutedFg }]}>{stepSub}</Text>
          </View>

          <StepProgressBar
            total={3}
            current={step}
            labels={['Profile', mode === 'artist' ? 'Specialties' : 'Preferences', 'Ready']}
            style={{ marginBottom: 18 }}
          />

          {step === 0 && (
            <FadeInView key="onb-0">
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
          )}

          {step === 1 && (
            <FadeInView key="onb-1">
              <View style={styles.cardsGrid}>
                {CATEGORY_GROUPS.filter((g) => g.key !== 'all').map((g) => {
                  const active = selected.includes(g.key);
                  const meta = GROUP_META[g.key] ?? { desc: 'Curated treatments', Icon: Sparkles };
                  const Icon = meta.Icon;
                  return (
                    <PressableScale
                      key={g.key}
                      onPress={() => toggleGroup(g.key)}
                      style={[
                        styles.catCard,
                        {
                          width: layout.isCompact ? '100%' : '48%',
                          backgroundColor: active ? tokens.tintA : tokens.card,
                          borderColor: active ? tokens.primary : tokens.border,
                        },
                      ]}
                    >
                      <View style={styles.catCardTop}>
                        <View
                          style={[
                            styles.catIconWell,
                            { backgroundColor: active ? tokens.primary : tokens.muted },
                          ]}
                        >
                          <Icon size={18} color={active ? tokens.primaryFg : tokens.primary} />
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
                          {active && <Check size={12} color={tokens.primaryFg} strokeWidth={3} />}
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
          )}

          {step === 2 && (
            <FadeInView key="onb-2">
              <Card tone="elevated" style={{ alignItems: 'center', paddingVertical: 24, borderRadius: 24 }}>
                <View style={[styles.readyHalo, { backgroundColor: tokens.tintA, borderColor: tokens.border }]}>
                  <CheckCircle2 size={38} color={tokens.primary} />
                </View>
                <Text style={[styles.readyTitle, { color: tokens.fg }]}>Welcome, {displayName || user?.name || 'Guest'}</Text>
                <Text style={[styles.readySub, { color: tokens.mutedFg }]}>
                  {mode === 'artist'
                    ? 'Your studio workspace is ready to receive bookings.'
                    : 'Start discovering curated studios and specialists around you.'}
                </Text>
                {selected.length > 0 && (
                  <View style={styles.summaryPills}>
                    {selected.map((k) => {
                      const label = CATEGORY_GROUPS.find((c) => c.key === k)?.label ?? k;
                      return (
                        <View key={k} style={[styles.summaryPill, { backgroundColor: tokens.muted, borderColor: tokens.border }]}>
                          <Text style={[styles.summaryPillTxt, { color: tokens.fg }]}>{label}</Text>
                        </View>
                      );
                    })}
                  </View>
                )}
                <View style={[styles.btnPair, { alignSelf: 'stretch', marginTop: 22 }]}>
                  <OutlineButton title="Back" onPress={() => setStep(1)} style={{ flex: 1 }} />
                  <PrimaryButton title="Enter VELORIA" onPress={handleFinish} loading={saving} style={{ flex: 1 }} />
                </View>
              </Card>
            </FadeInView>
          )}
        </ResponsiveContainer>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingBottom: 36 },
  editorialHeader: { marginBottom: 16 },
  topStepBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  stepPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1 },
  stepPillTxt: { fontSize: 10, fontWeight: '800', letterSpacing: 1.1 },
  watermarkNum: { fontSize: 28, fontWeight: '800', letterSpacing: -1 },
  heroTitle: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5, lineHeight: 32 },
  heroSub: { fontSize: 13, marginTop: 6, lineHeight: 20 },
  cardsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 18 },
  catCard: {
    borderRadius: 18,
    borderWidth: 1.5,
    padding: 14,
  },
  catCardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  catIconWell: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  checkCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  catTitle: { fontSize: 14, fontWeight: '800', letterSpacing: -0.2 },
  catDesc: { fontSize: 11, marginTop: 3, lineHeight: 15 },
  btnPair: { flexDirection: 'row', gap: 10 },
  readyHalo: { width: 76, height: 76, borderRadius: 38, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  readyTitle: { fontSize: 21, fontWeight: '800', marginTop: 14, letterSpacing: -0.3 },
  readySub: { fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 20, paddingHorizontal: 12 },
  summaryPills: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, marginTop: 16 },
  summaryPill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1 },
  summaryPillTxt: { fontSize: 11, fontWeight: '700' },
});
