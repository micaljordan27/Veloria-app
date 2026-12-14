import * as React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useNavigation, useRoute, useScrollToTop, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Award,
  Bell,
  Camera,
  Crown,
  Gift,
  Heart,
  MapPin,
  MessageSquare,
  Package,
  Palette,
  Sparkles,
  Trash2,
  Users,
  Wallet,
  Wand2,
} from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { AppearanceSection } from '../../components/theme/AppearanceSection';
import {
  Avatar,
  BottomSheet,
  Card,
  Chip,
  ConfirmDialog,
  EmptyState,
  FocusStatusBar,
  GradCard,
  GroupedList,
  ListRow,
  Money,
  OutlineButton,
  PrimaryButton,
  ResponsiveContainer,
  ScreenHeader,
  SectionHeader,
  SegmentedControl,
  StarRow,
  TextField,
} from '../../components/ui';
import { AddressSheet } from '../../components/shared/AddressSheet';
import { InviteView } from '../../components/shared/InviteView';
import { DeleteAccountView } from '../../components/shared/DeleteAccountView';
import { LANGUAGES, useLang, useT } from '../../services/i18n';
import { CUSTOMER_FLAGS, LEAD_OPTIONS } from '../../services/reminders';
import { addressShortLine, addressTitle, timeAgo } from '../../services/format';
import { useAuthStore, useCustomerStore, useUiStore } from '../../store';
import { useImageUpload, useReminders, useResponsiveLayout } from '../../hooks';
import type { CustomerStackParamList } from '../../types/navigation';

type Nav = NativeStackNavigationProp<CustomerStackParamList>;

export function ProfileScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const scrollRef = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  useScrollToTop(scrollRef);
  const t = useT();
  const lang = useLang((s) => s.lang);
  const setLang = useLang((s) => s.setLang);

  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const logoutAll = useAuthStore((s) => s.logoutAll);

  const wallet = useCustomerStore((s) => s.wallet);
  const loadWallet = useCustomerStore((s) => s.loadWallet);
  const { pickAndUpload, uploading } = useImageUpload('avatar');

  const [editOpen, setEditOpen] = React.useState(false);
  const [name, setName] = React.useState(user?.name ?? '');
  const [email, setEmail] = React.useState(user?.email ?? '');
  const [themeOpen, setThemeOpen] = React.useState(false);
  const [logoutConfirm, setLogoutConfirm] = React.useState(false);

  React.useEffect(() => {
    void loadWallet({ silent: true });
  }, [loadWallet]);

  const handleAvatar = async () => {
    const url = await pickAndUpload();
    if (url) {
      await updateProfile({ avatarUrl: url });
      useUiStore.getState().toast('Photo updated', 'success');
    }
  };

  const iconBadge = (IconComp: React.ComponentType<{ size?: number; color?: string }>) => (
    <View style={[styles.menuIcon, { backgroundColor: tokens.tintA }]}>
      <IconComp size={15} color={tokens.primary} />
    </View>
  );

  const rowGroups: {
    heading: string;
    rows: { label: string; sub?: string; Icon: React.ComponentType<{ size?: number; color?: string }>; onPress: () => void; danger?: boolean }[];
  }[] = [
    {
      heading: 'Wallet & Loyalty',
      rows: [
        { label: 'VELORIA Wallet', sub: wallet ? `Balance available` : 'Top-ups & transactions', Icon: Wallet, onPress: () => navigation.navigate('Wallet') },
        { label: 'Loyalty & Rewards', sub: 'Points balance, tiers & vouchers', Icon: Award, onPress: () => navigation.navigate('LoyaltyWallet') },
        { label: 'VIP Memberships', sub: 'Studio subscriptions & perks', Icon: Crown, onPress: () => navigation.navigate('Memberships') },
      ],
    },
    {
      heading: 'Bookings & Concierge',
      rows: [
        { label: 'Beauty Concierge AI', sub: 'Smart stylist & slot finder', Icon: Sparkles, onPress: () => navigation.navigate('Concierge') },
        { label: 'Packages & Bundles', sub: 'Bridal, party & seasonal sets', Icon: Package, onPress: () => navigation.navigate('PackagesList') },
        { label: 'Group Visits', sub: 'Friends, wedding party & corporate', Icon: Users, onPress: () => navigation.navigate('GroupsList') },
        { label: 'Consultations', sub: 'Pre-booking advisory sessions', Icon: MessageSquare, onPress: () => navigation.navigate('ConsultationsList') },
        { label: 'Custom Look Requests', sub: 'Share inspiration photos', Icon: Wand2, onPress: () => navigation.navigate('CustomDesign') },
        { label: 'Favorites', sub: 'Saved salons & pros', Icon: Heart, onPress: () => navigation.navigate('Favorites') },
      ],
    },
    {
      heading: 'Preferences & Account',
      rows: [
        { label: 'Saved Addresses', sub: 'Home, Work & doorstep pins', Icon: MapPin, onPress: () => navigation.navigate('Addresses') },
        { label: 'Notifications & Reminders', sub: 'Alerts & appointment nudges', Icon: Bell, onPress: () => navigation.navigate('Notifications') },
        { label: 'Reminder Settings', sub: 'Configure push & lead time', Icon: Bell, onPress: () => navigation.navigate('ReminderSettings') },
        { label: 'Invite & Earn', sub: 'Share referral rewards', Icon: Gift, onPress: () => navigation.navigate('Invite') },
        { label: t('Appearance'), sub: 'Light / Dark / System · 8 Palettes', Icon: Palette, onPress: () => setThemeOpen(true) },
        { label: t('Delete account'), sub: 'Request account erasure', Icon: Trash2, onPress: () => navigation.navigate('DeleteAccount'), danger: true },
      ],
    },
  ];

  return (
    <ScrollView
      ref={scrollRef}
      style={{ flex: 1, backgroundColor: tokens.bg }}
      contentContainerStyle={{
        paddingTop: layout.screenTopPadding,
        paddingHorizontal: layout.horizontalPadding,
        paddingBottom: layout.bottomSafePadding + 20,
      }}
      showsVerticalScrollIndicator={false}
    >
      <FocusStatusBar style="auto" />
      <ResponsiveContainer maxWidth={layout.contentMaxWidth}>
        <Card tone="elevated" style={{ marginBottom: 14, borderRadius: 22, padding: 18 }}>
          <View style={styles.heroRow}>
            <Pressable onPress={handleAvatar} style={{ position: 'relative' }}>
              <Avatar uri={user?.avatarUrl} name={user?.name ?? 'V'} size={66} />
              <View style={[styles.camBadge, { backgroundColor: tokens.primary }]}>
                <Camera size={11} color={tokens.primaryFg} />
              </View>
            </Pressable>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={{ fontSize: 10, fontWeight: '800', letterSpacing: 1.2, color: tokens.primary }}>VELORIA MEMBER</Text>
              <Text style={[styles.heroName, { color: tokens.fg }]} numberOfLines={1}>
                {user?.name ?? 'Guest'}
              </Text>
              <Text style={[styles.heroSub, { color: tokens.mutedFg }]} numberOfLines={1}>
                {user?.phone || user?.email}
              </Text>
            </View>
            <OutlineButton
              title={uploading ? '…' : 'Edit'}
              onPress={() => setEditOpen(true)}
              style={{ paddingVertical: 7, paddingHorizontal: 13, borderRadius: 12 }}
            />
          </View>

          <View style={[styles.bentoStats, { borderTopColor: tokens.border }]}>
            <Pressable onPress={() => navigation.navigate('Wallet')} style={styles.bentoItem}>
              <Text style={[styles.bentoLbl, { color: tokens.mutedFg }]}>Wallet</Text>
              <Money amount={wallet?.balance ?? 0} style={{ fontSize: 15, color: tokens.fg }} />
            </Pressable>
            <View style={[styles.bentoDiv, { backgroundColor: tokens.border }]} />
            <Pressable onPress={() => navigation.navigate('LoyaltyWallet')} style={styles.bentoItem}>
              <Text style={[styles.bentoLbl, { color: tokens.mutedFg }]}>Rewards</Text>
              <Text style={[styles.bentoVal, { color: tokens.primary }]}>Tiers</Text>
            </Pressable>
            <View style={[styles.bentoDiv, { backgroundColor: tokens.border }]} />
            <Pressable onPress={() => navigation.navigate('Memberships')} style={styles.bentoItem}>
              <Text style={[styles.bentoLbl, { color: tokens.mutedFg }]}>VIP Club</Text>
              <Text style={[styles.bentoVal, { color: tokens.fg }]}>Perks</Text>
            </Pressable>
          </View>
        </Card>

      <Card tone="subtle" style={{ marginBottom: 16 }}>
        <Text style={[styles.secLbl, { color: tokens.mutedFg }]}>{t('Language')}</Text>
        <SegmentedControl
          options={LANGUAGES.map((l) => ({ key: l.code, label: l.native }))}
          value={lang}
          onChange={(next) => setLang(next)}
        />
      </Card>

      {rowGroups.map((grp) => (
        <GroupedList key={grp.heading} title={grp.heading} style={{ marginBottom: 16 }}>
          {grp.rows.map(({ label, sub, Icon, onPress, danger }, idx) => (
            <ListRow
              key={label}
              leading={iconBadge(Icon)}
              title={label}
              subtitle={sub}
              danger={danger}
              divider={idx > 0}
              showChevron
              onPress={onPress}
            />
          ))}
        </GroupedList>
      ))}

      <OutlineButton title={t('Log out')} icon="LogOut" tone="danger" onPress={() => setLogoutConfirm(true)} />

      <ConfirmDialog
        visible={logoutConfirm}
        title="Sign out of VELORIA?"
        message="You can sign back in anytime using your mobile number or email."
        confirmLabel={t('Log out')}
        destructive
        onCancel={() => setLogoutConfirm(false)}
        onConfirm={() => {
          setLogoutConfirm(false);
          void logoutAll();
        }}
      />

      <BottomSheet visible={editOpen} onClose={() => setEditOpen(false)} title="Edit Profile">
        <TextField label="Name" value={name} onChangeText={setName} />
        <TextField label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <PrimaryButton
          title="Save Changes"
          onPress={async () => {
            await updateProfile({ name: name.trim(), email: email.trim() || undefined });
            setEditOpen(false);
            useUiStore.getState().toast('Profile updated', 'success');
          }}
        />
      </BottomSheet>

      <BottomSheet visible={themeOpen} onClose={() => setThemeOpen(false)} title={t('Appearance')}>
        <AppearanceSection />
      </BottomSheet>
      </ResponsiveContainer>
    </ScrollView>
  );
}

export function FavoritesScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const favorites = useCustomerStore((s) => s.favorites);
  const boot = useCustomerStore((s) => s.boot);
  const discoverResults = useCustomerStore((s) => s.discover.results);
  const toggleFavorite = useCustomerStore((s) => s.toggleFavorite);

  const pool = [...(boot?.featured ?? []), ...(boot?.nearby ?? []), ...discoverResults];
  const uniqueMap = new Map(pool.map((a) => [a.id, a]));
  const items = favorites.map((id) => uniqueMap.get(id)).filter(Boolean);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Favorites" onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer maxWidth={layout.contentMaxWidth}>
          {items.length === 0 ? (
            <EmptyState icon="Heart" title="No saved studios yet" body="Tap the heart on any artist profile to bookmark them here." />
          ) : (
            items.map((a) =>
              a ? (
                <Card key={a.id} onPress={() => navigation.navigate('ArtistDetail', { id: a.id })} style={{ marginBottom: 10 }}>
                  <View style={styles.rowBetween}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
                      <Avatar uri={a.avatarUrl} name={a.businessName} size={46} />
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={{ fontWeight: '800', fontSize: 15, color: tokens.fg }} numberOfLines={1}>
                          {a.businessName}
                        </Text>
                        <Text style={{ fontSize: 12, color: tokens.mutedFg }} numberOfLines={1}>
                          {a.area}
                        </Text>
                        <StarRow rating={a.rating} count={a.reviewCount} />
                      </View>
                    </View>
                    <OutlineButton title="Remove" onPress={() => void toggleFavorite(a.id)} style={{ paddingVertical: 6, paddingHorizontal: 10 }} />
                  </View>
                </Card>
              ) : null,
            )
          )}
        </ResponsiveContainer>
      </ScrollView>
    </View>
  );
}

export function NotificationsScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<CustomerStackParamList, 'Notifications'>>();

  const notifications = useCustomerStore((s) => s.notifications);
  const loadNotifications = useCustomerStore((s) => s.loadNotifications);
  const markAllRead = useCustomerStore((s) => s.markAllRead);
  const { active: reminders, dismiss, restore } = useReminders('customer');

  const [tab, setTab] = React.useState<'alerts' | 'reminders'>(params?.tab ?? 'alerts');

  React.useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader
        title="Notifications"
        onBack={() => navigation.goBack()}
        right={
          tab === 'alerts' ? (
            <OutlineButton title="Mark Read" onPress={() => void markAllRead()} style={{ paddingVertical: 5, paddingHorizontal: 10 }} />
          ) : (
            <OutlineButton title="Restore" onPress={restore} style={{ paddingVertical: 5, paddingHorizontal: 10 }} />
          )
        }
      />
      <ResponsiveContainer style={[styles.tabRow, { paddingHorizontal: layout.horizontalPadding }]}>
        <SegmentedControl
          options={[
            { key: 'alerts', label: 'Alerts', badge: notifications.length },
            { key: 'reminders', label: 'Reminders', badge: reminders.length },
          ]}
          value={tab}
          onChange={setTab}
          style={{ flex: 1 }}
        />
      </ResponsiveContainer>

      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer maxWidth={layout.contentMaxWidth}>
          {tab === 'alerts' ? (
            notifications.length === 0 ? (
              <EmptyState icon="Bell" title="All caught up" body="Booking approvals, payments, and alerts appear here." />
            ) : (
              notifications.map((n) => (
                <Card
                  key={n.id}
                  style={{
                    marginBottom: 10,
                    backgroundColor: n.read ? tokens.card : tokens.tintA,
                  }}
                >
                  <View style={styles.rowBetween}>
                    <Text style={{ fontWeight: '800', fontSize: 14, color: tokens.fg, flex: 1, minWidth: 0 }} numberOfLines={2}>
                      {n.title}
                    </Text>
                    <Text style={{ fontSize: 11, color: tokens.mutedFg }}>{timeAgo(n.createdAt)}</Text>
                  </View>
                  <Text style={{ fontSize: 13, color: tokens.mutedFg, marginTop: 4 }}>{n.body}</Text>
                </Card>
              ))
            )
          ) : reminders.length === 0 ? (
            <EmptyState icon="Sparkles" title="No active reminders" body="Upcoming appointments and payment nudges appear here automatically." />
          ) : (
            reminders.map((r) => (
              <Card key={r.id} style={{ marginBottom: 10 }}>
                <View style={styles.rowBetween}>
                  <Text style={{ fontWeight: '800', fontSize: 14, color: tokens.fg, flex: 1, minWidth: 0 }} numberOfLines={2}>
                    {r.title}
                  </Text>
                  {r.dueLabel ? <Chip label={r.dueLabel} active /> : null}
                </View>
                <Text style={{ fontSize: 13, color: tokens.mutedFg, marginTop: 4 }}>{r.body}</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                  {r.action && (
                    <PrimaryButton
                      title={r.action.label}
                      onPress={() => navigation.navigate('CustomerTabs', { screen: 'AppointmentsTab' })}
                      style={{ flex: 1 }}
                    />
                  )}
                  <OutlineButton title="Dismiss" onPress={() => dismiss(r)} />
                </View>
              </Card>
            ))
          )}
        </ResponsiveContainer>
      </ScrollView>
    </View>
  );
}

export function ReminderSettingsScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const flags = useCustomerStore((s) => s.reminderFlags);
  const lead = useCustomerStore((s) => s.reminderLead);
  const pushEnabled = useCustomerStore((s) => s.pushEnabled);
  const setFlag = useCustomerStore((s) => s.setReminderFlag);
  const setLead = useCustomerStore((s) => s.setReminderLead);
  const setPushEnabled = useCustomerStore((s) => s.setPushEnabled);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Reminder Settings" onBack={() => navigation.goBack()} />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer maxWidth={layout.contentMaxWidth}>
          <Card style={{ marginBottom: 14 }}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ fontWeight: '800', fontSize: 15, color: tokens.fg }}>Push Alerts</Text>
                <Text style={{ fontSize: 12, color: tokens.mutedFg }}>Live updates for approvals, payments & queues</Text>
              </View>
              <Switch value={pushEnabled} onValueChange={setPushEnabled} trackColor={{ true: tokens.primary }} />
            </View>
          </Card>

          <Card style={{ marginBottom: 14 }}>
            <Text style={[styles.secLbl, { color: tokens.mutedFg }]}>Appointment Lead Time</Text>
            <View style={styles.langRow}>
              {LEAD_OPTIONS.map((o) => (
                <Chip key={o.mins} label={o.label} active={lead === o.mins} onPress={() => setLead(o.mins)} />
              ))}
            </View>
          </Card>

          <GroupedList title="Alert Categories">
            {CUSTOMER_FLAGS.map((f, idx) => (
              <ListRow
                key={f.key}
                title={f.label}
                subtitle={f.sub}
                divider={idx > 0}
                right={
                  <Switch
                    value={flags[f.key] !== false}
                    onValueChange={(v) => setFlag(f.key, v)}
                    trackColor={{ true: tokens.primary }}
                  />
                }
              />
            ))}
          </GroupedList>
        </ResponsiveContainer>
      </ScrollView>
    </View>
  );
}

export function AddressesScreen() {
  const { tokens } = useTheme();
  const layout = useResponsiveLayout();
  const navigation = useNavigation<Nav>();
  const addresses = useCustomerStore((s) => s.addresses);
  const loadAddresses = useCustomerStore((s) => s.loadAddresses);
  const setDefaultAddress = useCustomerStore((s) => s.setDefaultAddress);
  const deleteAddress = useCustomerStore((s) => s.deleteAddress);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [deleteTargetId, setDeleteTargetId] = React.useState<string | null>(null);

  React.useEffect(() => {
    void loadAddresses();
  }, [loadAddresses]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader
        title="Saved Addresses"
        onBack={() => navigation.goBack()}
        right={<OutlineButton title="Add" onPress={() => setSheetOpen(true)} style={{ paddingVertical: 5, paddingHorizontal: 10 }} />}
      />
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingHorizontal: layout.horizontalPadding, paddingBottom: layout.bottomSafePadding + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ResponsiveContainer maxWidth={layout.contentMaxWidth}>
          {addresses.length === 0 ? (
            <EmptyState
              icon="MapPin"
              title="No saved addresses"
              body="Add Home or Work to book doorstep visits and speed up shop checkouts."
              actionLabel="Add Address"
              onAction={() => setSheetOpen(true)}
            />
          ) : (
            addresses.map((a) => (
              <Card key={a.id} style={{ marginBottom: 10 }}>
                <View style={styles.rowBetween}>
                  <Text style={{ fontWeight: '800', fontSize: 15, color: tokens.fg, flex: 1, minWidth: 0 }} numberOfLines={1}>
                    {addressTitle(a)}
                  </Text>
                  {a.isDefault ? <Chip label="Default" active /> : null}
                </View>
                <Text style={{ fontSize: 13, color: tokens.mutedFg, marginTop: 4 }}>{addressShortLine(a)}</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                  {!a.isDefault && (
                    <OutlineButton title="Set Default" onPress={() => void setDefaultAddress(a.id)} style={{ flex: 1 }} />
                  )}
                  <OutlineButton title="Delete" tone="danger" onPress={() => setDeleteTargetId(a.id)} style={{ flex: 1 }} />
                </View>
              </Card>
            ))
          )}
        </ResponsiveContainer>
      </ScrollView>
      <AddressSheet visible={sheetOpen} onClose={() => setSheetOpen(false)} />
      <ConfirmDialog
        visible={!!deleteTargetId}
        title="Delete saved address?"
        message="This address will be removed from your doorstep & delivery options."
        confirmLabel="Delete"
        destructive
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={() => {
          if (deleteTargetId) void deleteAddress(deleteTargetId);
          setDeleteTargetId(null);
        }}
      />
    </View>
  );
}

export function CustomerInviteScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const referral = useCustomerStore((s) => s.referral);
  const loading = useCustomerStore((s) => s.referralLoading);
  const loadReferral = useCustomerStore((s) => s.loadReferral);
  const recordShare = useCustomerStore((s) => s.recordShare);

  React.useEffect(() => {
    void loadReferral();
  }, [loadReferral]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Invite & Earn" onBack={() => navigation.goBack()} />
      <InviteView
        referral={referral}
        targetKind="CUSTOMER"
        loading={loading}
        onShare={(channel) => recordShare({ targetKind: 'CUSTOMER', channel })}
      />
    </View>
  );
}

export function CustomerDeleteAccountScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Delete Account" onBack={() => navigation.goBack()} />
      <DeleteAccountView />
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: 16, paddingBottom: 40 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  camBadge: { position: 'absolute', bottom: 0, right: 0, width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  heroName: { fontSize: 20, fontWeight: '800', letterSpacing: -0.3, marginTop: 2 },
  heroSub: { fontSize: 12, marginTop: 2 },
  bentoStats: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    marginTop: 16,
    paddingTop: 14,
  },
  bentoItem: { flex: 1, alignItems: 'center', gap: 3 },
  bentoDiv: { width: StyleSheet.hairlineWidth, height: 28 },
  bentoLbl: { fontSize: 11, fontWeight: '600' },
  bentoVal: { fontSize: 14, fontWeight: '800' },
  secLbl: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6, marginBottom: 8 },
  langRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  menuIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  menuTitle: { fontSize: 14, fontWeight: '700' },
  menuSub: { fontSize: 11, marginTop: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  tabRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 10 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12, gap: 10 },
});
