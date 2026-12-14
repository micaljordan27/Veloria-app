import * as React from 'react';
import { ActivityIndicator, Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BRAND } from '../../config/brand';
import { FocusStatusBar } from '../../components/ui';
import { useResponsiveLayout } from '../../hooks/responsive';

export function SplashScreen() {
  const layout = useResponsiveLayout();
  const scale = React.useRef(new Animated.Value(0.9)).current;
  const opacity = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 420,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scale, {
        toValue: 1,
        speed: 14,
        bounciness: 6,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacity, scale]);

  return (
    <LinearGradient
      colors={['#390B38', '#5C1257', '#24071F']}
      style={[
        styles.root,
        {
          paddingTop: Math.max(layout.insets.top + 16, 48),
          paddingBottom: Math.max(layout.insets.bottom + 16, 40),
          paddingHorizontal: Math.max(24, layout.horizontalPadding),
        },
      ]}
    >
      <FocusStatusBar style="light" />
      <View />
      <Animated.View style={[styles.center, { opacity, transform: [{ scale }] }]}>
        <View style={styles.logoHalo}>
          <Image source={require('../../../assets/logo-mark.png')} style={styles.logo} resizeMode="contain" />
        </View>
        <Text style={styles.brand}>{BRAND.name}</Text>
        <Text style={styles.tagline}>{BRAND.tagline}</Text>
        <ActivityIndicator size="small" color="#F2E2B8" style={{ marginTop: 28 }} />
      </Animated.View>
      <Text style={styles.footer}>{BRAND.descriptor}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'space-between', alignItems: 'center' },
  center: { justifyContent: 'center', alignItems: 'center' },
  logoHalo: {
    width: 108,
    height: 108,
    borderRadius: 32,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(242,226,184,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  logo: { width: 72, height: 72 },
  brand: { color: '#FFFFFF', fontSize: 32, fontWeight: '800', letterSpacing: 6 },
  tagline: { color: '#F2E2B8', fontSize: 13, fontWeight: '600', marginTop: 8, letterSpacing: 0.6 },
  footer: { color: 'rgba(255,255,255,0.65)', fontSize: 11, textAlign: 'center' },
});
