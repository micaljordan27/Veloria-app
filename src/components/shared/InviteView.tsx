import * as React from 'react';
import { Linking, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { Gift, Share2 } from 'lucide-react-native';
import { Card, GradCard, OutlineButton, PrimaryButton, ResponsiveContainer, StatusPill } from '../ui';
import { useTheme } from '../theme/ThemeProvider';
import { useUiStore } from '../../store';
import { useResponsiveLayout } from '../../hooks/responsive';
import type { ReferralView, SharePlan } from '../../types/veloria';

export function InviteView({
  referral,
  targetKind,
  onShare,
  loading,
}: {
  referral: ReferralView | null;
  targetKind: 'CUSTOMER' | 'ARTIST';
  onShare: (channel: string) => Promise<SharePlan>;
  loading?: boolean;
}) {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const [sharing, setSharing] = React.useState(false);

  const handleNativeShare = async () => {
    setSharing(true);
    try {
      const plan = await onShare('NATIVE');
      await Share.share({ message: plan.messages.native, url: plan.link });
    } catch (e) {
      useUiStore.getState().toast(e instanceof Error ? e.message : 'Share failed', 'error');
    } finally {
      setSharing(false);
    }
  };

  const handleWhatsApp = async () => {
    setSharing(true);
    try {
      const plan = await onShare('WHATSAPP');
      const wa = `https://wa.me/?text=${encodeURIComponent(plan.messages.whatsapp)}`;
      await Linking.openURL(wa);
    } catch {
      useUiStore.getState().toast('Could not open WhatsApp', 'error');
    } finally {
      setSharing(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={[
        styles.wrap,
        { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 24 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <ResponsiveContainer maxWidth={layout.contentMaxWidth}>
        <GradCard>
        <View style={styles.heroTop}>
          <Gift size={24} color="#FFFFFF" />
          <Text style={styles.heroTag}>{targetKind === 'ARTIST' ? 'Artist Network Invite' : 'Refer & Earn'}</Text>
        </View>
        <Text style={styles.heroTitle}>{referral?.campaign?.name ?? 'Share VELORIA'}</Text>
        <Text style={styles.heroSub}>
          {referral?.campaign?.rewardNote ?? 'Invite friends and earn wallet rewards after their first completed visit.'}
        </Text>
        <View style={styles.codeBox}>
          <Text style={styles.codeLbl}>YOUR INVITE CODE</Text>
          <Text style={styles.codeVal}>{referral?.code ?? (loading ? 'Loading…' : '—')}</Text>
        </View>
      </GradCard>

      <View style={styles.actions}>
        <PrimaryButton title="Share Invite Link" icon="Share2" onPress={handleNativeShare} loading={sharing} />
        <OutlineButton title="Send via WhatsApp" icon="MessageCircle" tone="primary" onPress={handleWhatsApp} />
      </View>

      <Card style={{ marginTop: 14 }}>
        <Text style={[styles.secTitle, { color: tokens.fg }]}>Referral Stats</Text>
        <View style={[styles.statGrid, layout.isCompact && styles.statGridCompact]}>
          {[
            { label: 'Shares', value: referral?.stats.shares ?? 0 },
            { label: 'Clicks', value: referral?.stats.clicks ?? 0 },
            { label: 'Signups', value: referral?.stats.signups ?? 0 },
            { label: 'Rewarded', value: referral?.stats.completed ?? 0 },
          ].map((s) => (
            <View
              key={s.label}
              style={[
                styles.statCell,
                layout.isCompact && styles.statCellCompact,
                { backgroundColor: tokens.muted },
              ]}
            >
              <Text style={[styles.statNum, { color: tokens.primary }]}>{s.value}</Text>
              <Text style={[styles.statLbl, { color: tokens.mutedFg }]} numberOfLines={1}>
                {s.label}
              </Text>
            </View>
          ))}
        </View>
      </Card>

      {(referral?.records?.length ?? 0) > 0 && (
        <Card style={{ marginTop: 14 }}>
          <View style={styles.rowHeader}>
            <Share2 size={15} color={tokens.primary} />
            <Text style={[styles.secTitle, { color: tokens.fg, marginBottom: 0 }]}>Invited Friends</Text>
          </View>
          {referral!.records.map((r) => (
            <View key={r.id} style={[styles.recRow, { borderTopColor: tokens.border }]}>
              <View style={{ flex: 1, minWidth: 0, paddingRight: 8 }}>
                <Text style={[styles.recName, { color: tokens.fg }]} numberOfLines={1}>
                  {r.inviteeName}
                </Text>
                <Text style={[styles.recRole, { color: tokens.mutedFg }]} numberOfLines={1}>
                  {r.inviteeRole}
                </Text>
              </View>
              <StatusPill status={r.status} />
            </View>
          ))}
        </Card>
      )}
      </ResponsiveContainer>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40 },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  heroTag: { color: '#FFE8F1', fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },
  heroTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800' },
  heroSub: { color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 6, lineHeight: 19 },
  codeBox: { marginTop: 14, backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 12, padding: 12, alignItems: 'center' },
  codeLbl: { color: 'rgba(255,255,255,0.75)', fontSize: 10, fontWeight: '700', letterSpacing: 1 },
  codeVal: { color: '#FFFFFF', fontSize: 20, fontWeight: '800', letterSpacing: 2, marginTop: 4 },
  actions: { gap: 10, marginTop: 14 },
  secTitle: { fontSize: 15, fontWeight: '800', marginBottom: 10 },
  statGrid: { flexDirection: 'row', gap: 8 },
  statGridCompact: { flexWrap: 'wrap' },
  statCell: { flex: 1, minWidth: 0, padding: 10, borderRadius: 12, alignItems: 'center' },
  statCellCompact: { flex: 0, flexBasis: '47%', flexGrow: 1 },
  statNum: { fontSize: 18, fontWeight: '800' },
  statLbl: { fontSize: 11, marginTop: 2 },
  rowHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  recRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1 },
  recName: { fontSize: 14, fontWeight: '700' },
  recRole: { fontSize: 11, marginTop: 2 },
});
