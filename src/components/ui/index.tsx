// Shared React Native UI Kit matching VELORIA's visual tokens and typography
import * as React from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Icons from 'lucide-react-native';
import { useTheme } from '../theme/ThemeProvider';
import { TYPE } from '../../config/theme';
import { KEYBOARD_BEHAVIOR, useResponsiveLayout } from '../../hooks/responsive';
import { FocusStatusBar } from './layout';
import { FadeInView, PressableScale } from './motion';
import { BOOKING_STATUS_HEX, statusLabel } from '../../config/constants';
import { initials, money } from '../../services/format';
import { resolveMediaUrl } from '../../services/apiClient';
import { useUiStore } from '../../store/uiStore';

const ICON_FALLBACK = Icons.Sparkles;

export function LucideIcon({ name, size = 18, color }: { name: string; size?: number; color?: string }) {
  const { tokens } = useTheme();
  const IconComp = (Icons as unknown as Record<string, React.ComponentType<{ size?: number; color?: string }>>)[name] ?? ICON_FALLBACK;
  return <IconComp size={size} color={color ?? tokens.fg} />;
}

export function Card({
  children,
  style,
  onPress,
  tone = 'elevated',
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  tone?: 'elevated' | 'subtle';
}) {
  const { tokens } = useTheme();
  const cardStyle: ViewStyle = {
    backgroundColor: tone === 'subtle' ? tokens.bg2 : tokens.card,
    borderColor: tokens.border,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 18,
    padding: 15,
    ...(tone === 'elevated'
      ? Platform.select({
          ios: { shadowColor: '#0F0F14', shadowOpacity: 0.06, shadowRadius: 14, shadowOffset: { width: 0, height: 4 } },
          android: { elevation: 2 },
        })
      : {}),
    ...style,
  };
  if (onPress) {
    return (
      <PressableScale onPress={onPress} scaleTo={0.985} style={cardStyle}>
        {children}
      </PressableScale>
    );
  }
  return <View style={cardStyle}>{children}</View>;
}

export function GradCard({
  children,
  colors,
  style,
  onPress,
}: {
  children: React.ReactNode;
  colors?: [string, string, ...string[]];
  style?: ViewStyle;
  onPress?: () => void;
}) {
  const { tokens } = useTheme();
  const gradColors = colors ?? [tokens.cta1, tokens.cta2, tokens.cta3];
  const inner = (
    <LinearGradient colors={gradColors} start={{ x: 0, y: 0.1 }} end={{ x: 1, y: 0.9 }} style={[styles.gradCard, { borderColor: 'rgba(255,255,255,0.20)', borderWidth: 1 }, style]}>
      {children}
    </LinearGradient>
  );
  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        android_ripple={Platform.OS === 'android' ? { color: 'rgba(255,255,255,0.22)' } : undefined}
        onPress={onPress}
        style={({ pressed }) => [pressed && { opacity: 0.94 }]}
      >
        {inner}
      </Pressable>
    );
  }
  return inner;
}

export function PrimaryButton({
  title,
  onPress,
  loading,
  disabled,
  icon,
  style,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  style?: ViewStyle;
}) {
  const { tokens } = useTheme();
  const isDisabled = disabled || loading;
  return (
    <PressableScale
      onPress={onPress}
      disabled={isDisabled}
      accessibilityLabel={title}
      scaleTo={0.975}
      style={[styles.primaryBtnWrap, isDisabled && { opacity: 0.52 }, style]}
    >
      <LinearGradient
        colors={[tokens.cta1, tokens.cta2, tokens.cta3]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.primaryBtn}
      >
        {loading ? (
          <ActivityIndicator size="small" color={tokens.primaryFg} />
        ) : (
          <View style={styles.btnRow}>
            {icon && <LucideIcon name={icon} size={16} color={tokens.primaryFg} />}
            <Text style={[styles.primaryBtnTxt, { color: tokens.primaryFg }]} numberOfLines={1}>
              {title}
            </Text>
          </View>
        )}
      </LinearGradient>
    </PressableScale>
  );
}

export function OutlineButton({
  title,
  onPress,
  disabled,
  icon,
  tone,
  style,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  icon?: string;
  tone?: 'danger' | 'primary';
  style?: ViewStyle;
}) {
  const { tokens } = useTheme();
  const borderColor = tone === 'danger' ? '#DC2626' : tone === 'primary' ? tokens.primary : tokens.border;
  const textColor = tone === 'danger' ? '#DC2626' : tone === 'primary' ? tokens.primary : tokens.fg;
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={title}
      scaleTo={0.978}
      style={[
        styles.outlineBtn,
        { borderColor, backgroundColor: tokens.card, opacity: disabled ? 0.5 : 1 },
        style,
      ]}
    >
      <View style={styles.btnRow}>
        {icon && <LucideIcon name={icon} size={15} color={textColor} />}
        <Text style={[styles.outlineBtnTxt, { color: textColor }]} numberOfLines={1}>
          {title}
        </Text>
      </View>
    </PressableScale>
  );
}

export function Chip({
  label,
  active,
  onPress,
  icon,
  style,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: string;
  style?: ViewStyle;
}) {
  const { tokens } = useTheme();
  if (active) {
    return (
      <PressableScale onPress={onPress} disabled={!onPress} scaleTo={0.965} style={[styles.chipGradWrap, style]}>
        <LinearGradient
          colors={[tokens.cta1, tokens.cta3]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={styles.chipGradInner}
        >
          {icon && <LucideIcon name={icon} size={13} color="#FFFFFF" />}
          <Text style={[styles.chipTxt, { color: '#FFFFFF' }]} numberOfLines={1}>
            {label}
          </Text>
        </LinearGradient>
      </PressableScale>
    );
  }
  return (
    <PressableScale
      onPress={onPress}
      disabled={!onPress}
      scaleTo={0.965}
      style={[
        styles.chip,
        {
          backgroundColor: tokens.card,
          borderColor: tokens.border,
        },
        style,
      ]}
    >
      {icon && <LucideIcon name={icon} size={13} color={tokens.mutedFg} />}
      <Text style={[styles.chipTxt, { color: tokens.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </PressableScale>
  );
}

export function StatusPill({ status, label, tone }: { status: string; label?: string; tone?: { bg: string; text: string; dot?: string } }) {
  const palette = tone ?? BOOKING_STATUS_HEX[status] ?? { bg: '#F3F4F6', text: '#374151', dot: '#6B7280' };
  return (
    <View style={[styles.pill, { backgroundColor: palette.bg }]}>
      {palette.dot && <View style={[styles.pillDot, { backgroundColor: palette.dot }]} />}
      <Text style={[styles.pillTxt, { color: palette.text }]}>{label ?? statusLabel(status)}</Text>
    </View>
  );
}

export function Avatar({
  uri,
  name,
  size = 44,
}: {
  uri?: string | null;
  name: string;
  size?: number;
}) {
  const { tokens } = useTheme();
  const resolved = resolveMediaUrl(uri);
  if (resolved) {
    return (
      <Image
        source={{ uri: resolved }}
        style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: tokens.tintA }}
      />
    );
  }
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: tokens.tintA,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: tokens.border,
      }}
    >
      <Text style={{ fontSize: Math.max(12, Math.round(size * 0.36)), fontWeight: '700', color: tokens.primary }}>
        {initials(name)}
      </Text>
    </View>
  );
}

export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
  style,
}: {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  style?: ViewStyle;
}) {
  const { tokens } = useTheme();
  return (
    <View style={[styles.sectionRow, style]}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.sectionTitle, { color: tokens.fg }]}>{title}</Text>
        {subtitle ? <Text style={[styles.sectionSub, { color: tokens.mutedFg }]}>{subtitle}</Text> : null}
      </View>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction}>
          <Text style={[styles.sectionAction, { color: tokens.primary }]}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Money({ amount, style }: { amount: number; style?: TextStyle }) {
  const { tokens } = useTheme();
  return <Text style={[{ color: tokens.fg, fontWeight: '700' }, TYPE.tabular, style]}>{money(amount)}</Text>;
}

export function StarRow({ rating, count }: { rating: number; count?: number }) {
  const { tokens } = useTheme();
  return (
    <View style={styles.starRow}>
      <Icons.Star size={13} color={tokens.gold} fill={tokens.gold} />
      <Text style={[styles.starTxt, { color: tokens.fg }]}>{rating.toFixed(1)}</Text>
      {count !== undefined && <Text style={[styles.starCount, { color: tokens.mutedFg }]}>({count})</Text>}
    </View>
  );
}

export function EmptyState({
  icon = 'Sparkles',
  title,
  body,
  actionLabel,
  onAction,
}: {
  icon?: string;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { tokens } = useTheme();
  return (
    <FadeInView style={[styles.emptyBox, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
      <View style={[styles.emptyIcon, { backgroundColor: tokens.tintA }]}>
        <LucideIcon name={icon} size={24} color={tokens.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: tokens.fg }]}>{title}</Text>
      <Text style={[styles.emptyBody, { color: tokens.mutedFg }]}>{body}</Text>
      {actionLabel && onAction ? (
        <PrimaryButton title={actionLabel} onPress={onAction} style={{ marginTop: 16, alignSelf: 'stretch' }} />
      ) : null}
    </FadeInView>
  );
}

export function TextField({
  label,
  error,
  containerStyle,
  onFocus,
  onBlur,
  ...props
}: TextInputProps & { label?: string; error?: string; containerStyle?: ViewStyle }) {
  const { tokens } = useTheme();
  const [focused, setFocused] = React.useState(false);
  return (
    <View style={[{ marginBottom: 12 }, containerStyle]}>
      {label ? <Text style={[styles.fieldLabel, { color: focused ? tokens.primary : tokens.mutedFg }]}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={tokens.mutedFg}
        {...props}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          styles.input,
          {
            backgroundColor: tokens.card,
            color: tokens.fg,
            borderColor: error ? '#DC2626' : focused ? tokens.primary : tokens.border,
            borderWidth: focused || error ? 1.5 : 1,
          },
          props.multiline && { minHeight: 84, textAlignVertical: 'top', paddingTop: 10 },
          props.style,
        ]}
      />
      {error ? <Text style={styles.fieldErr}>{error}</Text> : null}
    </View>
  );
}

export function BottomSheet({
  visible,
  onClose,
  title,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();

  return (
    <Modal visible={visible} transparent statusBarTranslucent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={KEYBOARD_BEHAVIOR}>
        <Pressable
          style={[styles.sheetBackdrop, { paddingTop: Math.max(layout.insets.top + 12, 24) }]}
          onPress={onClose}
        >
          <Pressable
            style={[
              styles.sheetBox,
              {
                backgroundColor: tokens.bg,
                borderColor: tokens.border,
                paddingBottom: Math.max(layout.insets.bottom, 16),
                paddingLeft: 18 + layout.insets.left,
                paddingRight: 18 + layout.insets.right,
                maxWidth: layout.sheetMaxWidth,
                alignSelf: layout.sheetMaxWidth ? 'center' : 'stretch',
                width: '100%',
                borderBottomLeftRadius: layout.isTablet ? 24 : 0,
                borderBottomRightRadius: layout.isTablet ? 24 : 0,
                marginBottom: layout.isTablet ? Math.max(layout.insets.bottom, 16) : 0,
              },
            ]}
            onPress={() => {}}
          >
            <View style={[styles.sheetHandle, { backgroundColor: tokens.border }]} />
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: tokens.fg, flex: 1, paddingRight: 8 }]} numberOfLines={1}>
                {title}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Close ${title}`}
                hitSlop={8}
                onPress={onClose}
                style={[styles.closeBtn, { backgroundColor: tokens.muted }]}
              >
                <Icons.X size={16} color={tokens.fg} />
              </Pressable>
            </View>
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingBottom: 8 }}
            >
              {children}
            </ScrollView>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function ScreenHeader({
  title,
  subtitle,
  onBack,
  right,
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
}) {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  return (
    <View
      style={[
        styles.screenHeader,
        {
          borderBottomColor: tokens.border,
          backgroundColor: tokens.bg,
          paddingTop: layout.headerTopPadding,
          paddingLeft: 16 + layout.insets.left,
          paddingRight: 16 + layout.insets.right,
        },
      ]}
    >
      <FocusStatusBar style="auto" />
      {onBack ? (
        <PressableScale
          onPress={onBack}
          accessibilityLabel="Go back"
          scaleTo={0.94}
          style={[styles.backBtn, { backgroundColor: tokens.card, borderColor: tokens.border }]}
        >
          <Icons.ArrowLeft size={18} color={tokens.fg} />
        </PressableScale>
      ) : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[styles.screenTitle, { color: tokens.fg }]} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={[styles.screenSub, { color: tokens.mutedFg }]} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

export function ToastOverlay() {
  const toasts = useUiStore((s) => s.toasts);
  const dismiss = useUiStore((s) => s.dismissToast);
  const layout = useResponsiveLayout();
  if (toasts.length === 0) return null;
  const latest = toasts[toasts.length - 1];
  const bg = latest.type === 'error' ? '#EF4444' : latest.type === 'info' ? '#1F1F2E' : '#22C55E';
  const IconComp = latest.type === 'error' ? Icons.AlertCircle : latest.type === 'info' ? Icons.Info : Icons.CheckCircle2;
  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.toastAnchor,
        {
          bottom: Math.max(layout.insets.bottom, 16) + 72,
          left: Math.max(layout.insets.left, 20),
          right: Math.max(layout.insets.right, 20),
        },
      ]}
    >
      <Pressable onPress={() => dismiss(latest.id)} style={[styles.toastWrap, { backgroundColor: bg }]}>
        <View style={styles.toastInner}>
          <IconComp size={16} color="#FFFFFF" />
          <Text style={styles.toastTxt}>{latest.msg}</Text>
        </View>
      </Pressable>
    </View>
  );
}

export * from './layout';
export * from './motion';
export * from './skeletons';
export * from './states';

const styles = StyleSheet.create({
  gradCard: { borderRadius: 22, padding: 18 },
  primaryBtnWrap: { borderRadius: 999, overflow: 'hidden' },
  primaryBtn: { minHeight: 50, paddingVertical: 14, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  primaryBtnTxt: { fontSize: 15, fontWeight: '700', letterSpacing: 0.1, flexShrink: 1, includeFontPadding: false },
  outlineBtn: { borderRadius: 999, borderWidth: 1, minHeight: 44, paddingVertical: 10, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  outlineBtnTxt: { fontSize: 13.5, fontWeight: '700', letterSpacing: -0.1, flexShrink: 1, includeFontPadding: false },
  btnRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minWidth: 0 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 38, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, borderWidth: 1 },
  chipGradWrap: { borderRadius: 999, overflow: 'hidden' },
  chipGradInner: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 38, paddingHorizontal: 14, paddingVertical: 8 },
  chipTxt: { fontSize: 12.5, fontWeight: '700', flexShrink: 1, includeFontPadding: false },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, alignSelf: 'flex-start' },
  pillDot: { width: 6, height: 6, borderRadius: 3 },
  pillTxt: { fontSize: 11, fontWeight: '700', includeFontPadding: false },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sectionTitle: { fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
  sectionSub: { fontSize: 12.5, marginTop: 2 },
  sectionAction: { fontSize: 13, fontWeight: '700' },
  starRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  starTxt: { fontSize: 12, fontWeight: '700', fontVariant: ['tabular-nums'] },
  starCount: { fontSize: 12, fontVariant: ['tabular-nums'] },
  emptyBox: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 26, alignItems: 'center' },
  emptyIcon: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: '700', textAlign: 'center', letterSpacing: -0.2 },
  emptyBody: { fontSize: 13.5, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  fieldLabel: { fontSize: 12.5, fontWeight: '600', marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, minHeight: 48 },
  fieldErr: { color: '#DC2626', fontSize: 12, marginTop: 4 },
  sheetBackdrop: { flex: 1, backgroundColor: 'rgba(15,15,20,0.58)', justifyContent: 'flex-end' },
  sheetBox: { borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingTop: 10, paddingHorizontal: 18, maxHeight: '86%', borderTopWidth: StyleSheet.hairlineWidth },
  sheetHandle: { width: 38, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: 10 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sheetTitle: { fontSize: 17, fontWeight: '800', letterSpacing: -0.25 },
  closeBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  screenHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth },
  backBtn: { width: 44, height: 44, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  screenTitle: { fontSize: 18, fontWeight: '800', letterSpacing: -0.3 },
  screenSub: { fontSize: 12, marginTop: 1 },
  toastAnchor: { position: 'absolute', alignItems: 'center', zIndex: 999 },
  toastWrap: { width: '100%', maxWidth: 520, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 16 },
  toastInner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  toastTxt: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '700', flexShrink: 1 },
});
