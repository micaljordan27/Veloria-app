import * as React from 'react';
import * as Linking from 'expo-linking';
import { NavigationContainer } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';
import { ShieldAlert } from 'lucide-react-native';
import { Avatar, Card, FadeInView, GradCard, PrimaryButton, ResponsiveContainer, SafeScreen, StatusPill, useReduceMotion } from '../components/ui';
import { useTheme } from '../components/theme/ThemeProvider';
import { SERIF_FONT } from '../config/theme';
import { useAuthStore, useUiStore } from '../store';
import { SplashScreen } from '../screens/auth/SplashScreen';
import { IntroOnboardingScreen } from '../screens/auth/IntroOnboardingScreen';
import { AuthScreen } from '../screens/auth/AuthScreen';
import { OnboardingScreen } from '../screens/auth/OnboardingScreen';
import { CustomerNavigator } from './CustomerNavigator';
import { ArtistNavigator } from './ArtistNavigator';

function AdminFallbackScreen() {
  const { tokens } = useTheme();
  const user = useAuthStore((s) => s.user);
  const logoutAll = useAuthStore((s) => s.logoutAll);

  return (
    <SafeScreen edges={['top', 'bottom', 'left', 'right']} statusBarStyle="auto">
      <View style={styles.adminWrap}>
        <ResponsiveContainer maxWidth={440}>
          <FadeInView>
            <GradCard style={{ borderRadius: 24, padding: 22, marginBottom: 14 }}>
              <View style={styles.adminTopRow}>
                <Avatar uri={user?.avatarUrl} name={user?.name ?? 'Admin'} size={52} />
                <StatusPill status={user?.role ?? 'ADMIN'} />
              </View>
              <Text style={{ fontFamily: SERIF_FONT, color: '#FFFFFF', fontSize: 22, fontWeight: '700', marginTop: 14 }}>
                {user?.name ?? 'Platform Admin'}
              </Text>
              <Text style={{ color: '#FFE8F1', fontSize: 12, fontWeight: '700', marginTop: 3 }}>
                Web Console Access Required
              </Text>
            </GradCard>

            <Card tone="elevated" style={{ borderRadius: 22 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <View style={[styles.guardIcon, { backgroundColor: tokens.tintA }]}>
                  <ShieldAlert size={18} color={tokens.primary} />
                </View>
                <Text style={{ fontSize: 15, fontWeight: '800', color: tokens.fg, flex: 1 }}>
                  Restricted on Mobile App
                </Text>
              </View>
              <Text style={{ fontSize: 13.5, color: tokens.mutedFg, lineHeight: 20, marginBottom: 16 }}>
                Admin moderation, financial reconciliation, and catalog approvals operate exclusively in the VELORIA Web Admin Portal. Sign out to log in with a Customer or Artist Pro account.
              </Text>
              <PrimaryButton title="Sign Out & Switch Account" icon="LogOut" onPress={() => void logoutAll()} />
            </Card>
          </FadeInView>
        </ResponsiveContainer>
      </View>
    </SafeScreen>
  );
}

export function RootNavigator() {
  const status = useAuthStore((s) => s.status);
  const user = useAuthStore((s) => s.user);
  const mode = useAuthStore((s) => s.mode);
  const onboardedFor = useAuthStore((s) => s.onboardedFor);
  const bootstrapAuth = useAuthStore((s) => s.bootstrapAuth);
  const capturePendingReferral = useAuthStore((s) => s.capturePendingReferral);
  const introSeen = useUiStore((s) => s.introSeen);
  const reduceMotion = useReduceMotion();
  const [splashDone, setSplashDone] = React.useState(false);

  React.useEffect(() => {
    void bootstrapAuth();
  }, [bootstrapAuth]);

  React.useEffect(() => {
    const id = setTimeout(() => setSplashDone(true), reduceMotion ? 320 : 1450);
    return () => clearTimeout(id);
  }, [reduceMotion]);

  React.useEffect(() => {
    const handleUrl = (url: string | null) => {
      if (!url) return;
      const parsed = Linking.parse(url);
      const ref = parsed.queryParams?.ref;
      if (typeof ref === 'string' && ref.trim()) {
        capturePendingReferral(ref, 'LINK', 'deep_link');
      }
    };
    void Linking.getInitialURL().then(handleUrl);
    const sub = Linking.addEventListener('url', (e) => handleUrl(e.url));
    return () => sub.remove();
  }, [capturePendingReferral]);

  if (status === 'loading' || !splashDone) {
    return <SplashScreen />;
  }

  if (status === 'anon' || !user) {
    if (!introSeen) {
      return <IntroOnboardingScreen />;
    }
    return <AuthScreen />;
  }

  if (!onboardedFor.includes(user.id)) {
    return <OnboardingScreen />;
  }

  return (
    <NavigationContainer>
      {mode === 'artist' ? (
        <ArtistNavigator />
      ) : mode === 'admin' ? (
        <AdminFallbackScreen />
      ) : (
        <CustomerNavigator />
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  adminWrap: { flex: 1, justifyContent: 'center', padding: 24 },
  adminTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  guardIcon: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
});
