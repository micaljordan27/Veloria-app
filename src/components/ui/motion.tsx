// Motion, skeleton loading, segmented controls, and grouped list primitives
import * as React from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { useTheme } from '../theme/ThemeProvider';
import { RADIUS, TYPE } from '../../config/theme';

export function PressableScale({
  children,
  onPress,
  disabled,
  scaleTo = 0.978,
  style,
}: {
  children: React.ReactNode;
  onPress?: (e: GestureResponderEvent) => void;
  disabled?: boolean;
  scaleTo?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const scale = React.useRef(new Animated.Value(1)).current;

  const animate = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      speed: 42,
      bounciness: 4,
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      onPressIn={() => {
        if (!disabled) animate(scaleTo);
      }}
      onPressOut={() => animate(1)}
      style={({ pressed }) => [style, pressed && !disabled && { opacity: 0.94 }]}
    >
      <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>
    </Pressable>
  );
}

export function FadeInView({
  children,
  delay = 0,
  offsetY = 6,
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  offsetY?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const opacity = React.useRef(new Animated.Value(0)).current;
  const translateY = React.useRef(new Animated.Value(offsetY)).current;

  React.useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 240,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 240,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, opacity, translateY]);

  return (
    <Animated.View style={[{ opacity, transform: [{ translateY }] }, style]}>
      {children}
    </Animated.View>
  );
}

export function SkeletonBlock({
  width = '100%',
  height = 16,
  radius = RADIUS.sm,
  style,
}: {
  width?: number | `${number}%`;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { tokens } = useTheme();
  const pulse = React.useRef(new Animated.Value(0.45)).current;

  React.useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 0.9, duration: 750, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.45, duration: 750, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: radius,
          backgroundColor: tokens.muted,
          opacity: pulse,
        },
        style,
      ]}
    />
  );
}

export function SkeletonCard({ lines = 3, style }: { lines?: number; style?: StyleProp<ViewStyle> }) {
  const { tokens } = useTheme();
  return (
    <View style={[styles.skelCard, { backgroundColor: tokens.card, borderColor: tokens.border }, style]}>
      <SkeletonBlock width="42%" height={12} />
      <SkeletonBlock width="78%" height={18} style={{ marginTop: 10 }} />
      {lines > 2 ? <SkeletonBlock width="60%" height={12} style={{ marginTop: 8 }} /> : null}
    </View>
  );
}

export function SkeletonList({ count = 3 }: { count?: number }) {
  return (
    <View style={{ gap: 10 }}>
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} />
      ))}
    </View>
  );
}

export function StepProgressBar({
  total,
  current,
  labels,
  style,
}: {
  total: number;
  current: number;
  labels?: string[];
  style?: StyleProp<ViewStyle>;
}) {
  const { tokens } = useTheme();
  return (
    <View style={style}>
      <View style={styles.stepTrackRow}>
        {Array.from({ length: total }, (_, idx) => {
          const doneOrActive = idx <= current;
          return (
            <View
              key={idx}
              style={[
                styles.stepSegment,
                {
                  backgroundColor: doneOrActive ? tokens.primary : tokens.muted,
                  opacity: idx < current ? 0.65 : 1,
                },
              ]}
            />
          );
        })}
      </View>
      {labels?.[current] ? (
        <Text style={[styles.stepCaption, { color: tokens.mutedFg }]} numberOfLines={1}>
          Step {current + 1} of {total} · {labels[current]}
        </Text>
      ) : null}
    </View>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  style,
}: {
  options: { key: T; label: string; badge?: number }[];
  value: T;
  onChange: (next: T) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const { tokens } = useTheme();
  return (
    <View style={[styles.segTrack, { backgroundColor: tokens.muted, borderColor: tokens.border }, style]}>
      {options.map((opt) => {
        const active = opt.key === value;
        return (
          <Pressable
            key={opt.key}
            onPress={() => onChange(opt.key)}
            style={[
              styles.segBtn,
              active && {
                backgroundColor: tokens.card,
                borderColor: tokens.border,
                borderWidth: StyleSheet.hairlineWidth,
              },
            ]}
          >
            <Text
              style={[
                styles.segTxt,
                { color: active ? tokens.fg : tokens.mutedFg, fontWeight: active ? '700' : '600' },
              ]}
              numberOfLines={1}
            >
              {opt.label}
              {opt.badge !== undefined && opt.badge > 0 ? ` (${opt.badge})` : ''}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function GroupedList({
  title,
  children,
  style,
}: {
  title?: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const { tokens } = useTheme();
  return (
    <View style={style}>
      {title ? (
        <Text style={[TYPE.eyebrow, { color: tokens.mutedFg, marginBottom: 8, marginLeft: 4 }]} numberOfLines={1}>
          {title}
        </Text>
      ) : null}
      <View style={[styles.groupedBox, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
        {children}
      </View>
    </View>
  );
}

export function ListRow({
  leading,
  title,
  subtitle,
  right,
  showChevron = false,
  danger = false,
  divider = true,
  onPress,
}: {
  leading?: React.ReactNode;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  showChevron?: boolean;
  danger?: boolean;
  divider?: boolean;
  onPress?: () => void;
}) {
  const { tokens } = useTheme();
  const content = (
    <View
      style={[
        styles.listRow,
        divider && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: tokens.border },
      ]}
    >
      {leading ? <View style={styles.listLeading}>{leading}</View> : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          style={[styles.listTitle, { color: danger ? '#DC2626' : tokens.fg }]}
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text style={[styles.listSub, { color: tokens.mutedFg }]} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right}
      {showChevron ? <ChevronRight size={16} color={tokens.mutedFg} /> : null}
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [pressed && { backgroundColor: tokens.muted }]}>
        {content}
      </Pressable>
    );
  }
  return content;
}

const styles = StyleSheet.create({
  skelCard: {
    borderRadius: RADIUS.lg,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
  },
  stepTrackRow: { flexDirection: 'row', gap: 6 },
  stepSegment: { flex: 1, height: 4, borderRadius: RADIUS.pill },
  stepCaption: { fontSize: 11.5, fontWeight: '600', marginTop: 6 },
  segTrack: {
    flexDirection: 'row',
    borderRadius: RADIUS.md,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 3,
    gap: 3,
  },
  segBtn: {
    flex: 1,
    minWidth: 0,
    minHeight: 36,
    borderRadius: RADIUS.sm + 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  segTxt: { fontSize: 12.5, flexShrink: 1 },
  groupedBox: {
    borderRadius: RADIUS.lg,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    minHeight: 50,
  },
  listLeading: { alignItems: 'center', justifyContent: 'center' },
  listTitle: { fontSize: 14, fontWeight: '700' },
  listSub: { fontSize: 11.5, marginTop: 2 },
});
