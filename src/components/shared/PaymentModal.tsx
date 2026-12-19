import * as React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, CheckCircle2, Lock, ShieldCheck, Truck, Wallet } from 'lucide-react-native';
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
  allowCod = false,
  onConfirm,
  onSuccess,
  onFailure,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  amountDue: number;
  allowCod?: boolean;
  onConfirm: (method: string, walletAmount?: number) => Promise<{ receiptNo?: string | null } | void>;
  onSuccess?: (info: { receiptNo: string; method: string }) => void;
  onFailure?: (info: { message: string; method: string }) => void;
}) {
  const { tokens, isDark } = useTheme();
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

  const isCod = allowCod && selectedMethod === 'COD';
  const walletBal = wallet?.balance ?? 0;
  const walletCover = useWallet && !isCod ? Math.min(walletBal, amountDue) : 0;
  const gatewayDue = Math.max(0, amountDue - walletCover);
  const isFullWallet = useWallet && !isCod && gatewayDue <= 0;

  const handlePay = async () => {
    setProcessing(true);
    const method = isFullWallet ? WALLET_METHOD : selectedMethod;
    try {
      const res = await onConfirm(
        method,
        useWallet && walletCover > 0 && !isFullWallet ? walletCover : undefined,
      );
      const rcpt = (res && 'receiptNo' in res ? res.receiptNo : null) ?? `VLR-${Date.now().toString().slice(-6)}`;
      if (onSuccess) {
        onSuccess({ receiptNo: rcpt, method });
      } else {
        setReceiptNo(rcpt);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Payment failed';
      if (onFailure) {
        onFailure({ message: msg, method });
      } else {
        useUiStore.getState().toast(msg, 'error');
      }
    } finally {
      setProcessing(false);
    }
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title={receiptNo ? 'Payment Confirmed' : title}>
      {receiptNo ? (
        <FadeInView style={styles.successBox}>
          <View style={[styles.successHalo, { backgroundColor: isDark ? 'rgba(22,163,74,0.16)' : '#ECFDF5' }]}>
            <CheckCircle2 size={46} color="#16A34A" />
          </View>
          <Text style={[styles.successTitle, { color: tokens.fg }]}>{money(amountDue)} Settled</Text>
          <Text style={[styles.successSub, { color: tokens.mutedFg }]}>Receipt #{receiptNo}</Text>
          <PrimaryButton title="Done" onPress={onClose} style={{ marginTop: 20, alignSelf: 'stretch' }} />
        </FadeInView>
      ) : (
        <View>
          {subtitle ? <Text style={[styles.subTxt, { color: tokens.mutedFg }]}>{subtitle}</Text> : null}

          <LinearGradient
            colors={[tokens.cta1, tokens.cta2, tokens.cta3]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.amountGradientBanner}
          >
            <View>
              <Text style={styles.amountEyebrow}>AMOUNT PAYABLE</Text>
              <Text style={styles.amountVal}>{money(amountDue)}</Text>
            </View>
            <View style={styles.securePillOnGrad}>
              <Lock size={12} color="#FFFFFF" />
              <Text style={styles.securePillTxt}>Encrypted</Text>
            </View>
          </LinearGradient>

          {walletBal > 0 && !isCod ? (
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
              <View style={[styles.methodIconWell, { backgroundColor: isDark ? tokens.tintA : '#FFE8F1' }]}>
                <Wallet size={17} color={tokens.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.methodName, { color: tokens.fg }]}>
                  VELORIA Wallet ({money(walletBal)})
                </Text>
                <Text style={[styles.methodHint, { color: tokens.mutedFg }]}>
                  {useWallet ? `Applying ${money(walletCover)} from wallet` : 'Tap to apply wallet balance'}
                </Text>
              </View>
              <View
                style={[
                  styles.checkCircle,
                  {
                    borderColor: useWallet ? tokens.accent : tokens.border,
                    backgroundColor: useWallet ? tokens.accent : 'transparent',
                  },
                ]}
              >
                {useWallet ? <Check size={11} color="#FFFFFF" strokeWidth={3} /> : null}
              </View>
            </Pressable>
          ) : null}

          {!isFullWallet ? (
            <View style={{ marginTop: 10 }}>
              <Text style={[styles.sectionLbl, { color: tokens.mutedFg }]}>
                {walletCover > 0 ? `Pay remaining ${money(gatewayDue)} via` : 'Select payment method'}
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
                        backgroundColor: active ? (isDark ? tokens.tintA : '#EEE5FF') : tokens.card,
                        borderColor: active ? tokens.primary : tokens.border,
                        borderWidth: active ? 1.5 : 1,
                      },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.methodName, { color: tokens.fg }]}>{m.label}</Text>
                      <Text style={[styles.methodHint, { color: tokens.mutedFg }]}>{m.hint}</Text>
                    </View>
                    <View
                      style={[
                        styles.checkCircle,
                        {
                          borderColor: active ? tokens.primary : tokens.border,
                          backgroundColor: active ? tokens.primary : 'transparent',
                        },
                      ]}
                    >
                      {active ? <Check size={11} color="#FFFFFF" strokeWidth={3} /> : null}
                    </View>
                  </Pressable>
                );
              })}
              {allowCod ? (
                <Pressable
                  onPress={() => {
                    setUseWallet(false);
                    setSelectedMethod('COD');
                  }}
                  style={[
                    styles.methodRow,
                    {
                      backgroundColor: selectedMethod === 'COD' ? (isDark ? tokens.tintA : '#EEE5FF') : tokens.card,
                      borderColor: selectedMethod === 'COD' ? tokens.primary : tokens.border,
                      borderWidth: selectedMethod === 'COD' ? 1.5 : 1,
                    },
                  ]}
                >
                  <View style={[styles.methodIconWell, { backgroundColor: isDark ? tokens.tintB : '#FFE8F1', marginRight: 12 }]}>
                    <Truck size={16} color={tokens.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.methodName, { color: tokens.fg }]}>Cash on Delivery</Text>
                    <Text style={[styles.methodHint, { color: tokens.mutedFg }]}>Pay when your order arrives</Text>
                  </View>
                  <View
                    style={[
                      styles.checkCircle,
                      {
                        borderColor: selectedMethod === 'COD' ? tokens.primary : tokens.border,
                        backgroundColor: selectedMethod === 'COD' ? tokens.primary : 'transparent',
                      },
                    ]}
                  >
                    {selectedMethod === 'COD' ? <Check size={11} color="#FFFFFF" strokeWidth={3} /> : null}
                  </View>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          <View style={styles.secNote}>
            <ShieldCheck size={14} color={tokens.goldInk} />
            <Text style={{ fontSize: 11.5, color: tokens.mutedFg, fontWeight: '600' }}>
              Secured by {cfg.gateways[0] ?? 'VELORIA Pay'}
            </Text>
          </View>

          <PrimaryButton
            title={
              processing
                ? 'Processing…'
                : isCod
                  ? `Place COD Order · ${money(amountDue)}`
                  : `Pay ${money(amountDue)}`
            }
            icon={isCod ? 'ArrowRight' : 'Lock'}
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
  amountGradientBanner: {
    padding: 18,
    borderRadius: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  amountEyebrow: { color: 'rgba(255,255,255,0.82)', fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  amountVal: { color: '#FFFFFF', fontSize: 24, fontWeight: '800', marginTop: 2 },
  securePillOnGrad: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  securePillTxt: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  walletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 18,
    borderWidth: 1.25,
    marginBottom: 8,
  },
  methodIconWell: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionLbl: {
    fontSize: 10.5,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    marginBottom: 8,
  },
  methodName: { fontSize: 14.5, fontWeight: '800' },
  methodHint: { fontSize: 12, marginTop: 2 },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.75,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginVertical: 14,
  },
  successBox: { alignItems: 'center', paddingVertical: 20 },
  successHalo: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: { fontSize: 22, fontWeight: '800', marginTop: 14 },
  successSub: { fontSize: 13, marginTop: 4 },
});
