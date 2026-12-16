import * as React from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Defs, LinearGradient as SvgGrad, Path, Stop } from 'react-native-svg';
import { FocusStatusBar, useReduceMotion } from '../../components/ui';
import { useTheme } from '../../components/theme/ThemeProvider';
import { useResponsiveLayout } from '../../hooks/responsive';

export function SplashScreen() {
  const { isDark } = useTheme();
  const layout = useResponsiveLayout();
  const reduceMotion = useReduceMotion();

  const logoScale = React.useRef(new Animated.Value(reduceMotion ? 1 : 0.84)).current;
  const logoOpacity = React.useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const waveY = React.useRef(new Animated.Value(reduceMotion ? 0 : 28)).current;
  const haloPulse = React.useRef(new Animated.Value(0)).current;
  const shimmer = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (reduceMotion) return;

    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        speed: 14,
        bounciness: 6,
        useNativeDriver: true,
      }),
      Animated.timing(waveY, {
        toValue: 0,
        duration: 500,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(haloPulse, { toValue: 1, duration: 1500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(haloPulse, { toValue: 0, duration: 1500, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
    );

    const beamLoop = Animated.loop(
      Animated.timing(shimmer, { toValue: 1, duration: 1350, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    );

    pulseLoop.start();
    beamLoop.start();

    return () => {
      pulseLoop.stop();
      beamLoop.stop();
    };
  }, [haloPulse, logoOpacity, logoScale, reduceMotion, shimmer, waveY]);

  const haloScale = haloPulse.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.08] });
  const haloOpacity = haloPulse.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0.9] });
  const beamX = shimmer.interpolate({ inputRange: [0, 1], outputRange: [-90, 160] });

  const bgColors: [string, string, string] = isDark
    ? ['#0F0F14', '#1F1F2E', '#2A1238']
    : ['#FFFAF5', '#FFE8F1', '#EEE5FF'];

  return (
    <LinearGradient colors={bgColors} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={styles.root}>
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />

      <View
        style={[
          styles.centerStage,
          {
            paddingTop: Math.max(layout.insets.top, 32),
            paddingBottom: Math.max(layout.insets.bottom + 84, 120),
          },
        ]}
      >
        <Animated.View style={[styles.haloOrb, { opacity: haloOpacity, transform: [{ scale: haloScale }] }]}>
          <LinearGradient
            colors={['rgba(236,30,121,0.16)', 'rgba(106,13,173,0.10)', 'transparent']}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>

        <Animated.View style={[styles.logoHolder, { opacity: logoOpacity, transform: [{ scale: logoScale }] }]}>
          {isDark ? (
            <View style={styles.darkBackplate}>
              <Image
                source={require('../../../assets/logo-full.png')}
                style={styles.fullLogoDark}
                resizeMode="contain"
              />
            </View>
          ) : (
            <Image
              source={require('../../../assets/logo-full.png')}
              style={styles.fullLogo}
              resizeMode="contain"
            />
          )}
        </Animated.View>

        <View style={[styles.progressTrack, { backgroundColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(106,13,173,0.12)' }]}>
          <Animated.View style={[styles.progressBeam, { transform: [{ translateX: beamX }] }]}>
            <LinearGradient
              colors={['transparent', '#6A0DAD', '#EC1E79', 'transparent']}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </View>
      </View>

      <Animated.View pointerEvents="none" style={[styles.waveWrap, { transform: [{ translateY: waveY }] }]}>
        <Svg width="100%" height={150} viewBox="0 0 390 150" preserveAspectRatio="none">
          <Defs>
            <SvgGrad id="veloriaWave1" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#6A0DAD" stopOpacity="0.92" />
              <Stop offset="1" stopColor="#EC1E79" stopOpacity="0.96" />
            </SvgGrad>
            <SvgGrad id="veloriaWave2" x1="0" y1="1" x2="1" y2="0">
              <Stop offset="0" stopColor="#EC1E79" stopOpacity="0.35" />
              <Stop offset="1" stopColor="#E6B454" stopOpacity="0.25" />
            </SvgGrad>
          </Defs>
          <Path
            d="M0,46 C95,10 185,96 390,34 L390,150 L0,150 Z"
            fill="url(#veloriaWave2)"
          />
          <Path
            d="M0,74 C115,38 235,118 390,58 L390,150 L0,150 Z"
            fill="url(#veloriaWave1)"
          />
        </Svg>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'space-between' },
  centerStage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  haloOrb: {
    position: 'absolute',
    width: 260,
    height: 260,
    borderRadius: 130,
    overflow: 'hidden',
  },
  logoHolder: {
    width: 268,
    height: 268,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullLogo: { width: 256, height: 256 },
  darkBackplate: {
    width: 244,
    height: 244,
    borderRadius: 36,
    backgroundColor: '#FFFAF5',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  fullLogoDark: { width: 212, height: 212 },
  progressTrack: {
    width: 140,
    height: 4,
    borderRadius: 999,
    overflow: 'hidden',
    marginTop: 14,
  },
  progressBeam: { width: 92, height: 4 },
  waveWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 150,
  },
});
