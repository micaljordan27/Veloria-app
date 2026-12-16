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
      colors={isDark ? ['#0F0F14', '#1F1F2E'] : ['#FFFAF5', '#FFE8F1']}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.8, y: 0.6 }}
      style={{ flex: 1 }}
    >
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={KEYBOARD_BEHAVIOR}>
        <FocusStatusBar style={isDark ? 'light' : 'dark'} />

        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            {
              paddingTop: Math.max(layout.insets.top + 8, 18),
              paddingBottom: layout.bottomSafePadding + 24,
              paddingHorizontal: layout.horizontalPadding,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ResponsiveContainer maxWidth={layout.formMaxWidth} style={{ flex: 1, justifyContent: 'space-between' }}>
            <View>
              <View style={styles.topActionRow}>
                {step === 'otp' ? (
                  <PressableScale
                    accessibilityLabel="Back to sign in details"
                    onPress={() => setStep('input')}
                    style={[styles.otpTopBackPill, { backgroundColor: tokens.card, borderColor: tokens.border }]}
                  >
                    <ArrowLeft size={15} color={tokens.primary} />
                    <Text style={[styles.otpTopBackTxt, { color: tokens.fg }]}>Back</Text>
                  </PressableScale>
                ) : (
                  <View />
                )}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="View onboarding tour"
                  onPress={() => setIntroSeen(false)}
                  hitSlop={10}
                  style={styles.tourLinkBtn}
                >
                  <Text style={[styles.tourLinkTxt, { color: tokens.accent }]}>App Tour</Text>
                </Pressable>
              </View>

              {step === 'input' ? (
                <FadeInView key="auth-complete-input" offsetY={6}>
                  <View style={styles.centeredBrand}>
                    <View style={[styles.logoHalo, { backgroundColor: isDark ? tokens.card : '#FFFFFF', borderColor: tokens.border }]}>
                      <Image source={require('../../../assets/logo-mark.png')} style={styles.emblemLogo} resizeMode="contain" />
                    </View>
                    <Text
                      style={[
                        styles.title,
                        {
                          color: tokens.fg,
                          fontSize: layout.isCompact ? 26 : 30,
                          lineHeight: layout.isCompact ? 32 : 36,
                        },
                      ]}
                    >
                      Welcome Back
                    </Text>
                    <Text style={[styles.subtitle, { color: tokens.mutedFg }]}>
                      Sign in to your Veloria account
                    </Text>
                  </View>

                  <Card tone="elevated" style={{ borderRadius: 26, padding: 18 }}>
                    <View style={[styles.roleCapsule, { backgroundColor: tokens.tintA }]}>
                      {[
                        { key: 'CUSTOMER' as const, label: 'Beauty Guest', Icon: User },
                        { key: 'ARTIST' as const, label: 'Artist & Studio', Icon: Scissors },
                      ].map((opt) => {
                        const active = role === opt.key;
                        const IconComp = opt.Icon;
                        return (
                          <PressableScale
                            key={opt.key}
                            accessibilityLabel={`Continue as ${opt.label}`}
                            onPress={() => setRole(opt.key)}
                            scaleTo={0.975}
                            style={[
                              styles.roleChip,
                              active && {
                                backgroundColor: tokens.card,
                                borderColor: tokens.border,
                              },
                            ]}
                          >
                            <IconComp size={15} color={active ? tokens.accent : tokens.mutedFg} />
                            <Text
                              style={[
                                styles.roleChipTxt,
                                { color: active ? tokens.fg : tokens.mutedFg, fontWeight: active ? '800' : '600' },
                              ]}
                              numberOfLines={1}
                            >
                              {opt.label}
                            </Text>
                          </PressableScale>
                        );
                      })}
                    </View>

                    <View style={[styles.underlineTabs, { borderBottomColor: tokens.border }]}>
                      {[
                        { key: 'sms' as const, label: 'Mobile OTP' },
                        { key: 'email' as const, label: 'Email OTP' },
                      ].map((tab) => {
                        const active = channel === tab.key;
                        return (
                          <Pressable
                            key={tab.key}
                            accessibilityRole="tab"
                            accessibilityState={active ? { selected: true } : {}}
                            onPress={() => {
                              setChannel(tab.key);
                              setStep('input');
                            }}
                            style={styles.underlineTabBtn}
                          >
                            <Text
                              style={[
                                styles.underlineTabTxt,
                                { color: active ? tokens.fg : tokens.mutedFg, fontWeight: active ? '800' : '600' },
                              ]}
                            >
                              {tab.label}
                            </Text>
                            <View
                              style={[
                                styles.underlineIndicator,
                                { backgroundColor: active ? tokens.accent : 'transparent' },
                              ]}
                            />
                          </Pressable>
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
                              borderColor: phoneFocused ? tokens.accent : tokens.border,
                              borderWidth: phoneFocused ? 1.5 : 1,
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
                              borderColor: emailFocused ? tokens.accent : tokens.border,
                              borderWidth: emailFocused ? 1.5 : 1,
                              paddingLeft: 14,
                            },
                          ]}
                        >
                          <Mail size={16} color={emailFocused ? tokens.accent : tokens.mutedFg} />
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
                          <ChevronUp size={15} color={tokens.accent} />
                        ) : (
                          <Plus size={15} color={tokens.accent} />
                        )}
                        <Text style={[styles.disclosureTxt, { color: tokens.mutedFg }]}>
                          New to Veloria? Add {role === 'ARTIST' ? 'name & studio title' : 'your name'} (optional)
                        </Text>
                      </Pressable>

                      {showProfileFields ? (
                        <FadeInView offsetY={4} style={styles.extraFieldsStack}>
                          <View
                            style={[
                              styles.inputShell,
                              {
                                backgroundColor: tokens.bg,
                                borderColor: nameFocused ? tokens.accent : tokens.border,
                                borderWidth: nameFocused ? 1.5 : 1,
                                paddingLeft: 14,
                              },
                            ]}
                          >
                            <User size={16} color={nameFocused ? tokens.accent : tokens.mutedFg} />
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
                                  borderColor: bizFocused ? tokens.accent : tokens.border,
                                  borderWidth: bizFocused ? 1.5 : 1,
                                  paddingLeft: 14,
                                },
                              ]}
                            >
                              <Scissors size={16} color={bizFocused ? tokens.accent : tokens.mutedFg} />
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
                        title="Sign In"
                        icon="ArrowRight"
                        onPress={handleSendOtp}
                        loading={busy}
                        style={{ marginTop: 4 }}
                      />

                      <View style={styles.trustRow}>
                        <Lock size={13} color={tokens.goldInk} />
                        <Text style={[styles.trustTxt, { color: tokens.mutedFg }]}>
                          Passwordless encrypted verification
                        </Text>
                      </View>
                    </View>
                  </Card>
                </FadeInView>
              ) : (
                <FadeInView key="auth-complete-otp" offsetY={6}>
                  <View style={styles.centeredBrand}>
                    <LinearGradient
                      colors={[tokens.cta1, tokens.cta3]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.otpHaloRing}
                    >
                      <View style={[styles.otpHaloInner, { backgroundColor: isDark ? tokens.card : '#FFFFFF' }]}>
                        <ShieldCheck size={28} color={tokens.accent} />
                      </View>
                    </LinearGradient>

                    <View style={[styles.otpEyebrowPill, { backgroundColor: tokens.tintA }]}>
                      <Text style={[styles.otpStepLabel, { color: tokens.primary }]}>TWO-STEP SECURITY</Text>
                    </View>

                    <Text
                      style={[
                        styles.title,
                        {
                          color: tokens.fg,
                          fontSize: layout.isCompact ? 25 : 29,
                          lineHeight: layout.isCompact ? 31 : 35,
                        },
                      ]}
                    >
                      Verify Your Account
                    </Text>
                    <Text style={[styles.subtitle, { color: tokens.mutedFg }]}>
                      Enter the 6-digit verification code sent to
                    </Text>

                    <PressableScale
                      accessibilityLabel={`Edit destination ${destinationLabel}`}
                      onPress={() => setStep('input')}
                      style={[styles.destPillBtn, { backgroundColor: tokens.card, borderColor: tokens.border }]}
                    >
                      <View style={[styles.destIconWell, { backgroundColor: tokens.tintB }]}>
                        {channel === 'sms' ? (
                          <Lock size={12} color={tokens.accent} />
                        ) : (
                          <Mail size={12} color={tokens.accent} />
                        )}
                      </View>
                      <Text style={[styles.destInlineValue, TYPE.tabular, { color: tokens.fg }]} numberOfLines={1}>
                        {destinationLabel}
                      </Text>
                      <View style={[styles.destEditTag, { backgroundColor: tokens.tintA }]}>
                        <Pencil size={10} color={tokens.primary} />
                        <Text style={[styles.destEditTxt, { color: tokens.primary }]}>Edit</Text>
                      </View>
                    </PressableScale>
                  </View>

                  <Card tone="elevated" style={{ borderRadius: 26, padding: 20 }}>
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

                    <View style={styles.otpMetaHeader}>
                      <Text style={[styles.otpDigitsLbl, { color: tokens.mutedFg }]}>
                        {otp.length}/6 digits entered
                      </Text>
                      {otp.length > 0 ? (
                        <Pressable
                          accessibilityRole="button"
                          onPress={() => {
                            setOtp('');
                            otpRef.current?.focus();
                          }}
                          hitSlop={8}
                        >
                          <Text style={{ fontSize: 12, fontWeight: '700', color: tokens.accent }}>Clear</Text>
                        </Pressable>
                      ) : null}
                    </View>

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
                                backgroundColor: ch ? tokens.tintB : tokens.bg,
                                borderColor: isActive ? tokens.accent : ch ? tokens.primary : tokens.border,
                                borderWidth: isActive ? 2 : 1.5,
                              },
                            ]}
                          >
                            {ch ? (
                              <Text style={[styles.otpDigit, TYPE.tabular, { color: tokens.fg }]}>{ch}</Text>
                            ) : isActive ? (
                              <Animated.View style={[styles.otpCursor, { backgroundColor: tokens.accent, opacity: cursorOpacity }]} />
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

                    <PrimaryButton
                      title="Verify & Continue"
                      icon="Check"
                      disabled={otp.length < 4}
                      onPress={handleVerify}
                      loading={busy}
                    />

                    <View style={[styles.resendDock, { borderTopColor: tokens.border }]}>
                      <Text style={{ fontSize: 12, color: tokens.mutedFg, fontWeight: '500', marginBottom: 8 }}>
                        Didn&apos;t receive the code?
                      </Text>
                      <PressableScale
                        disabled={resendSec > 0 || busy}
                        onPress={handleSendOtp}
                        style={[
                          styles.resendPillBtn,
                          {
                            backgroundColor: resendSec > 0 ? tokens.tintA : tokens.tintB,
                            opacity: busy ? 0.6 : 1,
                          },
                        ]}
                      >
                        <RefreshCw size={13} color={resendSec > 0 ? tokens.primary : tokens.accent} />
                        <Text
                          style={{
                            fontSize: 12.5,
                            fontWeight: '800',
                            color: resendSec > 0 ? tokens.primary : tokens.accent,
                            includeFontPadding: false,
                          }}
                        >
                          {resendSec > 0
                            ? `Resend available in 0:${String(resendSec).padStart(2, '0')}`
                            : 'Resend Verification Code'}
                        </Text>
                      </PressableScale>
                    </View>
                  </Card>
                </FadeInView>
              )}
            </View>

            {step === 'input' ? (
              <View style={styles.demoFooter}>
                <View style={styles.orLineRow}>
                  <View style={[styles.orLine, { backgroundColor: tokens.border }]} />
                  <Text style={[styles.demoEyebrow, { color: tokens.mutedFg }]}>or continue with</Text>
                  <View style={[styles.orLine, { backgroundColor: tokens.border }]} />
                </View>
                <View style={styles.demoLinksRow}>
                  <PressableScale
                    accessibilityLabel="Fill Guest Demo credentials"
                    onPress={() => fillDemo('CUSTOMER', cfg.code === 'IN' ? '9812345001' : '501234567')}
                    style={[styles.demoPill, { backgroundColor: tokens.card, borderColor: tokens.border }]}
                  >
                    <User size={14} color={tokens.primary} />
                    <Text style={[styles.demoPillTxt, { color: tokens.fg }]}>Guest Demo</Text>
                  </PressableScale>
                  <PressableScale
                    accessibilityLabel="Fill Artist Studio Demo credentials"
                    onPress={() => fillDemo('ARTIST', cfg.code === 'IN' ? '9820011001' : '502234567')}
                    style={[styles.demoPill, { backgroundColor: tokens.card, borderColor: tokens.border }]}
                  >
                    <Scissors size={14} color={tokens.accent} />
                    <Text style={[styles.demoPillTxt, { color: tokens.fg }]}>Artist Demo</Text>
                  </PressableScale>
                </View>
              </View>
            ) : null}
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
                        <View style={[styles.countryCheck, { backgroundColor: tokens.accent }]}>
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
    marginBottom: 4,
  },
  tourLinkBtn: { minHeight: 38, justifyContent: 'center', paddingHorizontal: 4 },
  tourLinkTxt: { fontSize: 13.5, fontWeight: '700', includeFontPadding: false },
  centeredBrand: { alignItems: 'center', marginBottom: 18 },
  logoHalo: {
    width: 82,
    height: 82,
    borderRadius: 28,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emblemLogo: { width: 58, height: 58 },
  title: { fontWeight: '800', letterSpacing: -0.5, textAlign: 'center' },
  subtitle: { fontSize: 14, lineHeight: 20, marginTop: 4, textAlign: 'center' },
  roleCapsule: {
    flexDirection: 'row',
    borderRadius: 999,
    padding: 4,
    gap: 4,
    marginBottom: 16,
  },
  roleChip: {
    flex: 1,
    minHeight: 42,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'transparent',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 10,
  },
  roleChipTxt: { fontSize: 13, includeFontPadding: false, flexShrink: 1 },
  underlineTabs: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 24,
    marginBottom: 16,
    justifyContent: 'center',
  },
  underlineTabBtn: {
    minHeight: 40,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  underlineTabTxt: { fontSize: 14, paddingBottom: 10 },
  underlineIndicator: { width: '100%', height: 2.5, borderRadius: 2 },
  formBlock: { gap: 12 },
  inputShell: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 15,
    minHeight: 52,
    paddingRight: 12,
  },
  dialPrefixBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    minHeight: 52,
  },
  dialFlag: { fontSize: 16 },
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
  trustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 4,
  },
  trustTxt: { fontSize: 12, fontWeight: '600' },
  demoFooter: {
    marginTop: 22,
    gap: 12,
  },
  orLineRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  orLine: { flex: 1, height: StyleSheet.hairlineWidth },
  demoEyebrow: { fontSize: 12, fontWeight: '600' },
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
  demoPillTxt: { fontSize: 13, fontWeight: '700', includeFontPadding: false, flexShrink: 1 },
  otpTopBackPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    minHeight: 36,
    borderRadius: 999,
    borderWidth: 1,
  },
  otpTopBackTxt: { fontSize: 12.5, fontWeight: '700', includeFontPadding: false },
  otpHaloRing: {
    width: 72,
    height: 72,
    borderRadius: 26,
    padding: 2.5,
    marginBottom: 12,
  },
  otpHaloInner: {
    flex: 1,
    borderRadius: 23.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpEyebrowPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 10,
  },
  otpStepLabel: { fontSize: 10.5, fontWeight: '800', letterSpacing: 1.3, includeFontPadding: false },
  destPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
    paddingLeft: 8,
    paddingRight: 10,
    paddingVertical: 7,
    minHeight: 40,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: '100%',
  },
  destIconWell: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  destInlineValue: { fontSize: 13.5, fontWeight: '800', flexShrink: 1, includeFontPadding: false },
  destEditTag: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999 },
  destEditTxt: { fontSize: 11, fontWeight: '800', includeFontPadding: false },
  otpMetaHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  otpDigitsLbl: { fontSize: 12, fontWeight: '700' },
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
    marginTop: 2,
    marginBottom: 22,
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
  resendDock: {
    alignItems: 'center',
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  resendPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    minHeight: 40,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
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
