import * as React from 'react';
import { Animated, Easing, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import {
  CheckCircle2,
  Clock,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  Truck,
  XCircle,
} from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { SERIF_FONT, TYPE } from '../../config/theme';
import {
  Card,
  FadeInView,
  FocusStatusBar,
  Money,
  OutlineButton,
  PrimaryButton,
  PulseDot,
  ResponsiveContainer,
  useReduceMotion,
} from '../../components/ui';
import { useResponsiveLayout } from '../../hooks';
import type { CustomerStackParamList } from '../../types/navigation';

type Nav = NativeStackNavigationProp<CustomerStackParamList>;
type Rt = RouteProp<CustomerStackParamList, 'ShopOrderStatus'>;

type OrderOutcome = 'success' | 'pending' | 'failed';

const STATUS_META: Record<
  OrderOutcome,
  {
    eyebrow: string;
    title: string;
    subtitle: string;
    badgeLabel: string;
    accentColor: string;
    softLight: string;
    softDark: string;
    glowLight: string;
    glowDark: string;
    primaryCta: string;
    secondaryCta: string;
  }
> = {
  success: {
    eyebrow: 'PAYMENT SETTLED',
    title: 'Order Confirmed!',
    subtitle: 'Your artist-curated beauty essentials are being prepared with care.',
    badgeLabel: 'CONFIRMED',
    accentColor: '#16A34A',
    softLight: '#ECFDF5',
    softDark: 'rgba(22,163,74,0.16)',
    glowLight: 'rgba(22,163,74,0.12)',
    glowDark: 'rgba(22,163,74,0.18)',
    primaryCta: 'Track My Order',
    secondaryCta: 'Continue Shopping',
  },
  pending: {
    eyebrow: 'AWAITING CONFIRMATION',
    title: 'Order Payment Pending',
    subtitle: "We're waiting for confirmation from your payment provider. Your order is reserved.",
    badgeLabel: 'PENDING',
    accentColor: '#D97706',
    softLight: '#FFFBEB',
    softDark: 'rgba(217,119,6,0.16)',
    glowLight: 'rgba(230,180,84,0.22)',
    glowDark: 'rgba(217,119,6,0.18)',
    primaryCta: 'View Order Status',
    secondaryCta: 'Back to Shop',
  },
  failed: {
    eyebrow: 'PAYMENT UNSUCCESSFUL',
    title: 'Payment Failed',
    subtitle: 'We could not complete your payment. No amount was deducted from your account.',
    badgeLabel: 'FAILED',
    accentColor: '#DC2626',
    softLight: '#FEF2F2',
    softDark: 'rgba(220,38,38,0.16)',
    glowLight: 'rgba(220,38,38,0.12)',
    glowDark: 'rgba(220,38,38,0.18)',
    primaryCta: 'Retry Payment',
    secondaryCta: 'Browse Shop',
  },
};

export function ShopOrderStatusScreen() {
  const { tokens, isDark } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<Rt>();
  const reduceMotion = useReduceMotion();

  const status: OrderOutcome = params.status ?? 'pending';
  const meta = STATUS_META[status];

  const iconScale = React.useRef(new Animated.Value(reduceMotion ? 1 : 0.72)).current;
  const iconOpacity = React.useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;

  React.useEffect(() => {
    if (reduceMotion) return;
    Animated.parallel([
      Animated.timing(iconOpacity, {
        toValue: 1,
        duration: 360,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(iconScale, {
        toValue: 1,
        speed: 12,
        bounciness: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [iconOpacity, iconScale, reduceMotion]);

  const handlePrimary = () => {
    if (status === 'failed') {
      if (params.id) {
        navigation.replace('ShopOrderDetail', { id: params.id });
      } else {
        navigation.navigate('ShopCheckout');
      }
      return;
    }
    if (params.id) {
      navigation.replace('ShopOrderDetail', { id: params.id });
    } else {
      navigation.replace('ShopOrders');
    }
  };

  const handleSecondary = () => {
    navigation.navigate('CustomerTabs', { screen: 'ShopTab' });
  };

  const StatusIcon =
    status === 'success' ? CheckCircle2 : status === 'pending' ? Clock : XCircle;

  return (
    <LinearGradient
      colors={
        isDark
          ? ['#0F0F14', '#171622', '#221330']
          : ['#FFFAF5', '#FFF8F4', '#F4EEFF']
      }
      start={{ x: 0.15, y: 0 }}
      end={{ x: 0.85, y: 1 }}
      style={styles.root}
    >
      <FocusStatusBar style={isDark ? 'light' : 'dark'} />

      <View
        pointerEvents="none"
        style={[
          styles.topGlowOrb,
          { backgroundColor: isDark ? meta.glowDark : meta.glowLight },
        ]}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: Math.max(layout.insets.top + 36, 60),
            paddingBottom: Math.max(layout.bottomSafePadding + 28, 40),
            paddingHorizontal: layout.horizontalPadding,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer maxWidth={layout.formMaxWidth} style={styles.container}>
          <View style={styles.heroCenter}>
            <Animated.View
              style={[
                styles.outerHalo,
                {
                  opacity: iconOpacity,
                  transform: [{ scale: iconScale }],
                  backgroundColor: isDark ? meta.softDark : meta.softLight,
                },
              ]}
            >
              <View
                style={[
                  styles.innerRing,
                  {
                    backgroundColor: tokens.card,
                    shadowColor: meta.accentColor,
                  },
                ]}
              >
                <StatusIcon size={46} color={meta.accentColor} strokeWidth={2.2} />
              </View>
            </Animated.View>

            <View
              style={[
                styles.statusBadgePill,
                { backgroundColor: isDark ? meta.softDark : meta.softLight },
              ]}
            >
              {status === 'pending' ? <PulseDot color={meta.accentColor} size={6} /> : null}
              <Text style={[styles.statusBadgeTxt, { color: meta.accentColor }]}>
                {meta.eyebrow}
              </Text>
            </View>

            <Text style={[styles.title, { color: tokens.fg }]}>{meta.title}</Text>
            <Text style={[styles.subtitle, { color: tokens.mutedFg }]}>
              {params.reason || meta.subtitle}
            </Text>
          </View>

          <FadeInView offsetY={10}>
            <Card
              tone="elevated"
              style={{
                borderRadius: 24,
                borderWidth: 1,
                padding: 20,
                backgroundColor: tokens.card,
                borderColor: isDark ? tokens.border : 'rgba(15,15,20,0.04)',
                shadowColor: '#0F0F14',
                shadowOpacity: 0.06,
                shadowRadius: 22,
                shadowOffset: { width: 0, height: 8 },
                elevation: 3,
              }}
            >
              <View style={styles.receiptHeadRow}>
                <View style={styles.receiptIconRow}>
                  <View style={[styles.smallIconWell, { backgroundColor: isDark ? tokens.tintA : '#EEE5FF' }]}>
                    <Receipt size={15} color={tokens.primary} />
                  </View>
                  <Text style={[styles.receiptHeadTxt, { color: tokens.fg }]}>Order Summary</Text>
                </View>
                <View
                  style={[
                    styles.miniStatusPill,
                    { backgroundColor: isDark ? meta.softDark : meta.softLight },
                  ]}
                >
                  <Text style={[styles.miniStatusTxt, { color: meta.accentColor }]}>
                    {meta.badgeLabel}
                  </Text>
                </View>
              </View>

              <View style={[styles.dashedRule, { borderBottomColor: tokens.border }]} />

              {params.ref ? (
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLbl, { color: tokens.mutedFg }]}>Order Reference</Text>
                  <Text style={[styles.detailVal, TYPE.tabular, { color: tokens.fg }]}>
                    #{params.ref}
                  </Text>
                </View>
              ) : null}

              {params.receiptNo ? (
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLbl, { color: tokens.mutedFg }]}>Receipt No.</Text>
                  <Text style={[styles.detailVal, TYPE.tabular, { color: tokens.fg }]}>
                    {params.receiptNo}
                  </Text>
                </View>
              ) : null}

              {params.paymentMethod ? (
                <View style={styles.detailRow}>
                  <Text style={[styles.detailLbl, { color: tokens.mutedFg }]}>Payment Method</Text>
                  <Text style={[styles.detailVal, { color: tokens.fg }]}>
                    {params.paymentMethod}
                  </Text>
                </View>
              ) : null}

              {params.amount != null ? (
                <>
                  <View style={[styles.dashedRule, { borderBottomColor: tokens.border }]} />
                  <View style={styles.detailRow}>
                    <Text style={[styles.amountLbl, { color: tokens.fg }]}>
                      {status === 'success' ? 'Total Settled' : 'Order Total'}
                    </Text>
                    <Money
                      amount={params.amount}
                      style={{ fontSize: 21, fontWeight: '800', color: tokens.primary }}
                    />
                  </View>
                </>
              ) : null}
            </Card>

            {status === 'success' ? (
              <View
                style={[
                  styles.infoStrip,
                  {
                    backgroundColor: isDark ? tokens.tintA : '#EEE5FF',
                  },
                ]}
              >
                <Truck size={18} color={tokens.primary} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.infoStripTitle, { color: tokens.fg }]}>
                    Estimated delivery: 2–4 business days
                  </Text>
                  <Text style={[styles.infoStripSub, { color: tokens.mutedFg }]}>
                    Track live packing & courier updates inside My Orders.
                  </Text>
                </View>
              </View>
            ) : status === 'pending' ? (
              <View
                style={[
                  styles.infoStrip,
                  {
                    backgroundColor: isDark ? meta.softDark : '#FFFBEB',
                  },
                ]}
              >
                <ShieldCheck size={18} color={meta.accentColor} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.infoStripTitle, { color: tokens.fg }]}>
                    No need to pay twice
                  </Text>
                  <Text style={[styles.infoStripSub, { color: tokens.mutedFg }]}>
                    If debited, your order updates automatically within a few minutes.
                  </Text>
                </View>
              </View>
            ) : (
              <View
                style={[
                  styles.infoStrip,
                  {
                    backgroundColor: isDark ? meta.softDark : '#FEF2F2',
                  },
                ]}
              >
                <ShoppingBag size={18} color={meta.accentColor} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.infoStripTitle, { color: tokens.fg }]}>
                    Your items are safe
                  </Text>
                  <Text style={[styles.infoStripSub, { color: tokens.mutedFg }]}>
                    Try another payment method or complete payment from Order Details.
                  </Text>
                </View>
              </View>
            )}
          </FadeInView>

          <View style={styles.ctaStack}>
            <PrimaryButton
              title={meta.primaryCta}
              icon={status === 'failed' ? 'RefreshCw' : 'ArrowRight'}
              onPress={handlePrimary}
            />
            <OutlineButton title={meta.secondaryCta} onPress={handleSecondary} />
          </View>
        </ResponsiveContainer>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  topGlowOrb: {
    position: 'absolute',
    top: -110,
    alignSelf: 'center',
    width: 320,
    height: 320,
    borderRadius: 160,
  },
  scroll: { flexGrow: 1, justifyContent: 'center' },
  container: { gap: 22 },
  heroCenter: { alignItems: 'center' },
  outerHalo: {
    width: 118,
    height: 118,
    borderRadius: 59,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  innerRing: {
    width: 86,
    height: 86,
    borderRadius: 43,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  statusBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 12,
  },
  statusBadgeTxt: { fontSize: 10.5, fontWeight: '800', letterSpacing: 1.3 },
  title: {
    fontFamily: SERIF_FONT,
    fontSize: 29,
    fontWeight: '700',
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 8,
    maxWidth: 320,
  },
  receiptHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  receiptIconRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  smallIconWell: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  receiptHeadTxt: { fontSize: 15, fontWeight: '800' },
  miniStatusPill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  miniStatusTxt: { fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  dashedRule: { borderBottomWidth: 1, borderStyle: 'dashed', marginVertical: 14 },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 5,
    gap: 10,
  },
  detailLbl: { fontSize: 13.5, fontWeight: '500' },
  detailVal: { fontSize: 13.5, fontWeight: '800' },
  amountLbl: { fontSize: 15.5, fontWeight: '800' },
  infoStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 20,
    padding: 14,
    marginTop: 14,
  },
  infoStripTitle: { fontSize: 13.5, fontWeight: '800' },
  infoStripSub: { fontSize: 12, marginTop: 2, lineHeight: 17 },
  ctaStack: { gap: 10, marginTop: 4 },
});
