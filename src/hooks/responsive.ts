// Responsive layout, safe-area inset, and hardware-back helpers
import * as React from 'react';
import { BackHandler, Platform, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export interface EdgeInsetsLike {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface ResponsiveMetrics {
  width: number;
  height: number;
  insets: EdgeInsetsLike;
  isCompact: boolean;
  isTablet: boolean;
  isWideTablet: boolean;
  isLandscape: boolean;
  gridColumns: number;
  formMaxWidth: number | undefined;
  contentMaxWidth: number | undefined;
  sheetMaxWidth: number | undefined;
  horizontalPadding: number;
  headerTopPadding: number;
  screenTopPadding: number;
  bottomSafePadding: number;
  tabBarBottomPadding: number;
  tabBarHeight: number;
  stickySpacerHeight: number;
  getTileWidth: (columns?: number, outerPadding?: number, gap?: number, maxContainerWidth?: number) => number;
}

export function computeResponsiveMetrics(
  width: number,
  height: number,
  insets: EdgeInsetsLike,
): ResponsiveMetrics {
  const isCompact = width < 360;
  const isTablet = width >= 768;
  const isWideTablet = width >= 1024;
  const isLandscape = width > height;
  const gridColumns = isWideTablet ? 4 : isTablet ? 3 : 2;
  const formMaxWidth = isTablet ? 620 : undefined;
  const contentMaxWidth = isWideTablet ? 940 : isTablet ? 740 : undefined;
  const sheetMaxWidth = isTablet ? 580 : undefined;
  const horizontalPadding = 16 + Math.max(insets.left, insets.right);
  const headerTopPadding = Math.max(insets.top, 8) + 8;
  const screenTopPadding = Math.max(insets.top, 12) + 8;
  const bottomSafePadding = Math.max(insets.bottom, 12);
  const tabBarBottomPadding = Math.max(insets.bottom, 8);
  const tabBarHeight = 54 + tabBarBottomPadding;
  const stickySpacerHeight = 92 + bottomSafePadding;

  const getTileWidth = (
    columns = gridColumns,
    outerPadding = horizontalPadding * 2,
    gap = 10,
    maxContainerWidth = contentMaxWidth,
  ) => {
    const effectiveWidth = maxContainerWidth ? Math.min(width, maxContainerWidth) : width;
    const cols = Math.max(1, columns);
    return Math.max(110, Math.floor((effectiveWidth - outerPadding - gap * (cols - 1)) / cols));
  };

  return {
    width,
    height,
    insets,
    isCompact,
    isTablet,
    isWideTablet,
    isLandscape,
    gridColumns,
    formMaxWidth,
    contentMaxWidth,
    sheetMaxWidth,
    horizontalPadding,
    headerTopPadding,
    screenTopPadding,
    bottomSafePadding,
    tabBarBottomPadding,
    tabBarHeight,
    stickySpacerHeight,
    getTileWidth,
  };
}

export function useResponsiveLayout(): ResponsiveMetrics {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return React.useMemo(
    () => computeResponsiveMetrics(width, height, insets),
    [width, height, insets.top, insets.right, insets.bottom, insets.left],
  );
}

export const KEYBOARD_BEHAVIOR: 'padding' | 'height' = Platform.OS === 'ios' ? 'padding' : 'height';

/** Handles Android hardware back presses for screens/wizards rendered outside stack navigation or with internal steps. */
export function useHardwareBack(onBack: (() => boolean) | undefined, enabled = true): void {
  React.useEffect(() => {
    if (!enabled || !onBack || Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => sub.remove();
  }, [onBack, enabled]);
}
