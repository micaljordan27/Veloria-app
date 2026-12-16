// Motion, skeleton loading, segmented controls, and grouped list primitives
import * as React from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Check, ChevronRight } from 'lucide-react-native';
import { useTheme } from '../theme/ThemeProvider';
import { RADIUS, TYPE } from '../../config/theme';

export function useReduceMotion(): boolean {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then((val) => {
        if (mounted) setReduced(!!val);
      })
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (val) => {
      if (mounted) setReduced(!!val);
    });
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);
  return reduced;
}

const OUTER_PRESSABLE_KEYS = new Set([
  'flex',
  'flexGrow',
  'flexShrink',
  'flexBasis',
  'width',
  'minWidth',
  'maxWidth',
  'height',
  'minHeight',
  'maxHeight',
  'aspectRatio',
  'margin',
  'marginTop',
  'marginBottom',
  'marginLeft',
  'marginRight',
  'marginHorizontal',
  'marginVertical',
  'marginStart',
  'marginEnd',
  'alignSelf',
  'position',
  'top',
  'bottom',
  'left',
  'right',
  'start',
  'end',
  'zIndex',
  'opacity',
  'backgroundColor',
  'borderColor',
  'borderTopColor',
  'borderRightColor',
  'borderBottomColor',
  'borderLeftColor',
  'borderWidth',
  'borderTopWidth',
  'borderRightWidth',
  'borderBottomWidth',
  'borderLeftWidth',
  'borderRadius',
  'borderTopLeftRadius',
  'borderTopRightRadius',
  'borderBottomLeftRadius',
  'borderBottomRightRadius',
  'borderStyle',
  'overflow',
  'shadowColor',
  'shadowOpacity',
  'shadowRadius',
  'shadowOffset',
  'elevation',
  'transform',
  'backfaceVisibility',
]);

function splitPressableStyle(style: StyleProp<ViewStyle>): {
  outerStyle: ViewStyle;
  innerStyle: ViewStyle;
} {
  const flat = StyleSheet.flatten(style) as Record<string, unknown> | undefined;
  if (!flat) {
    return { outerStyle: {}, innerStyle: { flexGrow: 1 } };
  }
  const outer: Record<string, unknown> = {};
  const inner: Record<string, unknown> = {};

  for (const [k, v] of Object.entries(flat)) {
    if (v === undefined) continue;
    if (OUTER_PRESSABLE_KEYS.has(k)) {
      outer[k] = v;
    } else {
      inner[k] = v;
    }
  }

  if (flat.minHeight !== undefined) {
    inner.minHeight = flat.minHeight;
  }
  if (flat.height !== undefined) {
    inner.height = '100%';
  }
  if (flat.borderRadius !== undefined) {
    inner.borderRadius = flat.borderRadius;
  }
  inner.flexGrow = 1;

  return {
    outerStyle: outer as ViewStyle,
    innerStyle: inner as ViewStyle,
  };
}

export function PressableScale({
  children,
  onPress,
  disabled,
  accessibilityLabel,
  hitSlop,
  scaleTo = 0.978,
  style,
}: {
  children: React.ReactNode;
  onPress?: (e: GestureResponderEvent) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  hitSlop?: number;
  scaleTo?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { tokens } = useTheme();
  const reduced = useReduceMotion();
  const scale = React.useRef(new Animated.Value(1)).current;
  const { outerStyle, innerStyle } = React.useMemo(() => splitPressableStyle(style), [style]);

  const animate = (toValue: number) => {
    if (reduced) return;
    Animated.spring(scale, {
      toValue,
      useNativeDriver: true,
      speed: 44,
      bounciness: 3,
    }).start();
  };

  return (
    <Animated.View style={[outerStyle, !reduced && { transform: [{ scale }] }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        hitSlop={hitSlop}
        android_ripple={Platform.OS === 'android' && !disabled ? { color: tokens.tintA } : undefined}
        onPress={onPress}
        disabled={disabled}
        onPressIn={() => {
          if (!disabled) animate(scaleTo);
        }}
        onPressOut={() => animate(1)}
        style={({ pressed }) => [innerStyle, pressed && !disabled && { opacity: 0.92 }]}
      >
        {children}
      </Pressable>
    </Animated.View>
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
  const reduced = useReduceMotion();
  const opacity = React.useRef(new Animated.Value(reduced ? 1 : 0)).current;
  const translateY = React.useRef(new Animated.Value(reduced ? 0 : offsetY)).current;

  React.useEffect(() => {
    if (reduced) {
      opacity.setValue(1);
      translateY.setValue(0);
      return;
    }
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 210,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 210,
        delay,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [delay, opacity, reduced, translateY]);

  return (
    <Animated.View style={[{ opacity, transform: [{ translateY }] }, style]}>
      {children}
    </Animated.View>
  );
}

export function PulseDot({ color = '#22C55E', size = 8 }: { color?: string; size?: number }) {
  const reduced = useReduceMotion();
  const ring = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (reduced) return;
    const anim = Animated.loop(
      Animated.timing(ring, {
        toValue: 1,
        duration: 1400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    );
    anim.start();
    return () => anim.stop();
  }, [reduced, ring]);

  const haloScale = ring.interpolate({ inputRange: [0, 1], outputRange: [1, 2.3] });
  const haloOpacity = ring.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] });

  return (
    <View style={{ width: size * 2, height: size * 2, alignItems: 'center', justifyContent: 'center' }}>
      {!reduced && (
        <Animated.View
          style={{
            position: 'absolute',
            width: size,
            height: size,
            borderRadius: size / 2,
            backgroundColor: color,
            opacity: haloOpacity,
            transform: [{ scale: haloScale }],
          }}
        />
      )}
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: color }} />
    </View>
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
  const { tokens, isDark } = useTheme();
  const reduced = useReduceMotion();
  const [boxWidth, setBoxWidth] = React.useState(220);
  const sweep = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (reduced) return;
    const anim = Animated.loop(
      Animated.timing(sweep, {
        toValue: 1,
        duration: 1350,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    );
    anim.start();
    return () => anim.stop();
  }, [reduced, sweep]);

  const bandW = Math.max(72, Math.round(boxWidth * 0.45));
  const translateX = sweep.interpolate({
    inputRange: [0, 1],
    outputRange: [-bandW, boxWidth + bandW],
  });

  return (
    <View
      onLayout={(e) => setBoxWidth(Math.max(80, e.nativeEvent.layout.width))}
      style={[
        {
          width,
          height,
          borderRadius: radius,
          backgroundColor: tokens.muted,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {!reduced && (
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { width: bandW, transform: [{ translateX }] },
          ]}
        >
          <LinearGradient
            colors={[
              'transparent',
              isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.58)',
              'transparent',
            ]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      )}
    </View>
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
  const reduced = useReduceMotion();
  const [trackW, setTrackW] = React.useState(0);
  const progress = React.useRef(new Animated.Value((current + 1) / Math.max(1, total))).current;

  React.useEffect(() => {
    const target = Math.min(1, Math.max(0, (current + 1) / Math.max(1, total)));
    if (reduced) {
      progress.setValue(target);
      return;
    }
    Animated.spring(progress, {
      toValue: target,
      useNativeDriver: false,
      speed: 20,
      bounciness: 4,
    }).start();
  }, [current, progress, reduced, total]);

  const fillWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, trackW],
  });

  return (
    <View style={style}>
      <View
        onLayout={(e) => setTrackW(e.nativeEvent.layout.width)}
        style={[styles.stepTrackShell, { backgroundColor: tokens.muted }]}
      >
        {trackW > 0 && (
          <Animated.View
            style={[styles.stepFill, { width: fillWidth, backgroundColor: tokens.primary }]}
          />
        )}
      </View>
      <View style={styles.stepNodesRow}>
        {Array.from({ length: total }, (_, idx) => {
          const done = idx < current;
          const active = idx === current;
          return (
            <View key={idx} style={styles.stepNodeItem}>
              <View
                style={[
                  styles.stepNodeDot,
                  {
                    backgroundColor: done || active ? tokens.primary : tokens.muted,
                    borderColor: active ? tokens.gold : 'transparent',
                  },
                ]}
              >
                {done ? (
                  <Check size={10} color={tokens.primaryFg} strokeWidth={3} />
                ) : (
                  <Text style={{ fontSize: 9, fontWeight: '800', color: active ? tokens.primaryFg : tokens.mutedFg }}>
                    {idx + 1}
                  </Text>
                )}
              </View>
              {labels?.[idx] ? (
                <Text
                  style={[
                    styles.stepNodeLbl,
                    { color: active ? tokens.fg : tokens.mutedFg, fontWeight: active ? '800' : '600' },
                  ]}
                  numberOfLines={1}
                >
                  {labels[idx]}
                </Text>
              ) : null}
            </View>
          );
        })}
      </View>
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
  const reduced = useReduceMotion();
  const [trackWidth, setTrackWidth] = React.useState(0);
  const activeIdx = Math.max(0, options.findIndex((o) => o.key === value));
  const slide = React.useRef(new Animated.Value(activeIdx)).current;

  React.useEffect(() => {
    if (reduced) {
      slide.setValue(activeIdx);
      return;
    }
    Animated.spring(slide, {
      toValue: activeIdx,
      useNativeDriver: true,
      speed: 24,
      bounciness: 5,
    }).start();
  }, [activeIdx, reduced, slide]);

  const pad = 3;
  const count = Math.max(1, options.length);
  const segW = trackWidth > pad * 2 ? (trackWidth - pad * 2) / count : 0;
  const translateX =
    segW > 0
      ? slide.interpolate({
          inputRange: options.map((_, i) => i),
          outputRange: options.map((_, i) => i * segW),
        })
      : 0;

  return (
    <View
      onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
      style={[styles.segTrack, { backgroundColor: tokens.muted, borderColor: tokens.border }, style]}
    >
      {segW > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.segIndicator,
            {
              width: segW,
              backgroundColor: tokens.card,
              borderColor: tokens.border,
              transform: [{ translateX }],
            },
          ]}
        />
      )}
      {options.map((opt) => {
        const active = opt.key === value;
        return (
          <Pressable
            key={opt.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(opt.key)}
            style={styles.segBtn}
          >
            <Text
              style={[
                styles.segTxt,
                { color: active ? tokens.fg : tokens.mutedFg, fontWeight: active ? '800' : '600' },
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
  stepTrackShell: { height: 5, borderRadius: RADIUS.pill, overflow: 'hidden', width: '100%' },
  stepFill: { height: '100%', borderRadius: RADIUS.pill },
  stepNodesRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, gap: 6 },
  stepNodeItem: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  stepNodeDot: { width: 18, height: 18, borderRadius: 9, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  stepNodeLbl: { fontSize: 11, flexShrink: 1 },
  segTrack: {
    flexDirection: 'row',
    borderRadius: RADIUS.md,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 3,
    position: 'relative',
  },
  segIndicator: {
    position: 'absolute',
    top: 3,
    bottom: 3,
    left: 3,
    borderRadius: RADIUS.sm + 1,
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#0F0F14',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  segBtn: {
    flex: 1,
    minWidth: 0,
    minHeight: 38,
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
