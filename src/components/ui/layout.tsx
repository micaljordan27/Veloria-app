// Reusable structural layout primitives for safe areas, keyboards, status bars, and tablets
import * as React from 'react';
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  View,
  type RefreshControlProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { NavigationContext, useIsFocused } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '../theme/ThemeProvider';
import { KEYBOARD_BEHAVIOR, useResponsiveLayout } from '../../hooks/responsive';

function NavFocusedStatusBar({ style }: { style: 'light' | 'dark' | 'auto' | 'inverted' }) {
  const isFocused = useIsFocused();
  if (!isFocused) return null;
  return <StatusBar style={style} />;
}

/** Sets StatusBar contrast safely inside both Navigator screens (only when focused) and standalone Auth/Splash screens. */
export function FocusStatusBar({ style = 'auto' }: { style?: 'light' | 'dark' | 'auto' }) {
  const { isDark } = useTheme();
  const navCtx = React.useContext(NavigationContext);
  const resolved: 'light' | 'dark' = style === 'auto' ? (isDark ? 'light' : 'dark') : style;

  if (navCtx) {
    return <NavFocusedStatusBar style={resolved} />;
  }
  return <StatusBar style={resolved} />;
}

export function ResponsiveContainer({
  children,
  maxWidth,
  style,
}: {
  children: React.ReactNode;
  maxWidth?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const layout = useResponsiveLayout();
  const resolvedMax = maxWidth ?? layout.contentMaxWidth;
  return <View style={[{ width: '100%', alignSelf: 'center', maxWidth: resolvedMax }, style]}>{children}</View>;
}

export function StickyFooter({
  children,
  style,
  maxWidth,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  maxWidth?: number;
}) {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const resolvedMax = maxWidth ?? layout.contentMaxWidth;

  return (
    <View
      style={[
        styles.stickyFooter,
        {
          backgroundColor: tokens.card,
          borderTopColor: tokens.border,
          paddingBottom: layout.bottomSafePadding,
          paddingLeft: layout.horizontalPadding,
          paddingRight: layout.horizontalPadding,
        },
        style,
      ]}
    >
      <View style={[{ width: '100%', alignSelf: 'center', maxWidth: resolvedMax }]}>{children}</View>
    </View>
  );
}

export type SafeEdge = 'top' | 'bottom' | 'left' | 'right';

export function SafeScreen({
  children,
  edges = ['left', 'right'],
  scrollable = false,
  keyboardAvoiding = false,
  keyboardVerticalOffset = 0,
  statusBarStyle,
  backgroundColor,
  maxWidth,
  contentContainerStyle,
  refreshControl,
  scrollRef,
  footer,
  style,
}: {
  children: React.ReactNode;
  edges?: SafeEdge[];
  scrollable?: boolean;
  keyboardAvoiding?: boolean;
  keyboardVerticalOffset?: number;
  statusBarStyle?: 'light' | 'dark' | 'auto';
  backgroundColor?: string;
  maxWidth?: number;
  contentContainerStyle?: StyleProp<ViewStyle>;
  refreshControl?: React.ReactElement<RefreshControlProps>;
  scrollRef?: React.RefObject<React.ComponentRef<typeof ScrollView> | null>;
  footer?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();

  const edgePad: ViewStyle = {
    paddingTop: edges.includes('top') ? layout.insets.top : 0,
    paddingBottom: edges.includes('bottom') ? layout.insets.bottom : 0,
    paddingLeft: edges.includes('left') ? layout.insets.left : 0,
    paddingRight: edges.includes('right') ? layout.insets.right : 0,
  };

  const body = scrollable ? (
    <ScrollView
      ref={scrollRef}
      style={{ flex: 1 }}
      contentContainerStyle={[
        {
          paddingBottom: footer ? layout.stickySpacerHeight : layout.bottomSafePadding + 16,
          width: '100%',
          maxWidth: maxWidth ?? layout.contentMaxWidth,
          alignSelf: 'center',
        },
        contentContainerStyle,
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      refreshControl={refreshControl}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={{ flex: 1 }}>{children}</View>
  );

  const wrapped = keyboardAvoiding ? (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={KEYBOARD_BEHAVIOR} keyboardVerticalOffset={keyboardVerticalOffset}>
      {body}
    </KeyboardAvoidingView>
  ) : (
    body
  );

  return (
    <View style={[{ flex: 1, backgroundColor: backgroundColor ?? tokens.bg }, edgePad, style]}>
      {statusBarStyle ? <FocusStatusBar style={statusBarStyle} /> : null}
      {wrapped}
      {footer}
    </View>
  );
}

const styles = StyleSheet.create({
  stickyFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    paddingTop: 12,
  },
});
