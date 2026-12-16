// Animated floating capsule bottom tab bar for Customer & Artist workspaces
import * as React from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useTheme } from '../components/theme/ThemeProvider';
import { useResponsiveLayout } from '../hooks/responsive';

export function FloatingTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const [barWidth, setBarWidth] = React.useState(0);
  const count = state.routes.length || 1;
  const slideAnim = React.useRef(new Animated.Value(state.index)).current;

  React.useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: state.index,
      useNativeDriver: true,
      speed: 22,
      bounciness: 5,
    }).start();
  }, [slideAnim, state.index]);

  const innerPad = 4;
  const tabSlotWidth = barWidth > innerPad * 2 ? (barWidth - innerPad * 2) / count : 0;
  const translateX =
    tabSlotWidth > 0
      ? slideAnim.interpolate({
          inputRange: state.routes.map((_, i) => i),
          outputRange: state.routes.map((_, i) => i * tabSlotWidth),
        })
      : 0;

  return (
    <View
      style={[
        styles.outerWrap,
        {
          backgroundColor: tokens.bg,
          paddingBottom: Math.max(layout.insets.bottom, 8),
          paddingHorizontal: layout.isCompact ? 8 : Math.min(18, layout.horizontalPadding),
        },
      ]}
    >
      <View
        onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
        style={[
          styles.pillBar,
          {
            backgroundColor: tokens.card,
            borderColor: tokens.border,
            maxWidth: layout.isTablet ? 640 : undefined,
          },
        ]}
      >
        {tabSlotWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.activeCapsule,
              {
                width: tabSlotWidth,
                backgroundColor: tokens.tintB,
                borderColor: 'rgba(236,30,121,0.18)',
                transform: [{ translateX }],
              },
            ]}
          />
        )}

        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const label =
            typeof options.tabBarLabel === 'string'
              ? options.tabBarLabel
              : typeof options.title === 'string'
                ? options.title
                : route.name;
          const focused = state.index === index;
          const color = focused ? tokens.accent : tokens.mutedFg;
          const badge = options.tabBarBadge;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          const onLongPress = () => {
            navigation.emit({ type: 'tabLongPress', target: route.key });
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={focused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
              onPress={onPress}
              onLongPress={onLongPress}
              android_ripple={Platform.OS === 'android' ? { color: tokens.tintA } : undefined}
              style={styles.tabBtn}
            >
              <View style={styles.iconWrap}>
                {options.tabBarIcon?.({ focused, color, size: layout.isCompact ? 18 : 20 })}
                {badge !== undefined && Number(badge) > 0 ? (
                  <View style={[styles.badgePill, { backgroundColor: tokens.accent }]}>
                    <Text style={styles.badgeTxt}>{Number(badge) > 9 ? '9+' : badge}</Text>
                  </View>
                ) : null}
              </View>
              <Text
                numberOfLines={1}
                style={[
                  styles.tabLabel,
                  {
                    color: focused ? tokens.accent : tokens.mutedFg,
                    fontSize: count >= 6 && layout.isCompact ? 8.5 : count >= 6 ? 9.5 : 10.5,
                    fontWeight: focused ? '800' : '600',
                  },
                ]}
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outerWrap: {
    paddingTop: 6,
    alignItems: 'center',
  },
  pillBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    padding: 4,
    minHeight: 58,
    position: 'relative',
    shadowColor: '#0F0F14',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  activeCapsule: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: 20,
    borderWidth: StyleSheet.hairlineWidth,
  },
  tabBtn: {
    flex: 1,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
    paddingVertical: 4,
    gap: 3,
    zIndex: 1,
    borderRadius: 20,
    overflow: 'hidden',
  },
  iconWrap: { position: 'relative', width: 28, height: 24, alignItems: 'center', justifyContent: 'center' },
  tabLabel: { letterSpacing: 0.1, textAlign: 'center', includeFontPadding: false },
  badgePill: {
    position: 'absolute',
    top: -3,
    right: -7,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    paddingHorizontal: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeTxt: { color: '#FFFFFF', fontSize: 9, fontWeight: '800' },
});
