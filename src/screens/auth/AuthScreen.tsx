import * as React from 'react';
import {
  Animated,
  Image,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  Lock,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  Scissors,
  Search,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from 'lucide-react-native';
import { BRAND } from '../../config/brand';
import { TYPE } from '../../config/theme';
import { getCountry, isValidNationalPhone, listActiveCountries } from '../../config/countries';
import { useAuthStore, useUiStore } from '../../store';
import { useTheme } from '../../components/theme/ThemeProvider';
import {
  BottomSheet,
  Card,
  FadeInView,
  FocusStatusBar,
  ListRow,
  PressableScale,
  PrimaryButton,
  ResponsiveContainer,
  useReduceMotion,
} from '../../components/ui';
import { KEYBOARD_BEHAVIOR, useHardwareBack, useResponsiveLayout } from '../../hooks/responsive';

export function AuthScreen() {
  const { tokens, isDark } = useTheme();
  const layout = useResponsiveLayout();
  const reduceMotion = useReduceMotion();

  const countryCode = useAuthStore((s) => s.countryCode);
  const setAnonCountry = useAuthStore((s) => s.setAnonCountry);
  const requestOtp = useAuthStore((s) => s.authRequestOtp);
  const verify = useAuthStore((s) => s.authVerify);
  const setIntroSeen = useUiStore((s) => s.setIntroSeen);

  const cfg = getCountry(countryCode);
  const activeCountries = listActiveCountries();

  const [countrySheetOpen, setCountrySheetOpen] = React.useState(false);
  const [countryQuery, setCountryQuery] = React.useState('');
  const [channel, setChannel] = React.useState<'sms' | 'email'>('sms');
  const [role, setRole] = React.useState<'CUSTOMER' | 'ARTIST'>('CUSTOMER');
  const [showProfileFields, setShowProfileFields] = React.useState(false);
  const [phoneDigits, setPhoneDigits] = React.useState('');
  const [phoneFocused, setPhoneFocused] = React.useState(false);
  const [email, setEmail] = React.useState('');
  const [emailFocused, setEmailFocused] = React.useState(false);
  const [name, setName] = React.useState('');
  const [nameFocused, setNameFocused] = React.useState(false);
  const [businessName, setBusinessName] = React.useState('');
  const [bizFocused, setBizFocused] = React.useState(false);
  const [otp, setOtp] = React.useState('');
  const [step, setStep] = React.useState<'input' | 'otp'>('input');
  const [debugCode, setDebugCode] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [resendSec, setResendSec] = React.useState(0);

  const otpRef = React.useRef<React.ComponentRef<typeof TextInput>>(null);
  const cursorOpacity = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (step !== 'otp' || reduceMotion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(cursorOpacity, { toValue: 0.12, duration: 520, useNativeDriver: true }),
        Animated.timing(cursorOpacity, { toValue: 1, duration: 520, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [cursorOpacity, reduceMotion, step]);

  React.useEffect(() => {
    if (resendSec <= 0) return;
    const id = setTimeout(() => setResendSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(id);
  }, [resendSec]);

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
        useUiStore.getState().toast(`Enter a valid ${cfg.phone.digits}-digit ${cfg.name} number`, 'error');
        return;
      }
      setBusy(true);
      try {
        const res = await requestOtp({ channel: 'sms', phone: `${cfg.phone.dialCode}${clean}` });
        setDebugCode(res.debugCode ?? null);
        if (res.debugCode) setOtp(res.debugCode.slice(0, 6));
        setStep('otp');
        setResendSec(30);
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
        if (res.debugCode) setOtp(res.debugCode.slice(0, 6));
        setStep('otp');
        setResendSec(30);
        useUiStore.getState().toast('Email verification code sent', 'info');
      } catch (e) {
        useUiStore.getState().toast(e instanceof Error ? e.message : 'Failed to send code', 'error');
      } finally {
        setBusy(false);
      }
    }
  };

  const handleVerify = async () => {
    const cleanOtp = otp.replace(/\D/g, '').slice(0, 6);
    if (cleanOtp.length < 4) {
      useUiStore.getState().toast('Enter the verification code', 'error');
      return;
    }
    setBusy(true);
    try {
      const cleanPhone = phoneDigits.replace(/\D/g, '');
      await verify({
        channel,
        otp: cleanOtp,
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

  const filteredCountries = React.useMemo(() => {
    const q = countryQuery.trim().toLowerCase();
    if (!q) return activeCountries;
    return activeCountries.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.phone.dialCode.toLowerCase().includes(q),
    );
  }, [activeCountries, countryQuery]);

  const destinationLabel =
    channel === 'sms' ? `${cfg.phone.dialCode} ${phoneDigits.trim()}` : email.trim().toLowerCase();

  return (
    <LinearGradient
      colors={isDark ? ['#0F0F14', '#171622', '#221330'] : ['#FFFAF5', '#FFF5F8', '#F4EEFF']}
      start={{ x: 0.15, y: 0 }}
      end={{ x: 0.85, y: 0.85 }}
      style={{ flex: 1 }}
    >
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={KEYBOARD_BEHAVIOR}>
        <FocusStatusBar style={isDark ? 'light' : 'dark'} />

        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            {
              paddingTop: Math.max(layout.insets.top + 8, 18),
              paddingBottom: layout.bottomSafePadding + 28,
              paddingHorizontal: layout.horizontalPadding,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ResponsiveContainer maxWidth={layout.formMaxWidth} style={{ flex: 1, justifyContent: 'space-between' }}>
            <View>
              {/* Stitch top bar: back button (on OTP), centered subtle wordmark, tour link */}
              <View style={styles.topActionRow}>
                {step === 'otp' ? (
                  <PressableScale
                    accessibilityLabel="Back to sign in details"
                    onPress={() => setStep('input')}
                    style={[
                      styles.iconBackBtn,
                      {
                        backgroundColor: tokens.card,
                        borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.06)',
                      },
                    ]}
                  >
                    <ArrowLeft size={18} color={tokens.fg} />
                  </PressableScale>
                ) : (
                  <View style={styles.topLeftMark}>
                    <Image source={require('../../../assets/logo-mark.png')} style={styles.miniLogo} resizeMode="contain" />
                  </View>
                )}

                <Text style={[styles.headerBrandTxt, { color: isDark ? '#E9D5FF' : tokens.primary }]}>
                  {BRAND.name}
                </Text>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="View onboarding tour"
                  onPress={() => setIntroSeen(false)}
                  hitSlop={10}
                  style={styles.tourLinkBtn}
                >
                  <Text style={[styles.tourLinkTxt, { color: tokens.accent }]}>Tour</Text>
                </Pressable>
              </View>

              {step === 'input' ? (
                <FadeInView key="auth-stitch-input" offsetY={6}>
                  <View style={styles.headerCopyBlock}>
                    <Text
                      style={[
                        styles.title,
                        {
                          color: tokens.fg,
                          fontSize: layout.isCompact ? 27 : 31,
                          lineHeight: layout.isCompact ? 34 : 38,
                        },
                      ]}
                    >
                      Sign in to {BRAND.name}
                    </Text>
                    <Text style={[styles.subtitle, { color: tokens.mutedFg }]}>
                      Enter your mobile number or email to receive a one-time verification code.
                    </Text>
                  </View>

                  {/* Stitch segmented pill toggle: Phone | Email */}
                  <View style={[styles.segmentedTrack, { backgroundColor: isDark ? tokens.muted : '#EEE5FF' }]}>
                    {[
                      { key: 'sms' as const, label: 'Phone' },
                      { key: 'email' as const, label: 'Email' },
                    ].map((tab) => {
                      const active = channel === tab.key;
                      return (
                        <PressableScale
                          key={tab.key}
                          accessibilityLabel={`Sign in with ${tab.label}`}
                          onPress={() => {
                            setChannel(tab.key);
                            setStep('input');
                          }}
                          scaleTo={0.975}
                          style={[
                            styles.segmentedPill,
                            active && {
                              backgroundColor: tokens.card,
                              shadowColor: '#0F0F14',
                              shadowOpacity: 0.08,
                              shadowRadius: 10,
                              shadowOffset: { width: 0, height: 3 },
                              elevation: 2,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.segmentedPillTxt,
                              {
                                color: active ? tokens.primary : isDark ? '#C4B5FD' : '#5B4D70',
                                fontWeight: active ? '800' : '600',
                              },
                            ]}
                          >
                            {tab.label}
                          </Text>
                        </PressableScale>
                      );
                    })}
                  </View>

                  {/* Elevated 24px white verification card */}
                  <Card
                    tone="elevated"
                    style={{
                      borderRadius: 24,
                      borderWidth: 1,
                      padding: 20,
                      backgroundColor: tokens.card,
                      borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
                      shadowColor: '#0F0F14',
                      shadowOpacity: 0.06,
                      shadowRadius: 24,
                      shadowOffset: { width: 0, height: 8 },
                      elevation: 4,
                    }}
                  >
                    {/* Compact Role selector chips */}
                    <View style={styles.roleRow}>
                      {[
                        { key: 'CUSTOMER' as const, label: 'Client', Icon: User },
                        { key: 'ARTIST' as const, label: 'Artist Pro', Icon: Scissors },
                      ].map((opt) => {
                        const active = role === opt.key;
                        const IconComp = opt.Icon;
                        return (
                          <PressableScale
                            key={opt.key}
                            accessibilityLabel={`Continue as ${opt.label}`}
                            onPress={() => setRole(opt.key)}
                            style={[
                              styles.roleChip,
                              {
                                backgroundColor: active ? (isDark ? tokens.tintA : '#EEE5FF') : tokens.bg,
                                borderColor: active ? tokens.primary : tokens.border,
                              },
                            ]}
                          >
                            <IconComp size={14} color={active ? tokens.primary : tokens.mutedFg} />
                            <Text
                              style={[
                                styles.roleChipTxt,
                                { color: active ? tokens.primary : tokens.mutedFg },
                              ]}
                            >
                              {opt.label}
                            </Text>
                          </PressableScale>
                        );
                      })}
                    </View>

                    <View style={styles.formBlock}>
                      {channel === 'sms' ? (
                        <View
                          style={[
                            styles.inputShell,
                            {
                              backgroundColor: tokens.bg,
                              borderColor: phoneFocused ? tokens.primary : tokens.border,
                              borderWidth: phoneFocused ? 1.75 : 1,
                            },
                          ]}
                        >
                          <PressableScale
                            accessibilityLabel={`Country dial code ${cfg.name} (${cfg.phone.dialCode}). Tap to change.`}
                            onPress={() => setCountrySheetOpen(true)}
                            style={styles.dialPrefixBtn}
                          >
                            <Text style={styles.dialFlag}>{cfg.flag}</Text>
                            <Text style={[styles.dialCodeTxt, TYPE.tabular, { color: tokens.fg }]}>
                              {cfg.phone.dialCode}
                            </Text>
                            <ChevronDown size={14} color={tokens.mutedFg} />
                          </PressableScale>

                          <View style={[styles.floatingDivider, { backgroundColor: tokens.border }]} />

                          <TextInput
                            value={phoneDigits}
                            onChangeText={setPhoneDigits}
                            onFocus={() => setPhoneFocused(true)}
                            onBlur={() => setPhoneFocused(false)}
                            keyboardType="phone-pad"
                            placeholder={cfg.phone.example}
                            placeholderTextColor={tokens.mutedFg}
                            maxLength={cfg.phone.digits + 2}
                            style={[styles.textInput, TYPE.tabular, { color: tokens.fg }]}
                          />

                          {phoneDigits.length > 0 ? (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel="Clear mobile number"
                              onPress={() => setPhoneDigits('')}
                              hitSlop={10}
                              style={[styles.clearCircle, { backgroundColor: tokens.tintA }]}
                            >
                              <X size={12} color={tokens.primary} />
                            </Pressable>
                          ) : null}
                        </View>
                      ) : (
                        <View
                          style={[
                            styles.inputShell,
                            {
                              backgroundColor: tokens.bg,
                              borderColor: emailFocused ? tokens.primary : tokens.border,
                              borderWidth: emailFocused ? 1.75 : 1,
                              paddingLeft: 14,
                            },
                          ]}
                        >
                          <Mail size={16} color={emailFocused ? tokens.primary : tokens.mutedFg} />
                          <TextInput
                            value={email}
                            onChangeText={setEmail}
                            onFocus={() => setEmailFocused(true)}
                            onBlur={() => setEmailFocused(false)}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            placeholder="you@example.com"
                            placeholderTextColor={tokens.mutedFg}
                            style={[styles.textInput, { color: tokens.fg }]}
                          />
                          {email.length > 0 ? (
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel="Clear email address"
                              onPress={() => setEmail('')}
                              hitSlop={10}
                              style={[styles.clearCircle, { backgroundColor: tokens.tintA }]}
                            >
                              <X size={12} color={tokens.primary} />
                            </Pressable>
                          ) : null}
                        </View>
                      )}

                      <Pressable
                        accessibilityRole="button"
                        onPress={() => setShowProfileFields((v) => !v)}
                        hitSlop={8}
                        style={styles.disclosureRow}
                      >
                        {showProfileFields ? (
                          <ChevronUp size={15} color={tokens.primary} />
                        ) : (
                          <Plus size={15} color={tokens.primary} />
                        )}
                        <Text style={[styles.disclosureTxt, { color: tokens.mutedFg }]}>
                          New to VELORIA? Add {role === 'ARTIST' ? 'name & studio title' : 'your name'} (optional)
                        </Text>
                      </Pressable>

                      {showProfileFields ? (
                        <FadeInView offsetY={4} style={styles.extraFieldsStack}>
                          <View
                            style={[
                              styles.inputShell,
                              {
                                backgroundColor: tokens.bg,
                                borderColor: nameFocused ? tokens.primary : tokens.border,
                                borderWidth: nameFocused ? 1.75 : 1,
                                paddingLeft: 14,
                              },
                            ]}
                          >
                            <User size={16} color={nameFocused ? tokens.primary : tokens.mutedFg} />
                            <TextInput
                              value={name}
                              onChangeText={setName}
                              onFocus={() => setNameFocused(true)}
                              onBlur={() => setNameFocused(false)}
                              placeholder="Full name"
                              placeholderTextColor={tokens.mutedFg}
                              style={[styles.textInput, { color: tokens.fg }]}
                            />
                          </View>

                          {role === 'ARTIST' ? (
                            <View
                              style={[
                                styles.inputShell,
                                {
                                  backgroundColor: tokens.bg,
                                  borderColor: bizFocused ? tokens.primary : tokens.border,
                                  borderWidth: bizFocused ? 1.75 : 1,
                                  paddingLeft: 14,
                                },
                              ]}
                            >
                              <Scissors size={16} color={bizFocused ? tokens.primary : tokens.mutedFg} />
                              <TextInput
                                value={businessName}
                                onChangeText={setBusinessName}
                                onFocus={() => setBizFocused(true)}
                                onBlur={() => setBizFocused(false)}
                                placeholder="Studio or salon name"
                                placeholderTextColor={tokens.mutedFg}
                                style={[styles.textInput, { color: tokens.fg }]}
                              />
                            </View>
                          ) : null}
                        </FadeInView>
                      ) : null}

                      <PrimaryButton
                        title="Send Verification Code"
                        icon="ArrowRight"
                        onPress={handleSendOtp}
                        loading={busy}
                        style={{ marginTop: 6 }}
                      />
                    </View>
                  </Card>

                  {/* Demo quick-fill pills */}
                  <View style={styles.demoBlock}>
                    <View style={styles.orLineRow}>
                      <View style={[styles.orLine, { backgroundColor: tokens.border }]} />
                      <Text style={[styles.demoEyebrow, { color: tokens.mutedFg }]}>quick demo access</Text>
                      <View style={[styles.orLine, { backgroundColor: tokens.border }]} />
                    </View>
                    <View style={styles.demoLinksRow}>
                      <PressableScale
                        accessibilityLabel="Fill Guest Demo credentials"
                        onPress={() => fillDemo('CUSTOMER', cfg.code === 'IN' ? '9812345001' : '501234567')}
                        style={[
                          styles.demoPill,
                          {
                            backgroundColor: tokens.card,
                            borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.06)',
                          },
                        ]}
                      >
                        <User size={14} color={tokens.primary} />
                        <Text style={[styles.demoPillTxt, { color: tokens.fg }]}>Client Demo</Text>
                      </PressableScale>
                      <PressableScale
                        accessibilityLabel="Fill Artist Studio Demo credentials"
                        onPress={() => fillDemo('ARTIST', cfg.code === 'IN' ? '9820011001' : '502234567')}
                        style={[
                          styles.demoPill,
                          {
                            backgroundColor: tokens.card,
                            borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.06)',
                          },
                        ]}
                      >
                        <Scissors size={14} color={tokens.accent} />
                        <Text style={[styles.demoPillTxt, { color: tokens.fg }]}>Artist Demo</Text>
                      </PressableScale>
                    </View>
                  </View>
                </FadeInView>
              ) : (
                <FadeInView key="auth-stitch-otp" offsetY={6}>
                  <View style={styles.headerCopyBlock}>
                    <View style={[styles.otpShieldCircle, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' }]}>
                      <ShieldCheck size={28} color={tokens.primary} />
                    </View>
                    <Text
                      style={[
                        styles.title,
                        {
                          color: tokens.fg,
                          fontSize: layout.isCompact ? 26 : 30,
                          lineHeight: layout.isCompact ? 33 : 37,
                        },
                      ]}
                    >
                      Enter verification code
                    </Text>
                    <Text style={[styles.subtitle, { color: tokens.mutedFg }]}>
                      We sent a 6-digit code to
                    </Text>

                    <PressableScale
                      accessibilityLabel={`Edit destination ${destinationLabel}`}
                      onPress={() => setStep('input')}
                      style={[
                        styles.destPillBtn,
                        {
                          backgroundColor: tokens.card,
                          borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.06)',
                        },
                      ]}
                    >
                      {channel === 'sms' ? (
                        <Lock size={13} color={tokens.primary} />
                      ) : (
                        <Mail size={13} color={tokens.primary} />
                      )}
                      <Text style={[styles.destInlineValue, TYPE.tabular, { color: tokens.fg }]} numberOfLines={1}>
                        {destinationLabel}
                      </Text>
                      <View style={[styles.destEditTag, { backgroundColor: tokens.tintA }]}>
                        <Pencil size={10} color={tokens.primary} />
                        <Text style={[styles.destEditTxt, { color: tokens.primary }]}>Edit</Text>
                      </View>
                    </PressableScale>
                  </View>

                  <Card
                    tone="elevated"
                    style={{
                      borderRadius: 24,
                      borderWidth: 1,
                      padding: 20,
                      backgroundColor: tokens.card,
                      borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
                      shadowColor: '#0F0F14',
                      shadowOpacity: 0.06,
                      shadowRadius: 24,
                      shadowOffset: { width: 0, height: 8 },
                      elevation: 4,
                    }}
                  >
                    {debugCode ? (
                      <PressableScale
                        accessibilityLabel={`Fill development code ${debugCode}`}
                        onPress={() => setOtp(debugCode.slice(0, 6))}
                        style={[styles.debugBanner, { backgroundColor: tokens.tintA, borderColor: tokens.border }]}
                      >
                        <Sparkles size={14} color={tokens.primary} />
                        <Text style={{ fontSize: 12.5, color: tokens.primary, fontWeight: '800', flex: 1 }}>
                          Dev Code: {debugCode}
                        </Text>
                        <Text style={{ fontSize: 11.5, color: tokens.accent, fontWeight: '800' }}>Tap to fill</Text>
                      </PressableScale>
                    ) : null}

                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="6 digit verification code input"
                      onPress={() => otpRef.current?.focus()}
                      style={styles.otpBoxesRow}
                    >
                      {Array.from({ length: 6 }, (_, i) => {
                        const ch = otp[i] ?? '';
                        const isActive = otp.length === i || (otp.length === 6 && i === 5);
                        return (
                          <View
                            key={i}
                            style={[
                              styles.otpCell,
                              {
                                backgroundColor: ch ? (isDark ? tokens.tintA : '#FAF5FF') : tokens.bg,
                                borderColor: isActive ? tokens.primary : ch ? tokens.accent : tokens.border,
                                borderWidth: isActive ? 2 : 1.25,
                              },
                            ]}
                          >
                            {ch ? (
                              <Text style={[styles.otpDigit, TYPE.tabular, { color: tokens.fg }]}>{ch}</Text>
                            ) : isActive ? (
                              <Animated.View
                                style={[
                                  styles.otpCursor,
                                  { backgroundColor: tokens.primary, opacity: cursorOpacity },
                                ]}
                              />
                            ) : (
                              <View style={[styles.otpDotEmpty, { backgroundColor: tokens.border }]} />
                            )}
                          </View>
                        );
                      })}
                      <TextInput
                        ref={otpRef}
                        value={otp}
                        onChangeText={(txt) => setOtp(txt.replace(/\D/g, '').slice(0, 6))}
                        keyboardType="number-pad"
                        maxLength={6}
                        autoFocus
                        caretHidden
                        style={styles.hiddenOtpInput}
                      />
                    </Pressable>

                    <View style={styles.resendRow}>
                      <Text style={[styles.resendHelperTxt, { color: tokens.mutedFg }]}>
                        {resendSec > 0
                          ? `Resend code in 0:${String(resendSec).padStart(2, '0')}`
                          : "Didn't receive the code?"}
                      </Text>
                      {resendSec === 0 ? (
                        <PressableScale
                          disabled={busy}
                          onPress={handleSendOtp}
                          style={styles.resendInlineBtn}
                        >
                          <RefreshCw size={13} color={tokens.primary} />
                          <Text style={[styles.resendInlineTxt, { color: tokens.primary }]}>Resend</Text>
                        </PressableScale>
                      ) : null}
                    </View>

                    <PrimaryButton
                      title="Verify & Continue"
                      icon="Check"
                      disabled={otp.length < 4}
                      onPress={handleVerify}
                      loading={busy}
                    />
                  </Card>
                </FadeInView>
              )}
            </View>

            <View style={styles.securityFooter}>
              <Lock size={12} color={tokens.goldInk} />
              <Text style={[styles.securityFooterTxt, { color: tokens.mutedFg }]}>
                Secured with hardware-backed session tokens. By continuing you agree to Terms & Privacy Policy.
              </Text>
            </View>
          </ResponsiveContainer>
        </ScrollView>

        <BottomSheet
          visible={countrySheetOpen}
          onClose={() => {
            setCountrySheetOpen(false);
            setCountryQuery('');
          }}
          title="Country Dial Code"
        >
          <View style={[styles.sheetSearchBar, { backgroundColor: tokens.muted, borderColor: tokens.border }]}>
            <Search size={15} color={tokens.mutedFg} />
            <TextInput
              value={countryQuery}
              onChangeText={setCountryQuery}
              placeholder="Search country or +code"
              placeholderTextColor={tokens.mutedFg}
              style={[styles.sheetSearchInput, { color: tokens.fg }]}
            />
            {countryQuery.length > 0 ? (
              <Pressable onPress={() => setCountryQuery('')} hitSlop={8}>
                <X size={14} color={tokens.mutedFg} />
              </Pressable>
            ) : null}
          </View>

          <View style={[styles.countryListBox, { borderColor: tokens.border, backgroundColor: tokens.card }]}>
            {filteredCountries.map((c, idx) => {
              const selected = c.code === cfg.code;
              return (
                <ListRow
                  key={c.code}
                  divider={idx > 0}
                  leading={<Text style={{ fontSize: 22 }}>{c.flag}</Text>}
                  title={c.name}
                  subtitle={`${c.currency.code} · ${c.defaultCity}`}
                  right={
                    <View style={styles.dialRightGroup}>
                      <Text style={[styles.dialChipTxt, TYPE.tabular, { color: tokens.fg }]}>{c.phone.dialCode}</Text>
                      {selected ? (
                        <View style={[styles.countryCheck, { backgroundColor: tokens.primary }]}>
                          <Check size={12} color="#FFFFFF" strokeWidth={3} />
                        </View>
                      ) : null}
                    </View>
                  }
                  onPress={() => {
                    setAnonCountry(c.code);
                    setCountrySheetOpen(false);
                    setCountryQuery('');
                  }}
                />
              );
            })}
          </View>
        </BottomSheet>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1 },
  topActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    minHeight: 42,
  },
  iconBackBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topLeftMark: {
    width: 40,
    height: 40,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  miniLogo: { width: 30, height: 30 },
  headerBrandTxt: {
    fontSize: 13.5,
    fontWeight: '800',
    letterSpacing: 3,
  },
  tourLinkBtn: {
    minWidth: 40,
    minHeight: 38,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  tourLinkTxt: { fontSize: 13.5, fontWeight: '700', includeFontPadding: false },
  headerCopyBlock: { alignItems: 'center', marginBottom: 22 },
  otpShieldCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  title: { fontWeight: '800', letterSpacing: -0.6, textAlign: 'center' },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
    textAlign: 'center',
    maxWidth: 320,
  },
  segmentedTrack: {
    flexDirection: 'row',
    borderRadius: 999,
    padding: 4,
    marginBottom: 16,
  },
  segmentedPill: {
    flex: 1,
    minHeight: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentedPillTxt: { fontSize: 14, includeFontPadding: false },
  authCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.06,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  roleRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  roleChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    minHeight: 40,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  roleChipTxt: { fontSize: 12.5, fontWeight: '800', includeFontPadding: false },
  formBlock: { gap: 12 },
  inputShell: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    minHeight: 54,
    paddingRight: 12,
  },
  dialPrefixBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    minHeight: 54,
  },
  dialFlag: { fontSize: 17 },
  dialCodeTxt: { fontSize: 14.5, fontWeight: '800', includeFontPadding: false },
  floatingDivider: { width: 1, height: 22 },
  textInput: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '600',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  clearCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disclosureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    minHeight: 36,
    paddingHorizontal: 2,
  },
  disclosureTxt: { fontSize: 12.5, fontWeight: '600', includeFontPadding: false, flex: 1 },
  extraFieldsStack: { gap: 10 },
  demoBlock: { marginTop: 22, gap: 12 },
  orLineRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  orLine: { flex: 1, height: StyleSheet.hairlineWidth },
  demoEyebrow: { fontSize: 11.5, fontWeight: '600', letterSpacing: 0.4 },
  demoLinksRow: { flexDirection: 'row', gap: 10 },
  demoPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    minHeight: 46,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
  },
  demoPillTxt: { fontSize: 13, fontWeight: '700', includeFontPadding: false },
  destPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 40,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: '100%',
  },
  destInlineValue: { fontSize: 13.5, fontWeight: '800', flexShrink: 1, includeFontPadding: false },
  destEditTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  destEditTxt: { fontSize: 11, fontWeight: '800', includeFontPadding: false },
  debugBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
  },
  otpBoxesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 16,
    position: 'relative',
  },
  otpCell: {
    flex: 1,
    height: 58,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpDigit: { fontSize: 22, fontWeight: '800', includeFontPadding: false },
  otpCursor: { width: 2, height: 22, borderRadius: 1 },
  otpDotEmpty: { width: 6, height: 6, borderRadius: 3 },
  hiddenOtpInput: { position: 'absolute', opacity: 0.02, width: '100%', height: '100%' },
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 18,
    minHeight: 28,
  },
  resendHelperTxt: { fontSize: 13, fontWeight: '500' },
  resendInlineBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  resendInlineTxt: { fontSize: 13, fontWeight: '800' },
  securityFooter: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 6,
    marginTop: 24,
    paddingHorizontal: 12,
  },
  securityFooterTxt: {
    fontSize: 11.5,
    lineHeight: 16,
    textAlign: 'center',
    flexShrink: 1,
  },
  sheetSearchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    minHeight: 44,
    marginBottom: 12,
  },
  sheetSearchInput: { flex: 1, fontSize: 14, fontWeight: '600', paddingVertical: 8 },
  countryListBox: { borderRadius: 18, borderWidth: 1, overflow: 'hidden' },
  dialRightGroup: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dialChipTxt: { fontSize: 14, fontWeight: '800' },
  countryCheck: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
});
