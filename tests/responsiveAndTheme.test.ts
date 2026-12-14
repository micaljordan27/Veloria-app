import { describe, expect, test } from 'bun:test';
import { computeResponsiveMetrics } from '../src/hooks/responsive';
import { RADIUS, SPACING, TYPE } from '../src/config/theme';

describe('responsive layout metrics and design tokens', () => {
  test('320px compact phone configures 2 columns, compact mode, and non-overflowing tile widths', () => {
    const m = computeResponsiveMetrics(320, 568, { top: 20, right: 0, bottom: 0, left: 0 });
    expect(m.isCompact).toBe(true);
    expect(m.isTablet).toBe(false);
    expect(m.gridColumns).toBe(2);
    expect(m.headerTopPadding).toBe(28);
    expect(m.tabBarHeight).toBe(62);

    const tile = m.getTileWidth(2, m.horizontalPadding * 2, 10, m.contentMaxWidth);
    expect(tile * 2 + 10 + m.horizontalPadding * 2).toBeLessThanOrEqual(320);
  });

  test('Dynamic Island phone applies safe top/bottom insets across headers, tab bars, and footers', () => {
    const m = computeResponsiveMetrics(393, 852, { top: 59, right: 0, bottom: 34, left: 0 });
    expect(m.isCompact).toBe(false);
    expect(m.isTablet).toBe(false);
    expect(m.headerTopPadding).toBe(67);
    expect(m.screenTopPadding).toBe(67);
    expect(m.tabBarBottomPadding).toBe(34);
    expect(m.tabBarHeight).toBe(88);
    expect(m.stickySpacerHeight).toBe(126);
  });

  test('tablet and wide tablet breakpoints constrain max widths and increase grid columns', () => {
    const ipad = computeResponsiveMetrics(768, 1024, { top: 24, right: 0, bottom: 20, left: 0 });
    expect(ipad.isTablet).toBe(true);
    expect(ipad.isWideTablet).toBe(false);
    expect(ipad.gridColumns).toBe(3);
    expect(ipad.formMaxWidth).toBe(620);
    expect(ipad.contentMaxWidth).toBe(740);
    expect(ipad.sheetMaxWidth).toBe(580);

    const ipadPro = computeResponsiveMetrics(1024, 1366, { top: 24, right: 0, bottom: 20, left: 0 });
    expect(ipadPro.isWideTablet).toBe(true);
    expect(ipadPro.gridColumns).toBe(4);
    expect(ipadPro.contentMaxWidth).toBe(940);
  });

  test('unified design tokens define spacing, radius, and tabular numerals', () => {
    expect(SPACING.lg).toBe(16);
    expect(RADIUS.pill).toBe(999);
    expect(TYPE.tabular.fontVariant).toContain('tabular-nums');
  });
});
