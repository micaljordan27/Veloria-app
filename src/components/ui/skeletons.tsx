// Bespoke screen-matching shimmer skeletons for zero-jank loading states
import * as React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import { useResponsiveLayout } from '../../hooks/responsive';
import { ResponsiveContainer } from './layout';
import { SkeletonBlock } from './motion';

export function HomeSkeleton() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  return (
    <View style={{ gap: 16 }}>
      {/* Asymmetric 2-Column Bento Shimmer */}
      <View style={styles.bentoRow}>
        <SkeletonBlock width="48%" height={148} radius={20} />
        <View style={{ flex: 1, gap: 10 }}>
          <SkeletonBlock width="100%" height={69} radius={18} />
          <View style={styles.rowGap8}>
            <SkeletonBlock width="48%" height={69} radius={18} />
            <SkeletonBlock width="48%" height={69} radius={18} />
          </View>
        </View>
      </View>

      {/* Story Category Rail Shimmer */}
      <View style={styles.storyRow}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={{ alignItems: 'center', gap: 6 }}>
            <SkeletonBlock width={62} height={62} radius={20} />
            <SkeletonBlock width={48} height={10} radius={5} />
          </View>
        ))}
      </View>

      {/* Featured Carousel Shimmer */}
      <SkeletonBlock width="46%" height={18} radius={6} />
      <View style={styles.rowGap12}>
        <SkeletonBlock width={Math.min(248, layout.width - 108)} height={220} radius={22} />
        <SkeletonBlock width={140} height={220} radius={22} />
      </View>

      {/* Nearby Grouped Rows Shimmer */}
      <View style={[styles.cardBox, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.listItem, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: tokens.border }]}>
            <SkeletonBlock width={50} height={50} radius={25} />
            <View style={{ flex: 1, gap: 7 }}>
              <SkeletonBlock width="64%" height={14} radius={6} />
              <SkeletonBlock width="42%" height={11} radius={5} />
            </View>
            <SkeletonBlock width={54} height={22} radius={11} />
          </View>
        ))}
      </View>
    </View>
  );
}

export function DiscoverSkeleton({ count = 3 }: { count?: number }) {
  const { tokens } = useTheme();
  return (
    <View style={{ gap: 14 }}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.discoverCard, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
          <SkeletonBlock width="100%" height={138} radius={0} />
          <View style={{ padding: 14 }}>
            <View style={styles.discoverAvatarRow}>
              <SkeletonBlock width={54} height={54} radius={27} />
              <View style={{ flexDirection: 'row', gap: 6 }}>
                <SkeletonBlock width={56} height={24} radius={12} />
                <SkeletonBlock width={64} height={24} radius={12} />
              </View>
            </View>
            <SkeletonBlock width="62%" height={17} radius={6} style={{ marginTop: 10 }} />
            <SkeletonBlock width="38%" height={12} radius={5} style={{ marginTop: 6 }} />
            <View style={[styles.footerRow, { borderTopColor: tokens.border }]}>
              <SkeletonBlock width="45%" height={12} radius={5} />
              <SkeletonBlock width={62} height={16} radius={6} />
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

export function ShopSkeleton() {
  const layout = useResponsiveLayout();
  const tileW = layout.getTileWidth(layout.gridColumns, layout.horizontalPadding * 2, 10, layout.contentMaxWidth);
  return (
    <View style={{ gap: 18 }}>
      <View style={styles.rowGap8}>
        {[72, 92, 84, 78].map((w, i) => (
          <SkeletonBlock key={i} width={w} height={36} radius={18} />
        ))}
      </View>
      <SkeletonBlock width="100%" height={146} radius={24} />
      <SkeletonBlock width="48%" height={18} radius={6} />
      <View style={styles.gridRow}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={{ width: tileW, gap: 8, marginBottom: 8 }}>
            <SkeletonBlock width="100%" height={154} radius={20} />
            <SkeletonBlock width="55%" height={10} radius={5} />
            <SkeletonBlock width="85%" height={14} radius={5} />
            <SkeletonBlock width="45%" height={14} radius={5} />
          </View>
        ))}
      </View>
    </View>
  );
}

export function ProductDetailSkeleton() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <SkeletonBlock width="100%" height={layout.isTablet ? 370 : 300} radius={0} />
      <View style={[styles.sheetOverlap, { backgroundColor: tokens.bg }]}>
        <ResponsiveContainer style={{ paddingHorizontal: layout.horizontalPadding, gap: 14 }}>
          <SkeletonBlock width={132} height={24} radius={12} />
          <SkeletonBlock width="78%" height={24} radius={8} />
          <SkeletonBlock width="42%" height={26} radius={8} />
          <View style={styles.rowGap8}>
            <SkeletonBlock width={96} height={50} radius={14} />
            <SkeletonBlock width={96} height={50} radius={14} />
            <SkeletonBlock width={96} height={50} radius={14} />
          </View>
          <SkeletonBlock width="100%" height={44} radius={12} />
          <SkeletonBlock width="100%" height={116} radius={18} />
        </ResponsiveContainer>
      </View>
    </View>
  );
}

export function BookingListSkeleton({ count = 4 }: { count?: number }) {
  const { tokens } = useTheme();
  return (
    <View style={{ gap: 12 }}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.bookingCard, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
          <View style={styles.rowGap12}>
            <SkeletonBlock width={52} height={58} radius={15} />
            <View style={{ flex: 1, gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <SkeletonBlock width={76} height={11} radius={5} />
                <SkeletonBlock width={86} height={22} radius={11} />
              </View>
              <SkeletonBlock width="66%" height={16} radius={6} />
              <SkeletonBlock width="52%" height={12} radius={5} />
            </View>
          </View>
          <SkeletonBlock width="84%" height={13} radius={6} style={{ marginTop: 12 }} />
          <View style={[styles.footerRow, { borderTopColor: tokens.border }]}>
            <SkeletonBlock width={110} height={16} radius={6} />
            <SkeletonBlock width={76} height={32} radius={10} />
          </View>
        </View>
      ))}
    </View>
  );
}

export function DashboardSkeleton() {
  const { tokens } = useTheme();
  return (
    <View style={{ gap: 16 }}>
      <SkeletonBlock width="100%" height={164} radius={24} />
      <View style={styles.bentoRow}>
        <SkeletonBlock width="48%" height={106} radius={18} />
        <SkeletonBlock width="48%" height={106} radius={18} />
      </View>
      <View style={[styles.cardBox, { backgroundColor: tokens.card, borderColor: tokens.border, padding: 14, gap: 12 }]}>
        <SkeletonBlock width="45%" height={16} radius={6} />
        <SkeletonBlock width="100%" height={56} radius={14} />
        <SkeletonBlock width="100%" height={56} radius={14} />
      </View>
    </View>
  );
}

export function DetailSheetSkeleton({ blocks = 3 }: { blocks?: number }) {
  const layout = useResponsiveLayout();
  return (
    <View style={{ paddingHorizontal: layout.horizontalPadding, paddingTop: 16 }}>
      <ResponsiveContainer style={{ gap: 12 }}>
        <SkeletonBlock width="100%" height={122} radius={20} />
        {Array.from({ length: blocks }, (_, i) => (
          <SkeletonBlock key={i} width="100%" height={84} radius={18} />
        ))}
      </ResponsiveContainer>
    </View>
  );
}

const styles = StyleSheet.create({
  bentoRow: { flexDirection: 'row', gap: 10 },
  rowGap8: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  rowGap12: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  storyRow: { flexDirection: 'row', gap: 12 },
  cardBox: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  listItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  discoverCard: { borderRadius: 22, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  discoverAvatarRow: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: -36 },
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: StyleSheet.hairlineWidth, marginTop: 12, paddingTop: 10 },
  gridRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  sheetOverlap: { marginTop: -24, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingTop: 22, flex: 1 },
  bookingCard: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 15 },
});
