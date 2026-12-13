import * as React from 'react';
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Mail, Phone, Sparkles, Store, User } from 'lucide-react-native';
import { BRAND } from '../../config/brand';
import { getCountry, isValidNationalPhone, listActiveCountries } from '../../config/countries';
import { useAuthStore, useUiStore } from '../../store';
import { useTheme } from '../../components/theme/ThemeProvider';
import { Card, Chip, FocusStatusBar, OutlineButton, PrimaryButton, ResponsiveContainer, TextField } from '../../components/ui';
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
          colors={[tokens.deep, tokens.plum, tokens.accent]}
          style={[
            styles.hero,
            {
              paddingTop: Math.max(layout.insets.top + 16, 44),
              paddingHorizontal: layout.horizontalPadding + 4,
            },
          ]}
        >
          <ResponsiveContainer maxWidth={layout.formMaxWidth}>
            <View style={styles.heroHeader}>
              <Image source={require('../../../assets/logo-mark.png')} style={styles.logo} resizeMode="contain" />
              <Text style={styles.heroBrand}>{BRAND.name}</Text>
            </View>
            <Text style={styles.heroTitle}>{SLIDES[slideIdx].title}</Text>
            <Text style={styles.heroSub}>{SLIDES[slideIdx].sub}</Text>
            <View style={styles.dotsRow}>
              {SLIDES.map((_, i) => (
                <Pressable key={i} onPress={() => setSlideIdx(i)} style={[styles.dot, i === slideIdx && styles.dotActive]} />
              ))}
            </View>
          </ResponsiveContainer>
        </LinearGradient>

        <ResponsiveContainer maxWidth={layout.formMaxWidth} style={[styles.body, { paddingHorizontal: layout.horizontalPadding }]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            style={{ marginBottom: 14, marginHorizontal: -layout.horizontalPadding }}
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

          <Card>
            <View style={styles.roleRow}>
              <Pressable
                onPress={() => setRole('CUSTOMER')}
                style={[
                  styles.roleTab,
                  { backgroundColor: role === 'CUSTOMER' ? tokens.tintA : tokens.muted, borderColor: role === 'CUSTOMER' ? tokens.primary : tokens.border },
                ]}
              >
                <User size={15} color={role === 'CUSTOMER' ? tokens.primary : tokens.mutedFg} />
                <Text style={[styles.roleTxt, { color: role === 'CUSTOMER' ? tokens.primary : tokens.mutedFg }]}>Customer</Text>
              </Pressable>
              <Pressable
                onPress={() => setRole('ARTIST')}
                style={[
                  styles.roleTab,
                  { backgroundColor: role === 'ARTIST' ? tokens.tintA : tokens.muted, borderColor: role === 'ARTIST' ? tokens.primary : tokens.border },
                ]}
              >
                <Store size={15} color={role === 'ARTIST' ? tokens.primary : tokens.mutedFg} />
                <Text style={[styles.roleTxt, { color: role === 'ARTIST' ? tokens.primary : tokens.mutedFg }]}>Artist / Studio</Text>
              </Pressable>
            </View>

            <View style={styles.channelRow}>
              <Pressable onPress={() => { setChannel('sms'); setStep('input'); }} style={styles.channelBtn}>
                <Phone size={14} color={channel === 'sms' ? tokens.primary : tokens.mutedFg} />
                <Text style={[styles.channelTxt, { color: channel === 'sms' ? tokens.primary : tokens.mutedFg }]}>Mobile OTP</Text>
              </Pressable>
              <Pressable onPress={() => { setChannel('email'); setStep('input'); }} style={styles.channelBtn}>
                <Mail size={14} color={channel === 'email' ? tokens.primary : tokens.mutedFg} />
                <Text style={[styles.channelTxt, { color: channel === 'email' ? tokens.primary : tokens.mutedFg }]}>Email OTP</Text>
              </Pressable>
            </View>

            {step === 'input' ? (
              <View>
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
              </View>
            ) : (
              <View>
                {debugCode ? (
                  <View style={[styles.debugBanner, { backgroundColor: tokens.tintA }]}>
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
              </View>
            )}
          </Card>

          <Card style={{ marginTop: 14 }}>
            <Text style={[styles.demoTitle, { color: tokens.mutedFg }]}>Quick Demo Accounts ({cfg.name})</Text>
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
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: 36 },
  hero: { paddingBottom: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  heroHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  logo: { width: 32, height: 32 },
  heroBrand: { color: '#FFFFFF', fontSize: 18, fontWeight: '800', letterSpacing: 4 },
  heroTitle: { color: '#FFFFFF', fontSize: 24, fontWeight: '800', lineHeight: 30 },
  heroSub: { color: 'rgba(255,255,255,0.84)', fontSize: 13, marginTop: 6, lineHeight: 19 },
  dotsRow: { flexDirection: 'row', gap: 6, marginTop: 16 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.35)' },
  dotActive: { width: 22, backgroundColor: '#F2E2B8' },
  body: { padding: 16 },
  roleRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  roleTab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 12, borderWidth: 1 },
  roleTxt: { fontSize: 13, fontWeight: '700' },
  channelRow: { flexDirection: 'row', gap: 16, marginBottom: 14, paddingHorizontal: 2 },
  channelBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  channelTxt: { fontSize: 12, fontWeight: '700' },
  debugBanner: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 10, borderRadius: 10, marginBottom: 12 },
  demoTitle: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 },
  demoRow: { flexDirection: 'row', gap: 10 },
});
