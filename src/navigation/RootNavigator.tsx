import * as React from 'react';
import * as Linking from 'expo-linking';
import { NavigationContainer } from '@react-navigation/native';
import { StyleSheet, Text, View } from 'react-native';
import { Card, OutlineButton, SafeScreen } from '../components/ui';
import { useTheme } from '../components/theme/ThemeProvider';
import { useAuthStore } from '../store';
import { SplashScreen } from '../screens/auth/SplashScreen';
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
        <Card style={{ width: '100%', maxWidth: 520, alignSelf: 'center' }}>
          <Text style={{ fontSize: 18, fontWeight: '800', color: tokens.fg }}>Platform Admin Account</Text>
          <Text style={{ fontSize: 13, color: tokens.mutedFg, marginTop: 6, lineHeight: 20 }}>
            Signed in as {user?.name} ({user?.role}). Admin moderation consoles run in the web portal (`project-web`).
          </Text>
          <OutlineButton title="Sign Out" tone="danger" onPress={() => void logoutAll()} style={{ marginTop: 16 }} />
        </Card>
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

  React.useEffect(() => {
    void bootstrapAuth();
  }, [bootstrapAuth]);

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

  if (status === 'loading') {
    return <SplashScreen />;
  }

  if (status === 'anon' || !user) {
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
});
