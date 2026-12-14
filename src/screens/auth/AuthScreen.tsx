import * as React from 'react';
import { Image, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Sparkles } from 'lucide-react-native';
import { BRAND } from '../../config/brand';
import { getCountry, isValidNationalPhone, listActiveCountries } from '../../config/countries';
import { useAuthStore, useUiStore } from '../../store';
import { useTheme } from '../../components/theme/ThemeProvider';
import { Card, Chip, FadeInView, FocusStatusBar, OutlineButton, PrimaryButton, ResponsiveContainer, SegmentedControl, TextField } from '../../components/ui';
import { KEYBOARD_BEHAVIOR, useHardwareBack, useResponsiveLayout } from '../../hooks/responsive';

const SLIDES = [
  {
    title: 'Beauty & Wellness, Curated',
    sub: 'Book top nail artists, hair stylists, barbers & skincare experts near you.',
  },
  {
    title: 'Salon, Doorstep or Live Queue',
    sub: 'Reserve timed appointments, schedule home visits, or join live walk-in queues.',
  },
  {
    title: 'Rewards & Beauty Marketplace',
    sub: 'Earn studio loyalty points, join VIP memberships, and shop salon-grade care.',
  },
];

export function AuthScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const countryCode = useAuthStore((s) => s.countryCode);
  const setAnonCountry = useAuthStore((s) => s.setAnonCountry);
  const requestOtp = useAuthStore((s) => s.authRequestOtp);
  const verify = useAuthStore((s) => s.authVerify);

  const cfg = getCountry(countryCode);
  const activeCountries = listActiveCountries();

  const [slideIdx, setSlideIdx] = React.useState(0);
  const [channel, setChannel] = React.useState<'sms' | 'email'>('sms');
  const [role, setRole] = React.useState<'CUSTOMER' | 'ARTIST'>('CUSTOMER');
  const [phoneDigits, setPhoneDigits] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [name, setName] = React.useState('');
  const [businessName, setBusinessName] = React.useState('');
  const [otp, setOtp] = React.useState('');
  const [step, setStep] = React.useState<'input' | 'otp'>('input');
  const [debugCode, setDebugCode] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  useHardwareBack(
    React.useCallback(() => {
      if (step === 'otp') {
        setStep('input');
        return true;
      }
      return false;
    }, [step]),
    step === 'otp',
  );

  const handleSendOtp = async () => {
    if (channel === 'sms') {
      const clean = phoneDigits.replace(/\D/g, '');
      if (!isValidNationalPhone(clean, cfg)) {
        useUiStore.getState().toast(`Enter a valid ${cfg.phone.digits}-digit ${cfg.name} mobile number`, 'error');
        return;
      }
      setBusy(true);
      try {
        const res = await requestOtp({ channel: 'sms', phone: `${cfg.phone.dialCode}${clean}` });
        setDebugCode(res.debugCode ?? null);
        if (res.debugCode) setOtp(res.debugCode);
        setStep('otp');
        useUiStore.getState().toast('Verification code sent', 'info');
      } catch (e) {
        useUiStore.getState().toast(e instanceof Error ? e.message : 'Failed to send code', 'error');
      } finally {
        setBusy(false);
      }
    } else {
      if (!email.includes('@')) {
        useUiStore.getState().toast('Enter a valid email address', 'error');
        return;
      }
      setBusy(true);
      try {
        const res = await requestOtp({ channel: 'email', email: email.trim().toLowerCase() });
        setDebugCode(res.debugCode ?? null);
        if (res.debugCode) setOtp(res.debugCode);
        setStep('otp');
        useUiStore.getState().toast('Email verification code sent', 'info');
      } catch (e) {
        useUiStore.getState().toast(e instanceof Error ? e.message : 'Failed to send code', 'error');
      } finally {
        setBusy(false);
      }
    }
  };

  const handleVerify = async () => {
    if (otp.trim().length < 4) {
      useUiStore.getState().toast('Enter the 6-digit verification code', 'error');
      return;
    }
    setBusy(true);
    try {
      const cleanPhone = phoneDigits.replace(/\D/g, '');
      await verify({
        channel,
        otp: otp.trim(),
        ...(channel === 'sms' ? { phone: `${cfg.phone.dialCode}${cleanPhone}` } : { email: email.trim().toLowerCase() }),
        role,
        ...(name.trim() ? { name: name.trim() } : {}),
        ...(role === 'ARTIST' && businessName.trim() ? { businessName: businessName.trim() } : {}),
        regCountry: cfg.code,
      });
      useUiStore.getState().toast('Welcome to VELORIA', 'success');
    } catch (e) {
      useUiStore.getState().toast(e instanceof Error ? e.message : 'Invalid verification code', 'error');
    } finally {
      setBusy(false);
    }
  };

  const fillDemo = (targetRole: 'CUSTOMER' | 'ARTIST', demoPhone: string) => {
    setRole(targetRole);
    setChannel('sms');
    setPhoneDigits(demoPhone);
    setStep('input');
    setOtp('');
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: tokens.bg }} behavior={KEYBOARD_BEHAVIOR}>
      <FocusStatusBar style="light" />
      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: layout.bottomSafePadding + 24 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={[tokens.deep2, tokens.deep, tokens.plum]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.hero,
            {
              paddingTop: Math.max(layout.insets.top + 18, 48),
              paddingHorizontal: layout.horizontalPadding + 4,
            },
          ]}
        >
          <ResponsiveContainer maxWidth={layout.formMaxWidth}>
            <View style={styles.heroHeader}>
              <View style={styles.brandLockup}>
                <View style={styles.logoHalo}>
                  <Image source={require('../../../assets/logo-mark.png')} style={styles.logo} resizeMode="contain" />
                </View>
                <View>
                  <Text style={styles.heroBrand}>{BRAND.name}</Text>
                  <Text style={styles.heroTagline}>Curated Beauty & Atelier Care</Text>
                </View>
              </View>
              <View style={styles.regionBadge}>
                <Text style={styles.regionBadgeTxt}>
                  {cfg.flag} {cfg.phone.dialCode}
                </Text>
              </View>
            </View>

            <Text style={styles.heroEyebrow}>ATELIER CONCIERGE</Text>
            <Text style={styles.heroTitle}>{SLIDES[slideIdx].title}</Text>
            <Text style={styles.heroSub}>{SLIDES[slideIdx].sub}</Text>

            <View style={styles.dotsRow}>
              {SLIDES.map((_, i) => (
                <Pressable
                  key={i}
                  onPress={() => setSlideIdx(i)}
                  hitSlop={8}
                  style={[styles.dot, i === slideIdx && styles.dotActive]}
                />
              ))}
            </View>
          </ResponsiveContainer>
        </LinearGradient>

        <View
          style={[
            styles.sheetWrap,
            {
              backgroundColor: tokens.bg,
              borderColor: tokens.border,
            },
          ]}
        >
          <ResponsiveContainer maxWidth={layout.formMaxWidth} style={[styles.body, { paddingHorizontal: layout.horizontalPadding }]}>
            <View style={styles.countryHeaderRow}>
              <Text style={[styles.countryLabel, { color: tokens.mutedFg }]}>REGION & DIAL CODE</Text>
              <Text style={[styles.countryCurrent, { color: tokens.primary }]}>{cfg.name}</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              style={{ marginBottom: 16, marginHorizontal: -layout.horizontalPadding }}
              contentContainerStyle={{ paddingHorizontal: layout.horizontalPadding, gap: 8 }}
            >
              {activeCountries.map((c) => (
                <Chip
                  key={c.code}
                  label={`${c.flag} ${c.name} (${c.phone.dialCode})`}
                  active={c.code === cfg.code}
                  onPress={() => setAnonCountry(c.code)}
                />
              ))}
            </ScrollView>

            <Card tone="elevated" style={{ borderRadius: 22 }}>
              <SegmentedControl
                options={[
                  { key: 'CUSTOMER', label: 'Customer' },
                  { key: 'ARTIST', label: 'Artist / Studio' },
                ]}
                value={role}
                onChange={(v) => setRole(v)}
                style={{ marginBottom: 14 }}
              />

              <View style={[styles.channelSwitch, { borderBottomColor: tokens.border }]}>
                {(['sms', 'email'] as const).map((ch) => {
                  const active = channel === ch;
                  return (
                    <Pressable
                      key={ch}
                      onPress={() => {
                        setChannel(ch);
                        setStep('input');
                      }}
                      style={[
                        styles.channelTab,
                        active && { borderBottomColor: tokens.primary, borderBottomWidth: 2 },
                      ]}
                    >
                      <Text style={[styles.channelTabTxt, { color: active ? tokens.primary : tokens.mutedFg }]}>
                        {ch === 'sms' ? 'Mobile OTP' : 'Email OTP'}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {step === 'input' ? (
                <FadeInView key="auth-input">
                  {channel === 'sms' ? (
                    <TextField
                      label={`Phone Number (${cfg.phone.dialCode})`}
                      value={phoneDigits}
                      onChangeText={setPhoneDigits}
                      keyboardType="phone-pad"
                      placeholder={cfg.phone.example}
                      maxLength={cfg.phone.digits + 2}
                    />
                  ) : (
                    <TextField
                      label="Email Address"
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      placeholder="you@example.com"
                    />
                  )}
                  <TextField label="Full Name (for new accounts)" value={name} onChangeText={setName} placeholder="Your name" />
                  {role === 'ARTIST' && (
                    <TextField
                      label="Studio / Salon Name"
                      value={businessName}
                      onChangeText={setBusinessName}
                      placeholder="e.g. Atelier Luxe Salon"
                    />
                  )}
                  <PrimaryButton title="Continue with OTP" icon="ArrowRight" onPress={handleSendOtp} loading={busy} />
                </FadeInView>
              ) : (
                <FadeInView key="auth-otp">
                  {debugCode ? (
                    <View style={[styles.debugBanner, { backgroundColor: tokens.tintA, borderColor: tokens.border }]}>
                      <Sparkles size={14} color={tokens.primary} />
                      <Text style={{ fontSize: 12, color: tokens.primary, fontWeight: '700' }}>
                        Dev Verification Code: {debugCode}
                      </Text>
                    </View>
                  ) : null}
                  <TextField
                    label="6-Digit Verification Code"
                    value={otp}
                    onChangeText={setOtp}
                    keyboardType="number-pad"
                    placeholder="Enter OTP"
                    maxLength={6}
                  />
                  <PrimaryButton title="Verify & Sign In" onPress={handleVerify} loading={busy} />
                  <OutlineButton title="Change Number / Email" onPress={() => setStep('input')} style={{ marginTop: 10 }} />
                </FadeInView>
              )}
            </Card>

            <Card tone="subtle" style={{ marginTop: 16 }}>
              <View style={styles.demoHeader}>
                <Text style={[styles.demoTitle, { color: tokens.mutedFg }]}>INSTANT PREVIEW · {cfg.name}</Text>
                <Text style={[styles.demoHint, { color: tokens.mutedFg }]}>Pre-filled OTP access</Text>
              </View>
              <View style={styles.demoRow}>
                <OutlineButton
                  title="Customer Demo"
                  onPress={() => fillDemo('CUSTOMER', cfg.code === 'IN' ? '9812345001' : '501234567')}
                  style={{ flex: 1 }}
                />
                <OutlineButton
                  title="Artist Demo"
                  onPress={() => fillDemo('ARTIST', cfg.code === 'IN' ? '9820011001' : '502234567')}
                  style={{ flex: 1 }}
                />
              </View>
            </Card>
          </ResponsiveContainer>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: 36 },
  hero: { paddingBottom: 46 },
  heroHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  brandLockup: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  logoHalo: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(242,226,184,0.28)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { width: 24, height: 24 },
  heroBrand: { color: '#FFFFFF', fontSize: 17, fontWeight: '800', letterSpacing: 4 },
  heroTagline: { color: 'rgba(255,255,255,0.68)', fontSize: 11, fontWeight: '500', marginTop: 2 },
  regionBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  regionBadgeTxt: { color: '#F2E2B8', fontSize: 11, fontWeight: '700' },
  heroEyebrow: { color: '#F2E2B8', fontSize: 10, fontWeight: '800', letterSpacing: 1.6, marginBottom: 6 },
  heroTitle: { color: '#FFFFFF', fontSize: 26, fontWeight: '800', lineHeight: 32, letterSpacing: -0.4 },
  heroSub: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 7, lineHeight: 20 },
  dotsRow: { flexDirection: 'row', gap: 6, marginTop: 18 },
  dot: { width: 8, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.28)' },
  dotActive: { width: 24, backgroundColor: '#F2E2B8' },
  sheetWrap: {
    marginTop: -24,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingTop: 20,
  },
  body: { paddingBottom: 16 },
  countryHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  countryLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 1.1 },
  countryCurrent: { fontSize: 12, fontWeight: '700' },
  channelSwitch: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginBottom: 16,
  },
  channelTab: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  channelTabTxt: { fontSize: 13, fontWeight: '700' },
  debugBanner: { flexDirection: 'row', alignItems: 'center', gap: 7, padding: 10, borderRadius: 12, borderWidth: 1, marginBottom: 12 },
  demoHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  demoTitle: { fontSize: 10, fontWeight: '800', letterSpacing: 0.9 },
  demoHint: { fontSize: 11, fontWeight: '500' },
  demoRow: { flexDirection: 'row', gap: 10 },
});
