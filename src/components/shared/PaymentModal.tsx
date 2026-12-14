import * as React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CheckCircle2, ShieldCheck, Wallet } from 'lucide-react-native';
import { BottomSheet, FadeInView, PrimaryButton } from '../ui';
import { useTheme } from '../theme/ThemeProvider';
import { useAuthStore, useCustomerStore, useUiStore } from '../../store';
import { getCountry } from '../../config/countries';
import { WALLET_METHOD } from '../../config/constants';
import { money } from '../../services/format';

export function PaymentModal({
  visible,
  onClose,
  title,
  subtitle,
  amountDue,
  onConfirm,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  amountDue: number;
  onConfirm: (method: string, walletAmount?: number) => Promise<{ receiptNo?: string | null } | void>;
}) {
  const { tokens } = useTheme();
  const countryCode = useAuthStore((s) => s.countryCode);
  const cfg = getCountry(countryCode);
  const wallet = useCustomerStore((s) => s.wallet);
  const loadWallet = useCustomerStore((s) => s.loadWallet);

  const [useWallet, setUseWallet] = React.useState(false);
  const [selectedMethod, setSelectedMethod] = React.useState(cfg.payments[0]?.key ?? 'upi');
  const [processing, setProcessing] = React.useState(false);
  const [receiptNo, setReceiptNo] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (visible) {
      setReceiptNo(null);
      setProcessing(false);
      void loadWallet({ silent: true });
    }
  }, [visible, loadWallet]);

  const walletBal = wallet?.balance ?? 0;
  const walletCover = useWallet ? Math.min(walletBal, amountDue) : 0;
  const gatewayDue = Math.max(0, amountDue - walletCover);
  const isFullWallet = useWallet && gatewayDue <= 0;

  const handlePay = async () => {
    setProcessing(true);
    try {
      const method = isFullWallet ? WALLET_METHOD : selectedMethod;
      const res = await onConfirm(method, useWallet && walletCover > 0 && !isFullWallet ? walletCover : undefined);
      setReceiptNo((res && 'receiptNo' in res ? res.receiptNo : null) ?? `VLR-${Date.now().toString().slice(-6)}`);
    } catch (e) {
      useUiStore.getState().toast(e instanceof Error ? e.message : 'Payment failed', 'error');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title={receiptNo ? 'Payment Confirmed' : title}>
      {receiptNo ? (
        <FadeInView style={styles.successBox}>
          <CheckCircle2 size={54} color="#16A34A" />
          <Text style={[styles.successTitle, { color: tokens.fg }]}>{money(amountDue)} Settled</Text>
          <Text style={[styles.successSub, { color: tokens.mutedFg }]}>Receipt #{receiptNo}</Text>
          <PrimaryButton title="Done" onPress={onClose} style={{ marginTop: 18, alignSelf: 'stretch' }} />
        </FadeInView>
      ) : (
        <View>
          {subtitle ? <Text style={[styles.subTxt, { color: tokens.mutedFg }]}>{subtitle}</Text> : null}

          <View style={[styles.amountBanner, { backgroundColor: tokens.tintA, borderColor: tokens.border }]}>
            <Text style={[styles.amountLbl, { color: tokens.mutedFg }]}>Amount Payable</Text>
            <Text style={[styles.amountVal, { color: tokens.primary }]}>{money(amountDue)}</Text>
          </View>

          {walletBal > 0 && (
            <Pressable
              onPress={() => setUseWallet((v) => !v)}
              style={[
                styles.walletRow,
                {
                  backgroundColor: useWallet ? tokens.tintB : tokens.card,
                  borderColor: useWallet ? tokens.accent : tokens.border,
                },
              ]}
            >
              <Wallet size={18} color={tokens.accent} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.methodName, { color: tokens.fg }]}>VELORIA Wallet ({money(walletBal)})</Text>
                <Text style={[styles.methodHint, { color: tokens.mutedFg }]}>
                  {useWallet ? `Applying ${money(walletCover)} from wallet` : 'Tap to apply wallet balance'}
                </Text>
              </View>
              <View style={[styles.checkCircle, { borderColor: tokens.accent, backgroundColor: useWallet ? tokens.accent : 'transparent' }]} />
            </Pressable>
          )}

          {!isFullWallet && (
            <View style={{ marginTop: 10 }}>
              <Text style={[styles.sectionLbl, { color: tokens.mutedFg }]}>
                {walletCover > 0 ? `Pay remaining ${money(gatewayDue)} via` : 'Payment method'}
              </Text>
              {cfg.payments.map((m) => {
                const active = selectedMethod === m.key;
                return (
                  <Pressable
                    key={m.key}
                    onPress={() => setSelectedMethod(m.key)}
                    style={[
                      styles.methodRow,
                      {
                        backgroundColor: active ? tokens.tintA : tokens.card,
                        borderColor: active ? tokens.primary : tokens.border,
                      },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.methodName, { color: tokens.fg }]}>{m.label}</Text>
                      <Text style={[styles.methodHint, { color: tokens.mutedFg }]}>{m.hint}</Text>
                    </View>
                    <View style={[styles.checkCircle, { borderColor: tokens.primary, backgroundColor: active ? tokens.primary : 'transparent' }]} />
                  </Pressable>
                );
              })}
            </View>
          )}

          <View style={styles.secNote}>
            <ShieldCheck size={14} color={tokens.mutedFg} />
            <Text style={{ fontSize: 11, color: tokens.mutedFg }}>Secured by {cfg.gateways[0] ?? 'VELORIA Pay'}</Text>
          </View>

          <PrimaryButton
            title={processing ? 'Processing…' : `Pay ${money(amountDue)}`}
            onPress={handlePay}
            loading={processing}
            style={{ marginBottom: 12 }}
          />
        </View>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  subTxt: { fontSize: 13, marginBottom: 12 },
  amountBanner: { padding: 14, borderRadius: 14, borderWidth: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  amountLbl: { fontSize: 13, fontWeight: '600' },
  amountVal: { fontSize: 20, fontWeight: '800' },
  walletRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 14, borderWidth: 1, marginBottom: 8 },
  sectionLbl: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 },
  methodRow: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 14, borderWidth: 1, marginBottom: 8 },
  methodName: { fontSize: 14, fontWeight: '700' },
  methodHint: { fontSize: 12, marginTop: 2 },
  checkCircle: { width: 18, height: 18, borderRadius: 9, borderWidth: 2 },
  secNote: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginVertical: 12 },
  successBox: { alignItems: 'center', paddingVertical: 20 },
  successTitle: { fontSize: 22, fontWeight: '800', marginTop: 12 },
  successSub: { fontSize: 13, marginTop: 4 },
});
