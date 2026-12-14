// System & exceptional UI states: ErrorBoundary, ErrorState, OfflineBanner, ConfirmDialog
import * as React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { AlertTriangle, RotateCcw, ShieldAlert, WifiOff } from 'lucide-react-native';
import { useTheme } from '../theme/ThemeProvider';
import { useResponsiveLayout } from '../../hooks/responsive';
import { getRealtimeStatus, subscribeRealtimeStatus, type RealtimeStatus } from '../../services/socketClient';
import { useAuthStore } from '../../store/authStore';
import { RADIUS } from '../../config/theme';
import { FadeInView } from './motion';

export function ErrorState({
  icon = 'alert',
  title = 'Something went wrong',
  body = 'Please check your connection and try again.',
  retryLabel = 'Try Again',
  onRetry,
}: {
  icon?: 'alert' | 'offline' | 'restricted';
  title?: string;
  body?: string;
  retryLabel?: string;
  onRetry?: () => void;
}) {
  const { tokens } = useTheme();
  const IconComp = icon === 'offline' ? WifiOff : icon === 'restricted' ? ShieldAlert : AlertTriangle;

  return (
    <FadeInView style={[styles.errBox, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
      <View style={[styles.errHalo, { backgroundColor: tokens.tintB }]}>
        <IconComp size={24} color={tokens.accent} />
      </View>
      <Text style={[styles.errTitle, { color: tokens.fg }]}>{title}</Text>
      <Text style={[styles.errBody, { color: tokens.mutedFg }]}>{body}</Text>
      {onRetry ? (
        <Pressable
          onPress={onRetry}
          style={({ pressed }) => [
            styles.retryBtn,
            { backgroundColor: tokens.primary, opacity: pressed ? 0.88 : 1 },
          ]}
        >
          <RotateCcw size={14} color={tokens.primaryFg} />
          <Text style={[styles.retryTxt, { color: tokens.primaryFg }]} numberOfLines={1}>
            {retryLabel}
          </Text>
        </Pressable>
      ) : null}
    </FadeInView>
  );
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  busy = false,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();

  return (
    <Modal visible={visible} transparent statusBarTranslucent animationType="fade" onRequestClose={onCancel}>
      <Pressable
        style={[
          styles.dialogBackdrop,
          { paddingHorizontal: Math.max(20, layout.horizontalPadding) },
        ]}
        onPress={busy ? undefined : onCancel}
      >
        <Pressable
          onPress={() => {}}
          style={[
            styles.dialogCard,
            { backgroundColor: tokens.card, borderColor: tokens.border },
          ]}
        >
          <View style={[styles.dialogIcon, { backgroundColor: destructive ? '#FEE2E2' : tokens.tintA }]}>
            <AlertTriangle size={20} color={destructive ? '#DC2626' : tokens.primary} />
          </View>
          <Text style={[styles.dialogTitle, { color: tokens.fg }]}>{title}</Text>
          <Text style={[styles.dialogMsg, { color: tokens.mutedFg }]}>{message}</Text>

          <View style={styles.dialogActions}>
            <Pressable
              disabled={busy}
              onPress={onCancel}
              style={({ pressed }) => [
                styles.dialogBtn,
                {
                  borderColor: tokens.border,
                  backgroundColor: tokens.muted,
                  opacity: busy ? 0.5 : pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text style={[styles.dialogBtnTxt, { color: tokens.fg }]} numberOfLines={1}>
                {cancelLabel}
              </Text>
            </Pressable>
            <Pressable
              disabled={busy}
              onPress={onConfirm}
              style={({ pressed }) => [
                styles.dialogBtn,
                {
                  borderColor: destructive ? '#DC2626' : tokens.primary,
                  backgroundColor: destructive ? '#DC2626' : tokens.primary,
                  opacity: busy ? 0.55 : pressed ? 0.88 : 1,
                },
              ]}
            >
              <Text style={[styles.dialogBtnTxt, { color: '#FFFFFF' }]} numberOfLines={1}>
                {busy ? 'Working…' : confirmLabel}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function OfflineBanner() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const authStatus = useAuthStore((s) => s.status);
  const rtStatus = React.useSyncExternalStore(
    subscribeRealtimeStatus,
    getRealtimeStatus,
    () => 'offline' as RealtimeStatus,
  );
  const [sawOnline, setSawOnline] = React.useState(false);

  React.useEffect(() => {
    if (rtStatus === 'online') setSawOnline(true);
    if (authStatus !== 'authed') setSawOnline(false);
  }, [rtStatus, authStatus]);

  if (authStatus !== 'authed' || !sawOnline || rtStatus !== 'offline') return null;

  return (
    <View
      pointerEvents="none"
      style={[
        styles.offlineAnchor,
        { top: Math.max(layout.insets.top, 8) + 4, left: layout.horizontalPadding, right: layout.horizontalPadding },
      ]}
    >
      <View style={[styles.offlinePill, { backgroundColor: tokens.deep, borderColor: tokens.border }]}>
        <WifiOff size={13} color="#FDE68A" />
        <Text style={styles.offlineTxt} numberOfLines={1}>
          Connection interrupted · Reconnecting live updates…
        </Text>
      </View>
    </View>
  );
}

interface BoundaryState {
  hasError: boolean;
  message: string;
}

export class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, BoundaryState> {
  state: BoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { hasError: true, message: error.message || 'An unexpected rendering issue occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.boundaryWrap}>
          <ErrorState
            icon="alert"
            title="VELORIA hit an unexpected hiccup"
            body={this.state.message}
            retryLabel="Reload App View"
            onRetry={() => this.setState({ hasError: false, message: '' })}
          />
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  errBox: {
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 24,
    alignItems: 'center',
    width: '100%',
    maxWidth: 420,
  },
  errHalo: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  errTitle: { fontSize: 16, fontWeight: '800', textAlign: 'center', letterSpacing: -0.2 },
  errBody: { fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 19 },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 16,
    paddingHorizontal: 18,
    minHeight: 42,
    borderRadius: RADIUS.md,
  },
  retryTxt: { fontSize: 13, fontWeight: '700' },
  dialogBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(14,7,14,0.58)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dialogCard: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 22,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 22,
    alignItems: 'center',
  },
  dialogIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  dialogTitle: { fontSize: 17, fontWeight: '800', textAlign: 'center', letterSpacing: -0.25 },
  dialogMsg: { fontSize: 13, textAlign: 'center', marginTop: 6, lineHeight: 19 },
  dialogActions: { flexDirection: 'row', gap: 10, marginTop: 20, alignSelf: 'stretch' },
  dialogBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: 12,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  dialogBtnTxt: { fontSize: 13.5, fontWeight: '700' },
  offlineAnchor: { position: 'absolute', alignItems: 'center', zIndex: 998 },
  offlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  offlineTxt: { color: '#FFFFFF', fontSize: 11.5, fontWeight: '700', flexShrink: 1 },
  boundaryWrap: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#FFFAF5' },
});
