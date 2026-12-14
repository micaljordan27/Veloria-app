import * as React from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CheckCircle2, Sparkles } from 'lucide-react-native';
import { CATEGORY_GROUPS } from '../../config/constants';
import { useAuthStore, useCustomerStore, useUiStore } from '../../store';
import { useTheme } from '../../components/theme/ThemeProvider';
import { Card, Chip, FadeInView, FocusStatusBar, GradCard, OutlineButton, PrimaryButton, ResponsiveContainer, StepProgressBar, TextField } from '../../components/ui';
import { KEYBOARD_BEHAVIOR, useHardwareBack, useResponsiveLayout } from '../../hooks/responsive';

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

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: tokens.bg }} behavior={KEYBOARD_BEHAVIOR}>
      <FocusStatusBar style="auto" />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.wrap,
          {
            paddingTop: layout.screenTopPadding + 6,
            paddingBottom: layout.bottomSafePadding + 24,
            paddingHorizontal: layout.horizontalPadding,
          },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer maxWidth={layout.formMaxWidth}>
          <GradCard>
        <View style={styles.stepRow}>
          <Sparkles size={18} color="#F2E2B8" />
          <Text style={styles.stepTxt}>STEP {step + 1} OF 3</Text>
        </View>
        <Text style={styles.heroTitle}>
          {step === 0
            ? 'How should we address you?'
            : step === 1
              ? mode === 'artist'
                ? 'Your core service categories'
                : 'What services do you love?'
              : "You're all set!"}
        </Text>
        <Text style={styles.heroSub}>
          {step === 0
            ? 'Personalize your VELORIA bookings, digital receipts, and concierge profile.'
            : step === 1
              ? 'We tailor curated studios, packages, and recommendations around your preferences.'
              : 'Explore nearby studios, manage live queues, and enjoy seamless checkout.'}
        </Text>
      </GradCard>

      <Card style={{ marginTop: 18 }}>
        <StepProgressBar
          total={3}
          current={step}
          labels={['Display Name', mode === 'artist' ? 'Service Categories' : 'Preferences', 'Ready']}
          style={{ marginBottom: 16 }}
        />
        {step === 0 && (
          <FadeInView key="onb-0">
            <TextField
              label="Display Name"
              value={displayName}
              onChangeText={setDisplayName}
              placeholder="Your full name"
            />
            <PrimaryButton title="Next Step" onPress={() => setStep(1)} />
          </FadeInView>
        )}

        {step === 1 && (
          <FadeInView key="onb-1">
            <View style={styles.chips}>
              {CATEGORY_GROUPS.filter((g) => g.key !== 'all').map((g) => (
                <Chip
                  key={g.key}
                  label={g.label}
                  active={selected.includes(g.key)}
                  onPress={() => toggleGroup(g.key)}
                />
              ))}
            </View>
            <View style={styles.btnPair}>
              <OutlineButton title="Back" onPress={() => setStep(0)} style={{ flex: 1 }} />
              <PrimaryButton title="Next Step" onPress={() => setStep(2)} style={{ flex: 1 }} />
            </View>
          </FadeInView>
        )}

        {step === 2 && (
          <FadeInView key="onb-2" style={{ alignItems: 'center', paddingVertical: 12 }}>
            <CheckCircle2 size={48} color={tokens.primary} />
            <Text style={[styles.readyTitle, { color: tokens.fg }]}>Welcome, {displayName || user?.name || 'Guest'}</Text>
            <Text style={[styles.readySub, { color: tokens.mutedFg }]}>
              {mode === 'artist' ? 'Your studio workspace is ready to receive bookings.' : 'Start discovering top artists around you.'}
            </Text>
            <View style={[styles.btnPair, { alignSelf: 'stretch', marginTop: 18 }]}>
              <OutlineButton title="Back" onPress={() => setStep(1)} style={{ flex: 1 }} />
              <PrimaryButton title="Enter VELORIA" onPress={handleFinish} loading={saving} style={{ flex: 1 }} />
            </View>
          </FadeInView>
        )}
          </Card>
        </ResponsiveContainer>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingBottom: 36 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  stepTxt: { color: '#F2E2B8', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  heroTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
  heroSub: { color: 'rgba(255,255,255,0.82)', fontSize: 13, marginTop: 6, lineHeight: 19 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 },
  btnPair: { flexDirection: 'row', gap: 10 },
  readyTitle: { fontSize: 19, fontWeight: '800', marginTop: 12 },
  readySub: { fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 19 },
});
