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
import { KEYBOARD_BEHAVIOR, useResponsiveLayout } from '../../hooks/responsive';
import { FocusStatusBar } from './layout';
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

export function Card({ children, style, onPress }: { children: React.ReactNode; style?: ViewStyle; onPress?: () => void }) {
  const { tokens } = useTheme();
  const cardStyle: ViewStyle = {
    backgroundColor: tokens.card,
    borderColor: tokens.border,
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    ...Platform.select({
      ios: { shadowColor: '#1E1122', shadowOpacity: 0.06, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
      android: { elevation: 2 },
    }),
    ...style,
  };
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [cardStyle, pressed && { opacity: 0.92 }]}>
        {children}
      </Pressable>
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
  const gradColors = colors ?? [tokens.deep, tokens.plum, tokens.accent];
  const inner = (
    <LinearGradient colors={gradColors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.gradCard, style]}>
      {children}
    </LinearGradient>
  );
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [pressed && { opacity: 0.94 }]}>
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
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.primaryBtnWrap,
        isDisabled && { opacity: 0.55 },
        pressed && !isDisabled && { transform: [{ scale: 0.985 }] },
        style,
      ]}
    >
      <LinearGradient
        colors={[tokens.cta1, tokens.cta2, tokens.cta3]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.primaryBtn}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#FFFFFF" />
        ) : (
          <View style={styles.btnRow}>
            {icon && <LucideIcon name={icon} size={16} color="#FFFFFF" />}
            <Text style={styles.primaryBtnTxt} numberOfLines={1}>
              {title}
            </Text>
          </View>
        )}
      </LinearGradient>
    </Pressable>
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
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.outlineBtn,
        { borderColor, backgroundColor: tokens.card, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      <View style={styles.btnRow}>
        {icon && <LucideIcon name={icon} size={15} color={textColor} />}
        <Text style={[styles.outlineBtnTxt, { color: textColor }]} numberOfLines={1}>
          {title}
        </Text>
      </View>
    </Pressable>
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
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={[
        styles.chip,
        {
          backgroundColor: active ? tokens.primary : tokens.muted,
          borderColor: active ? tokens.primary : tokens.border,
        },
        style,
      ]}
    >
      {icon && <LucideIcon name={icon} size={13} color={active ? tokens.primaryFg : tokens.fg} />}
      <Text style={[styles.chipTxt, { color: active ? tokens.primaryFg : tokens.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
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
  return <Text style={[{ color: tokens.fg, fontWeight: '700' }, style]}>{money(amount)}</Text>;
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
    <View style={[styles.emptyBox, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
      <View style={[styles.emptyIcon, { backgroundColor: tokens.tintA }]}>
        <LucideIcon name={icon} size={24} color={tokens.primary} />
      </View>
      <Text style={[styles.emptyTitle, { color: tokens.fg }]}>{title}</Text>
      <Text style={[styles.emptyBody, { color: tokens.mutedFg }]}>{body}</Text>
      {actionLabel && onAction ? (
        <PrimaryButton title={actionLabel} onPress={onAction} style={{ marginTop: 14, alignSelf: 'stretch' }} />
      ) : null}
    </View>
  );
}

export function TextField({
  label,
  error,
  containerStyle,
  ...props
}: TextInputProps & { label?: string; error?: string; containerStyle?: ViewStyle }) {
  const { tokens } = useTheme();
  return (
    <View style={[{ marginBottom: 12 }, containerStyle]}>
      {label ? <Text style={[styles.fieldLabel, { color: tokens.mutedFg }]}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={tokens.mutedFg}
        {...props}
        style={[
          styles.input,
          {
            backgroundColor: tokens.card,
            color: tokens.fg,
            borderColor: error ? '#DC2626' : tokens.border,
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
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: tokens.fg, flex: 1, paddingRight: 8 }]} numberOfLines={1}>
                {title}
              </Text>
              <Pressable onPress={onClose} style={[styles.closeBtn, { backgroundColor: tokens.muted }]}>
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
        <Pressable onPress={onBack} style={[styles.backBtn, { backgroundColor: tokens.muted }]}>
          <Icons.ArrowLeft size={18} color={tokens.fg} />
        </Pressable>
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
  const bg = latest.type === 'error' ? '#B91C1C' : latest.type === 'info' ? '#390B38' : '#166534';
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
        <Text style={styles.toastTxt}>{latest.msg}</Text>
      </Pressable>
    </View>
  );
}

export * from './layout';

const styles = StyleSheet.create({
  gradCard: { borderRadius: 20, padding: 16 },
  primaryBtnWrap: { borderRadius: 14, overflow: 'hidden' },
  primaryBtn: { paddingVertical: 13, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  primaryBtnTxt: { color: '#FFFFFF', fontSize: 14, fontWeight: '700', flexShrink: 1 },
  outlineBtn: { borderRadius: 14, borderWidth: 1, paddingVertical: 11, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
  outlineBtnTxt: { fontSize: 13, fontWeight: '700', flexShrink: 1 },
  btnRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minWidth: 0 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  chipTxt: { fontSize: 12, fontWeight: '600', flexShrink: 1 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999, alignSelf: 'flex-start' },
  pillDot: { width: 6, height: 6, borderRadius: 3 },
  pillTxt: { fontSize: 11, fontWeight: '700' },
  sectionRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 10 },
  sectionTitle: { fontSize: 17, fontWeight: '800' },
  sectionSub: { fontSize: 12, marginTop: 2 },
  sectionAction: { fontSize: 13, fontWeight: '700' },
  starRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  starTxt: { fontSize: 12, fontWeight: '700' },
  starCount: { fontSize: 12 },
  emptyBox: { borderRadius: 18, borderWidth: 1, padding: 24, alignItems: 'center' },
  emptyIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  emptyTitle: { fontSize: 16, fontWeight: '700', textAlign: 'center' },
  emptyBody: { fontSize: 13, textAlign: 'center', marginTop: 4, lineHeight: 19 },
  fieldLabel: { fontSize: 12, fontWeight: '600', marginBottom: 5 },
  input: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 10, fontSize: 14 },
  fieldErr: { color: '#DC2626', fontSize: 11, marginTop: 4 },
  sheetBackdrop: { flex: 1, backgroundColor: 'rgba(14,7,14,0.55)', justifyContent: 'flex-end' },
  sheetBox: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18, maxHeight: '86%', borderTopWidth: 1 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sheetTitle: { fontSize: 17, fontWeight: '800' },
  closeBtn: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  screenHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1 },
  backBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  screenTitle: { fontSize: 18, fontWeight: '800' },
  screenSub: { fontSize: 12, marginTop: 1 },
  toastAnchor: { position: 'absolute', alignItems: 'center', zIndex: 999 },
  toastWrap: { width: '100%', maxWidth: 520, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center' },
  toastTxt: { color: '#FFFFFF', fontSize: 13, fontWeight: '700', textAlign: 'center' },
});
