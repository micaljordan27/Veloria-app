import * as React from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AlertTriangle } from 'lucide-react-native';
import { Card, Chip, OutlineButton, PrimaryButton, ResponsiveContainer, StatusPill, TextField } from '../ui';
import { useTheme } from '../theme/ThemeProvider';
import { DELETION_REASONS } from '../../config/constants';
import { useAuthStore, useUiStore } from '../../store';
import { money } from '../../services/format';
import { KEYBOARD_BEHAVIOR, useResponsiveLayout } from '../../hooks/responsive';

export function DeleteAccountView() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const data = useAuthStore((s) => s.deletionData);
  const load = useAuthStore((s) => s.loadDeletion);
  const requestOtp = useAuthStore((s) => s.requestDeletionOtp);
  const submit = useAuthStore((s) => s.submitDeletion);
  const cancel = useAuthStore((s) => s.cancelDeletion);

  const [reason, setReason] = React.useState<string>('NOT_USEFUL');
  const [reasonNote, setReasonNote] = React.useState('');
  const [otp, setOtp] = React.useState('');
  const [debugOtp, setDebugOtp] = React.useState<string | null>(null);
  const [otpSent, setOtpSent] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    void load();
  }, [load]);

  const handleRequestOtp = async () => {
    setBusy(true);
    try {
      const res = await requestOtp();
      setOtpSent(true);
      setDebugOtp(res.debugCode ?? null);
      if (res.debugCode) setOtp(res.debugCode);
      useUiStore.getState().toast('Verification code sent', 'info');
    } catch (e) {
      useUiStore.getState().toast(e instanceof Error ? e.message : 'Could not send OTP', 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async () => {
    if (!otp.trim()) {
      useUiStore.getState().toast('Enter the OTP verification code', 'error');
      return;
    }
    setBusy(true);
    try {
      const res = await submit({ reason, reasonNote: reasonNote.trim() || undefined, otp: otp.trim() });
      useUiStore.getState().toast(`Deletion request ${res.ref} submitted`, 'info');
      setOtp('');
      setOtpSent(false);
    } catch (e) {
      useUiStore.getState().toast(e instanceof Error ? e.message : 'Request failed', 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={KEYBOARD_BEHAVIOR}>
      <ScrollView
        contentContainerStyle={[
          styles.wrap,
          { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer maxWidth={layout.formMaxWidth}>
          <Card style={{ borderColor: '#FCA5A5' }}>
        <View style={styles.warnRow}>
          <AlertTriangle size={20} color="#DC2626" />
          <Text style={[styles.warnTitle, { color: '#DC2626' }]}>Account Deletion Request</Text>
        </View>
        <Text style={[styles.body, { color: tokens.mutedFg }]}>
          Account erasure is reviewed to settle pending appointments, refunds, and payouts safely.
        </Text>
        {data?.preview && (
          <View style={[styles.previewBox, { backgroundColor: tokens.muted }]}>
            <Text style={[styles.prevLine, { color: tokens.fg }]}>Upcoming visits: {data.preview.upcoming}</Text>
            <Text style={[styles.prevLine, { color: tokens.fg }]}>Completed visits: {data.preview.completed}</Text>
            <Text style={[styles.prevLine, { color: tokens.fg }]}>
              Refundable deposits: {money(data.preview.refundable)}
            </Text>
          </View>
        )}
      </Card>

      {(data?.requests?.length ?? 0) > 0 && (
        <Card style={{ marginTop: 14 }}>
          <Text style={[styles.secTitle, { color: tokens.fg }]}>Active & Past Requests</Text>
          {data!.requests.map((r) => (
            <View key={r.id} style={[styles.reqRow, { borderTopColor: tokens.border }]}>
              <View style={styles.reqHead}>
                <Text style={[styles.reqRef, { color: tokens.fg }]}>{r.ref}</Text>
                <StatusPill status={r.status} />
              </View>
              <Text style={[styles.reqReason, { color: tokens.mutedFg }]}>{r.reason}</Text>
              {r.status === 'PENDING' && (
                <OutlineButton title="Withdraw Request" onPress={() => void cancel(r.id)} style={{ marginTop: 8 }} />
              )}
            </View>
          ))}
        </Card>
      )}

      {!data?.hasActive && (
        <Card style={{ marginTop: 14 }}>
          <Text style={[styles.secTitle, { color: tokens.fg }]}>Reason for leaving</Text>
          <View style={styles.chips}>
            {DELETION_REASONS.map((r) => (
              <Chip key={r.key} label={r.label} active={reason === r.key} onPress={() => setReason(r.key)} />
            ))}
          </View>
          <TextField
            label="Additional note (optional)"
            value={reasonNote}
            onChangeText={setReasonNote}
            multiline
            placeholder="Share feedback with VELORIA support…"
            containerStyle={{ marginTop: 12 }}
          />
          {!otpSent ? (
            <PrimaryButton title="Request Verification OTP" onPress={handleRequestOtp} loading={busy} />
          ) : (
            <View>
              {debugOtp && (
                <Text style={{ fontSize: 12, color: tokens.primary, marginBottom: 8 }}>
                  Dev OTP: {debugOtp}
                </Text>
              )}
              <TextField label="Verification OTP" value={otp} onChangeText={setOtp} keyboardType="number-pad" placeholder="6-digit code" />
              <PrimaryButton title="Confirm & Submit Deletion" onPress={handleSubmit} loading={busy} />
            </View>
          )}
        </Card>
      )}
        </ResponsiveContainer>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40 },
  warnRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  warnTitle: { fontSize: 16, fontWeight: '800' },
  body: { fontSize: 13, lineHeight: 19 },
  previewBox: { marginTop: 12, padding: 12, borderRadius: 12, gap: 4 },
  prevLine: { fontSize: 13, fontWeight: '600' },
  secTitle: { fontSize: 15, fontWeight: '800', marginBottom: 10 },
  reqRow: { borderTopWidth: 1, paddingTop: 10, marginTop: 8 },
  reqHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reqRef: { fontSize: 14, fontWeight: '700' },
  reqReason: { fontSize: 12, marginTop: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
