import * as React from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BRAND } from '../../config/brand';

export function SplashScreen() {
  return (
    <LinearGradient colors={['#390B38', '#5C1257', '#24071F']} style={styles.root}>
      <View style={styles.center}>
        <Image source={require('../../../assets/logo-mark.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.brand}>{BRAND.name}</Text>
        <Text style={styles.tagline}>{BRAND.tagline}</Text>
        <ActivityIndicator size="small" color="#F2E2B8" style={{ marginTop: 28 }} />
      </View>
      <Text style={styles.footer}>{BRAND.descriptor}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'space-between', alignItems: 'center', paddingVertical: 64, paddingHorizontal: 24 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  logo: { width: 88, height: 88, marginBottom: 18 },
  brand: { color: '#FFFFFF', fontSize: 32, fontWeight: '800', letterSpacing: 6 },
  tagline: { color: '#F2E2B8', fontSize: 13, fontWeight: '600', marginTop: 8, letterSpacing: 0.6 },
  footer: { color: 'rgba(255,255,255,0.65)', fontSize: 11, textAlign: 'center' },
});
