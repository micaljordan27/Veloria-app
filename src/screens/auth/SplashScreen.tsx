import * as React from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Sparkles } from 'lucide-react-native';
import { BRAND } from '../../config/brand';
import { FocusStatusBar, useReduceMotion } from '../../components/ui';
import { useTheme } from '../../components/theme/ThemeProvider';
import { useResponsiveLayout } from '../../hooks/responsive';

export function SplashScreen() {
  const { tokens, isDark } = useTheme();
  const layout = useResponsiveLayout();
  const reduceMotion = useReduceMotion();

  const logoScale = React.useRef(new Animated.Value(reduceMotion ? 1 : 0.88)).current;
  const logoOpacity = React.useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const textY = React.useRef(new Animated.Value(reduceMotion ? 0 : 14)).current;
  const haloPulse = React.useRef(new Animated.Value(0)).current;
  const shimmer = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (reduceMotion) return;

    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 480,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        speed: 13,
        bounciness: 5,
        useNativeDriver: true,
      }),
      Animated.timing(textY, {
        toValue: 0,
        duration: 520,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(haloPulse, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(haloPulse, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );

    const beamLoop = Animated.loop(
      Animated.timing(shimmer, {
        toValue: 1,
        duration: 1400,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    );

    pulseLoop.start();
    beamLoop.start();

    return () => {
      pulseLoop.stop();
      beamLoop.stop();
    };
  }, [haloPulse, logoOpacity, logoScale, reduceMotion, shimmer, textY]);

  const haloScale = haloPulse.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1.08] });
  const haloOpacity = haloPulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0.9] });
  const beamX = shimmer.interpolate({ inputRange: [0, 1], outputRange: [-96, 168] });

  const bgColors: [string, string, string] = isDark
    ? ['#0F0F14', '#171622', '#261436']
    : ['#FFFAF5', '#FFF2F7', '#F2ECFF'];

  return (
    <LinearGradient colors={bgColors} start={{ x: 0.15, y: 0 }} end={{ x: 0.85, y: 1 }} style={styles.root}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />

      {/* Organic ambient corner glow orbs matching Stitch editorial canvas */}
      <View
        pointerEvents="none"
        style={[
          styles.ambientOrbTop,
          { backgroundColor: isDark ? 'rgba(106,13,173,0.22)' : 'rgba(238,229,255,0.9)' },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.ambientOrbBottom,
          { backgroundColor: isDark ? 'rgba(236,30,121,0.16)' : 'rgba(255,232,241,0.85)' },
        ]}
      />

      <View
        style={[
          styles.centerStage,
          {
            paddingTop: Math.max(layout.insets.top, 40),
            paddingBottom: Math.max(layout.insets.bottom + 48, 72),
          },
        ]}
      >
        <Animated.View style={[styles.haloOrb, { opacity: haloOpacity, transform: [{ scale: haloScale }] }]}>
          <LinearGradient
            colors={
              isDark
                ? ['rgba(236,30,121,0.26)', 'rgba(106,13,173,0.18)', 'transparent']
                : ['rgba(236,30,121,0.16)', 'rgba(106,13,173,0.10)', 'transparent']
            }
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.medallionFrame,
            {
              opacity: logoOpacity,
              transform: [{ scale: logoScale }],
              backgroundColor: isDark ? '#FFFAF5' : '#FFFFFF',
              shadowColor: isDark ? '#000000' : tokens.primary,
            },
          ]}
        >
          <Image source={require('../../../assets/logo-full.png')} style={styles.fullLogo} resizeMode="contain" />
        </Animated.View>

        <Animated.View
          style={[
            styles.brandCopyWrap,
            { opacity: logoOpacity, transform: [{ translateY: textY }] },
          ]}
        >
          <View style={styles.taglineRow}>
            <Sparkles size={13} color={tokens.gold} />
            <Text style={[styles.taglineTxt, { color: isDark ? '#E9D5FF' : tokens.primary }]}>
              {BRAND.tagline}
            </Text>
            <Sparkles size={13} color={tokens.gold} />
          </View>
          <Text style={[styles.descriptorTxt, { color: tokens.mutedFg }]}>
            Curated beauty & wellness · Studio or Home
          </Text>
        </Animated.View>
      </View>

      <View
        style={[
          styles.footerDock,
          { paddingBottom: Math.max(layout.insets.bottom + 28, 44) },
        ]}
      >
        <View
          style={[
            styles.progressTrack,
            { backgroundColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(106,13,173,0.12)' },
          ]}
        >
          <Animated.View style={[styles.progressBeam, { transform: [{ translateX: beamX }] }]}>
            <LinearGradient
              colors={['transparent', '#6A0DAD', '#EC1E79', 'transparent']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </View>
        <Text style={[styles.footerCaption, { color: tokens.mutedFg }]}>
          {BRAND.name} ATELIER
        </Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  ambientOrbTop: {
    position: 'absolute',
    top: -110,
    right: -90,
    width: 300,
    height: 300,
    borderRadius: 150,
  },
  ambientOrbBottom: {
    position: 'absolute',
    bottom: -120,
    left: -100,
    width: 320,
    height: 320,
    borderRadius: 160,
  },
  centerStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  haloOrb: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    overflow: 'hidden',
  },
  medallionFrame: {
    width: 196,
    height: 196,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    shadowOpacity: 0.14,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 14 },
    elevation: 10,
  },
  fullLogo: {
    width: 164,
    height: 164,
  },
  brandCopyWrap: {
    alignItems: 'center',
    marginTop: 28,
    gap: 8,
  },
  taglineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  taglineTxt: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  descriptorTxt: {
    fontSize: 12.5,
    fontWeight: '500',
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  footerDock: {
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 28,
  },
  progressTrack: {
    width: 148,
    height: 4,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressBeam: {
    width: 96,
    height: 4,
  },
  footerCaption: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 3.2,
  },
});
