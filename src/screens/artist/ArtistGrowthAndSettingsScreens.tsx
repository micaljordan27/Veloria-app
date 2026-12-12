import * as React from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  Award,
  Bell,
  ChevronRight,
  Clock,
  Crown,
  Gift,
  MapPin,
  MessageSquare,
  Package,
  Palette,
  Scissors,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import { AppearanceSection } from '../../components/theme/AppearanceSection';
import {
  Avatar,
  BottomSheet,
  Card,
  Chip,
  EmptyState,
  GradCard,
  Money,
  OutlineButton,
  PrimaryButton,
  ScreenHeader,
  StatusPill,
  TextField,
} from '../../components/ui';
import { InviteView } from '../../components/shared/InviteView';
import { DeleteAccountView } from '../../components/shared/DeleteAccountView';
import { BOOKING_MODE, BUSINESS_TYPES, PACKAGE_CATEGORY } from '../../config/constants';
import { ARTIST_FLAGS, LEAD_OPTIONS } from '../../services/reminders';
import { DAY_NAMES, fmtDate, fmtTime, money, timeAgo } from '../../services/format';
import { LANGUAGES, useLang, useT } from '../../services/i18n';
import { useArtistStore, useAuthStore, useUiStore } from '../../store';
import { useImageUpload, useReminders } from '../../hooks';
import type { ArtistStackParamList } from '../../types/navigation';

type Nav = NativeStackNavigationProp<ArtistStackParamList>;

export function PackagesManagerScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const myPackages = useArtistStore((s) => s.myPackages);
  const loadMyPackages = useArtistStore((s) => s.loadMyPackages);
  const savePackage = useArtistStore((s) => s.savePackage);
  const deletePackage = useArtistStore((s) => s.deletePackage);
  const services = useArtistStore((s) => s.services);
  const loadServices = useArtistStore((s) => s.loadServices);

  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState('');
  const [category, setCategory] = React.useState<string>('BRIDAL');
  const [price, setPrice] = React.useState('2499');
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);

  React.useEffect(() => {
    void loadMyPackages();
    void loadServices();
  }, [loadMyPackages, loadServices]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader
        title="Service Packages"
        onBack={() => navigation.goBack()}
        right={<OutlineButton title="New" onPress={() => setOpen(true)} style={{ paddingVertical: 5, paddingHorizontal: 10 }} />}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        {myPackages.map((pkg) => (
          <Card key={pkg.id} style={{ marginBottom: 10 }}>
            <View style={styles.rowBetween}>
              <Text style={{ fontWeight: '800', fontSize: 15, color: tokens.fg }}>{pkg.name}</Text>
              <Money amount={pkg.price} />
            </View>
            <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }}>
              {pkg.category} · {pkg.services.length} services · {pkg.durationMin}m
            </Text>
            <OutlineButton title="Delete" tone="danger" onPress={() => void deletePackage(pkg.id)} style={{ marginTop: 8, paddingVertical: 6 }} />
          </Card>
        ))}
      </ScrollView>

      <BottomSheet visible={open} onClose={() => setOpen(false)} title="Publish Package">
        <TextField label="Package Name" value={name} onChangeText={setName} />
        <TextField label="Bundle Price" value={price} onChangeText={setPrice} keyboardType="number-pad" />
        <View style={styles.chipsRow}>
          {Object.keys(PACKAGE_CATEGORY).map((k) => (
            <Chip key={k} label={k} active={category === k} onPress={() => setCategory(k)} />
          ))}
        </View>
        <Text style={{ fontWeight: '700', color: tokens.fg, marginVertical: 10 }}>Include Services</Text>
        <View style={styles.chipsRow}>
          {services.map((sv) => {
            const on = selectedIds.includes(sv.id);
            return (
              <Chip
                key={sv.id}
                label={sv.name}
                active={on}
                onPress={() => setSelectedIds((p) => (on ? p.filter((x) => x !== sv.id) : [...p, sv.id]))}
              />
            );
          })}
        </View>
        <PrimaryButton
          title="Publish"
          onPress={async () => {
            const lines = services
              .filter((s) => selectedIds.includes(s.id))
              .map((s) => ({ serviceId: s.id, name: s.name, price: s.basePrice, durationMin: s.durationMin }));
            if (!name.trim() || lines.length === 0) return;
            await savePackage({ name: name.trim(), category, price: Number(price) || 1999, services: lines, active: true });
            setOpen(false);
          }}
          style={{ marginTop: 14 }}
        />
      </BottomSheet>
    </View>
  );
}

export function ArtistGroupsListScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const myGroups = useArtistStore((s) => s.myGroups);
  const loadMyGroups = useArtistStore((s) => s.loadMyGroups);

  React.useEffect(() => {
    void loadMyGroups();
  }, [loadMyGroups]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Group Visits" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {myGroups.length === 0 ? (
          <EmptyState icon="Users" title="No group bookings" body="Wedding & group bookings from customers appear here." />
        ) : (
          myGroups.map((g) => (
            <Card key={g.id} onPress={() => navigation.navigate('GroupDetail', { id: g.id })} style={{ marginBottom: 10 }}>
              <View style={styles.rowBetween}>
                <Text style={{ fontWeight: '800', color: tokens.fg }}>{g.ref} · {g.customer?.name}</Text>
                <StatusPill status={g.status} />
              </View>
              <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 4 }}>
                {fmtDate(g.date)} at {fmtTime(g.time)} · {g.participants} participants
              </Text>
            </Card>
          ))
        )}
      </ScrollView>
    </View>
  );
}

export function ArtistGroupDetailScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<ArtistStackParamList, 'GroupDetail'>>();
  const myGroups = useArtistStore((s) => s.myGroups);
  const groupAction = useArtistStore((s) => s.groupAction);
  const group = myGroups.find((g) => g.id === params.id);

  if (!group) return null;

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title={group.ref} subtitle={group.customer?.name} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {group.children.map((c) => (
          <Card key={c.id} style={{ marginBottom: 8 }}>
            <View style={styles.rowBetween}>
              <Text style={{ fontWeight: '700', color: tokens.fg }}>{c.participantLabel ?? c.ref}</Text>
              <StatusPill status={c.status} />
            </View>
            <Text style={{ fontSize: 12, color: tokens.mutedFg }}>{c.services.map((s) => s.name).join(', ')}</Text>
          </Card>
        ))}
        <View style={{ gap: 8, marginTop: 12 }}>
          <PrimaryButton title="Approve All Children" onPress={() => void groupAction(group.id, 'approve')} />
          <OutlineButton title="Complete Group" onPress={() => void groupAction(group.id, 'complete')} />
        </View>
      </ScrollView>
    </View>
  );
}

export function LoyaltyManagerScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const program = useArtistStore((s) => s.loyaltyProgram);
  const stats = useArtistStore((s) => s.loyaltyStats);
  const rewards = useArtistStore((s) => s.loyaltyRewards);
  const members = useArtistStore((s) => s.loyaltyMembers);
  const loadProgram = useArtistStore((s) => s.loadLoyaltyProgram);
  const saveProgram = useArtistStore((s) => s.saveLoyaltyProgram);
  const saveReward = useArtistStore((s) => s.saveReward);
  const loadMembers = useArtistStore((s) => s.loadLoyaltyMembers);

  const [rewOpen, setRewOpen] = React.useState(false);
  const [rName, setRName] = React.useState('');
  const [rCost, setRCost] = React.useState('200');
  const [rVal, setRVal] = React.useState('150');

  React.useEffect(() => {
    void loadProgram();
    void loadMembers();
  }, [loadProgram, loadMembers]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader
        title="Loyalty Program"
        onBack={() => navigation.goBack()}
        right={<OutlineButton title="+ Reward" onPress={() => setRewOpen(true)} style={{ paddingVertical: 5, paddingHorizontal: 10 }} />}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <GradCard style={{ marginBottom: 14 }}>
          <View style={styles.rowBetween}>
            <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '800' }}>{program?.name ?? 'Studio Rewards'}</Text>
            <Switch
              value={program?.active ?? false}
              onValueChange={(active) => void saveProgram({ active })}
            />
          </View>
          <Text style={{ color: '#F2E2B8', fontSize: 13, marginTop: 6 }}>
            {stats?.members ?? 0} Members · {stats?.pointsOutstanding ?? 0} Outstanding Pts
          </Text>
        </GradCard>

        <Text style={[styles.secTitle, { color: tokens.fg }]}>Rewards ({rewards.length})</Text>
        {rewards.map((r) => (
          <Card key={r.id} style={{ marginBottom: 8 }}>
            <View style={styles.rowBetween}>
              <Text style={{ fontWeight: '700', color: tokens.fg }}>{r.name}</Text>
              <Chip label={`${r.cost} pts`} active />
            </View>
            <Text style={{ fontSize: 12, color: tokens.mutedFg }}>{r.description}</Text>
          </Card>
        ))}

        <Text style={[styles.secTitle, { color: tokens.fg, marginTop: 14 }]}>Top Members ({members.length})</Text>
        {members.slice(0, 8).map((m) => (
          <Card key={m.customerId} style={{ marginBottom: 8 }}>
            <View style={styles.rowBetween}>
              <Text style={{ fontWeight: '700', color: tokens.fg }}>{m.customerName}</Text>
              <Text style={{ fontWeight: '800', color: tokens.primary }}>{m.balance} pts</Text>
            </View>
            <Text style={{ fontSize: 12, color: tokens.mutedFg }}>{m.tierName ?? 'Member'}</Text>
          </Card>
        ))}
      </ScrollView>

      <BottomSheet visible={rewOpen} onClose={() => setRewOpen(false)} title="Create Loyalty Reward">
        <TextField label="Reward Name" value={rName} onChangeText={setRName} />
        <TextField label="Points Cost" value={rCost} onChangeText={setRCost} keyboardType="number-pad" />
        <TextField label="Discount / Credit Value" value={rVal} onChangeText={setRVal} keyboardType="number-pad" />
        <PrimaryButton
          title="Save Reward"
          onPress={async () => {
            if (!rName.trim()) return;
            await saveReward({ kind: 'DISCOUNT_FLAT', name: rName.trim(), cost: Number(rCost) || 200, value: Number(rVal) || 100 });
            setRewOpen(false);
          }}
        />
      </BottomSheet>
    </View>
  );
}

export function MembershipsManagerScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const plans = useArtistStore((s) => s.mPlans);
  const stats = useArtistStore((s) => s.mStats);
  const loadMemberships = useArtistStore((s) => s.loadMemberships);
  const savePlan = useArtistStore((s) => s.savePlan);
  const setPlanStatus = useArtistStore((s) => s.setPlanStatus);

  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState('');
  const [price, setPrice] = React.useState('1499');
  const [discountPct, setDiscountPct] = React.useState('15');

  React.useEffect(() => {
    void loadMemberships();
  }, [loadMemberships]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader
        title="VIP Memberships"
        onBack={() => navigation.goBack()}
        right={<OutlineButton title="New Plan" onPress={() => setOpen(true)} style={{ paddingVertical: 5, paddingHorizontal: 10 }} />}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <GradCard style={{ marginBottom: 14 }}>
          <Text style={{ color: '#F2E2B8', fontSize: 11, fontWeight: '800' }}>MONTHLY RECURRING REVENUE</Text>
          <Money amount={stats?.mrr ?? 0} style={{ color: '#FFFFFF', fontSize: 28, marginTop: 4 }} />
          <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 4 }}>
            {stats?.activeMembers ?? 0} Active Subscribers
          </Text>
        </GradCard>

        {plans.map((p) => (
          <Card key={p.id} style={{ marginBottom: 10 }}>
            <View style={styles.rowBetween}>
              <Text style={{ fontWeight: '800', fontSize: 15, color: tokens.fg }}>{p.name}</Text>
              <StatusPill status={p.status} />
            </View>
            <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }}>
              {money(p.price)} / {p.cycle} · {p.discountPct}% off · {p.memberCount} members
            </Text>
            <OutlineButton
              title={p.status === 'ACTIVE' ? 'Pause Plan' : 'Activate Plan'}
              onPress={() => void setPlanStatus(p.id, p.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE')}
              style={{ marginTop: 8, paddingVertical: 6 }}
            />
          </Card>
        ))}
      </ScrollView>

      <BottomSheet visible={open} onClose={() => setOpen(false)} title="Create VIP Plan">
        <TextField label="Plan Name" value={name} onChangeText={setName} />
        <TextField label="Monthly Price" value={price} onChangeText={setPrice} keyboardType="number-pad" />
        <TextField label="Service Discount %" value={discountPct} onChangeText={setDiscountPct} keyboardType="number-pad" />
        <PrimaryButton
          title="Publish Plan"
          onPress={async () => {
            if (!name.trim()) return;
            await savePlan({ name: name.trim(), tier: 'GOLD', cycle: 'MONTHLY', price: Number(price) || 1499, discountPct: Number(discountPct) || 15 });
            setOpen(false);
          }}
        />
      </BottomSheet>
    </View>
  );
}

export function EarningsScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const earnings = useArtistStore((s) => s.earnings);
  const loadEarnings = useArtistStore((s) => s.loadEarnings);

  React.useEffect(() => {
    void loadEarnings();
  }, [loadEarnings]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Earnings & Payouts" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <GradCard style={{ marginBottom: 14 }}>
          <Text style={{ color: '#F2E2B8', fontSize: 11, fontWeight: '800' }}>MONTHLY REVENUE</Text>
          <Money amount={earnings?.monthly ?? 0} style={{ color: '#FFFFFF', fontSize: 30, marginTop: 4 }} />
          <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 6 }}>
            Weekly: {money(earnings?.weekly ?? 0)} · Pending Payout: {money(earnings?.pendingPayout ?? 0)}
          </Text>
        </GradCard>

        <Text style={[styles.secTitle, { color: tokens.fg }]}>Recent Receipts</Text>
        {(earnings?.paymentHistory ?? []).slice(0, 12).map((p) => (
          <Card key={p.id} style={{ marginBottom: 8 }}>
            <View style={styles.rowBetween}>
              <Text style={{ fontWeight: '700', color: tokens.fg }}>{p.method.toUpperCase()} · {p.receiptNo ?? p.orderRef ?? p.id.slice(-6)}</Text>
              <Money amount={p.amount} />
            </View>
            <Text style={{ fontSize: 11, color: tokens.mutedFg, marginTop: 2 }}>{timeAgo(p.createdAt)} · {p.status}</Text>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

export function ServiceAreaScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const locProfile = useArtistStore((s) => s.locProfile);
  const loadLoc = useArtistStore((s) => s.loadLocationProfile);
  const saveLoc = useArtistStore((s) => s.saveLocationProfile);

  const [radius, setRadius] = React.useState('10');
  const [travelFee, setTravelFee] = React.useState('15');
  const [homeCharge, setHomeCharge] = React.useState('199');
  const [discoverable, setDiscoverable] = React.useState(true);

  React.useEffect(() => {
    void loadLoc();
  }, [loadLoc]);

  React.useEffect(() => {
    if (locProfile) {
      setRadius(String(locProfile.serviceRadiusKm));
      setTravelFee(String(locProfile.travelFeePerKm));
      setHomeCharge(String(locProfile.homeServiceCharge));
      setDiscoverable(locProfile.discoverable);
    }
  }, [locProfile]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Service Area & Travel" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card>
          <View style={styles.switchRow}>
            <Text style={{ fontWeight: '700', color: tokens.fg }}>Discoverable in Nearby Search</Text>
            <Switch value={discoverable} onValueChange={setDiscoverable} trackColor={{ true: tokens.primary }} />
          </View>
          <TextField label="Service Radius (km)" value={radius} onChangeText={setRadius} keyboardType="number-pad" />
          <TextField label="Base Home Visit Charge" value={homeCharge} onChangeText={setHomeCharge} keyboardType="number-pad" />
          <TextField label="Travel Fee per km" value={travelFee} onChangeText={setTravelFee} keyboardType="number-pad" />
          <PrimaryButton
            title="Save Service Area"
            onPress={async () => {
              await saveLoc({
                serviceRadiusKm: Number(radius) || 10,
                homeServiceCharge: Number(homeCharge) || 199,
                travelFeePerKm: Number(travelFee) || 15,
                discoverable,
              });
              useUiStore.getState().toast('Service area saved', 'success');
            }}
          />
        </Card>
      </ScrollView>
    </View>
  );
}

export function WorkingHoursScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const workHours = useArtistStore((s) => s.workHours);
  const loadWorkingHours = useArtistStore((s) => s.loadWorkingHours);
  const saveWorkingHours = useArtistStore((s) => s.saveWorkingHours);

  const [draft, setDraft] = React.useState(workHours);

  React.useEffect(() => {
    void loadWorkingHours();
  }, [loadWorkingHours]);

  React.useEffect(() => {
    if (workHours.length > 0) setDraft(workHours);
  }, [workHours]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Working Hours" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {draft.map((h) => (
          <Card key={h.dayOfWeek} style={{ marginBottom: 10 }}>
            <View style={styles.rowBetween}>
              <Text style={{ fontWeight: '800', fontSize: 15, color: tokens.fg }}>{DAY_NAMES[h.dayOfWeek]}</Text>
              <Switch
                value={!h.closed}
                onValueChange={(open) =>
                  setDraft((prev) => prev.map((x) => (x.dayOfWeek === h.dayOfWeek ? { ...x, closed: !open } : x)))
                }
                trackColor={{ true: tokens.primary }}
              />
            </View>
            {!h.closed && (
              <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 4 }}>
                Open: {fmtTime(h.open)} – {fmtTime(h.close)}
              </Text>
            )}
          </Card>
        ))}
        <PrimaryButton
          title="Save Weekly Schedule"
          onPress={async () => {
            await saveWorkingHours(draft);
            useUiStore.getState().toast('Working hours updated', 'success');
          }}
          style={{ marginTop: 8 }}
        />
      </ScrollView>
    </View>
  );
}

export function BusinessProfileScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const dashboard = useArtistStore((s) => s.dashboard);
  const saveProfile = useArtistStore((s) => s.saveProfile);
  const { pickAndUpload, uploading } = useImageUpload('avatar');

  const artist = dashboard?.artist;
  const [businessName, setBusinessName] = React.useState(artist?.businessName ?? '');
  const [bio, setBio] = React.useState(artist?.bio ?? '');
  const [businessType, setBusinessType] = React.useState(artist?.businessType ?? 'NAIL_STUDIO');
  const [bookingMode, setBookingMode] = React.useState(artist?.bookingMode ?? 'BOTH');

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Business Profile" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card>
          <OutlineButton
            title={uploading ? 'Uploading Logo…' : 'Update Studio Avatar'}
            icon="Camera"
            onPress={async () => {
              const url = await pickAndUpload();
              if (url) await saveProfile({ avatarUrl: url });
            }}
            style={{ marginBottom: 14 }}
          />
          <TextField label="Business Name" value={businessName} onChangeText={setBusinessName} />
          <TextField label="Bio" value={bio} onChangeText={setBio} multiline />
          <Text style={[styles.secTitle, { color: tokens.fg }]}>Business Type</Text>
          <View style={styles.chipsRow}>
            {Object.values(BUSINESS_TYPES).map((bt) => (
              <Chip key={bt} label={bt.replaceAll('_', ' ')} active={businessType === bt} onPress={() => setBusinessType(bt)} />
            ))}
          </View>
          <Text style={[styles.secTitle, { color: tokens.fg, marginTop: 14 }]}>Booking Mode</Text>
          <View style={styles.chipsRow}>
            {Object.values(BOOKING_MODE).map((bm) => (
              <Chip key={bm} label={bm} active={bookingMode === bm} onPress={() => setBookingMode(bm)} />
            ))}
          </View>
          <PrimaryButton
            title="Save Profile"
            onPress={async () => {
              await saveProfile({ businessName, bio, businessType, bookingMode });
              useUiStore.getState().toast('Business profile saved', 'success');
            }}
            style={{ marginTop: 16 }}
          />
        </Card>
      </ScrollView>
    </View>
  );
}

export function SellerShopScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const overview = useArtistStore((s) => s.sellerOverview);
  const loadOverview = useArtistStore((s) => s.loadSellerOverview);

  React.useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Seller Storefront" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <GradCard style={{ marginBottom: 14 }}>
          <Text style={{ color: '#F2E2B8', fontSize: 11, fontWeight: '800' }}>STOREFRONT REVENUE</Text>
          <Money amount={overview?.stats.revenue ?? 0} style={{ color: '#FFFFFF', fontSize: 28, marginTop: 4 }} />
          <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 4 }}>
            {overview?.stats.activeProducts ?? 0} Active Products · {overview?.stats.ordersTotal ?? 0} Orders
          </Text>
        </GradCard>
        <View style={{ gap: 10 }}>
          <PrimaryButton title="Manage Products Catalog" icon="ShoppingBag" onPress={() => navigation.navigate('SellerProducts')} />
          <OutlineButton title="Manage Orders & Returns" icon="Package" tone="primary" onPress={() => navigation.navigate('SellerOrders')} />
        </View>
      </ScrollView>
    </View>
  );
}

export function SellerProductsScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const products = useArtistStore((s) => s.sellerProducts);
  const categories = useArtistStore((s) => s.sellerCategories);
  const loadProducts = useArtistStore((s) => s.loadSellerProducts);
  const saveProduct = useArtistStore((s) => s.saveSellerProduct);

  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState('');
  const [price, setPrice] = React.useState('799');
  const [stock, setStock] = React.useState('15');

  React.useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader
        title="Storefront Products"
        onBack={() => navigation.goBack()}
        right={<OutlineButton title="Add" onPress={() => setOpen(true)} style={{ paddingVertical: 5, paddingHorizontal: 10 }} />}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        {products.map((p) => (
          <Card key={p.id} style={{ marginBottom: 10 }}>
            <View style={styles.rowBetween}>
              <Text style={{ fontWeight: '800', fontSize: 15, color: tokens.fg }}>{p.name}</Text>
              <Money amount={p.price} />
            </View>
            <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }}>
              {p.categoryName} · Stock: {p.stockTotal} · {p.status}
            </Text>
          </Card>
        ))}
      </ScrollView>

      <BottomSheet visible={open} onClose={() => setOpen(false)} title="Add Retail Product">
        <TextField label="Product Name" value={name} onChangeText={setName} />
        <TextField label="Price" value={price} onChangeText={setPrice} keyboardType="number-pad" />
        <TextField label="Stock Quantity" value={stock} onChangeText={setStock} keyboardType="number-pad" />
        <PrimaryButton
          title="Save Product"
          onPress={async () => {
            if (!name.trim() || !categories[0]) return;
            await saveProduct({
              name: name.trim(),
              categoryId: categories[0].id,
              price: Number(price) || 799,
              stock: Number(stock) || 10,
              status: 'ACTIVE',
            });
            setOpen(false);
            setName('');
          }}
        />
      </BottomSheet>
    </View>
  );
}

export function SellerOrdersScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const orders = useArtistStore((s) => s.sellerOrders);
  const loadOrders = useArtistStore((s) => s.loadSellerOrders);
  const itemAction = useArtistStore((s) => s.sellerItemAction);

  React.useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Storefront Orders" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {orders.length === 0 ? (
          <EmptyState icon="Package" title="No storefront orders" body="Product orders from customers appear here." />
        ) : (
          orders.map((it) => (
            <Card key={it.id} style={{ marginBottom: 10 }}>
              <View style={styles.rowBetween}>
                <Text style={{ fontWeight: '800', color: tokens.fg }}>{it.orderRef} · {it.name}</Text>
                <StatusPill status={it.status} />
              </View>
              <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }}>
                Qty: {it.qty} · {it.shipTo.recipientName}
              </Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                {it.status === 'PLACED' && <PrimaryButton title="Confirm" onPress={() => void itemAction(it.id, 'confirm')} style={{ flex: 1 }} />}
                {it.status === 'CONFIRMED' && <PrimaryButton title="Pack" onPress={() => void itemAction(it.id, 'pack')} style={{ flex: 1 }} />}
                {it.status === 'PACKED' && <PrimaryButton title="Ship" onPress={() => void itemAction(it.id, 'ship')} style={{ flex: 1 }} />}
                {it.status === 'SHIPPED' && <PrimaryButton title="Mark Delivered" onPress={() => void itemAction(it.id, 'deliver')} style={{ flex: 1 }} />}
              </View>
            </Card>
          ))
        )}
      </ScrollView>
    </View>
  );
}

export function MoreScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const t = useT();
  const lang = useLang((s) => s.lang);
  const setLang = useLang((s) => s.setLang);
  const session = useAuthStore((s) => s.artistSession);
  const logoutAll = useAuthStore((s) => s.logoutAll);
  const [themeOpen, setThemeOpen] = React.useState(false);

  const items: { label: string; Icon: React.ComponentType<{ size?: number; color?: string }>; onPress: () => void }[] = [
    { label: t('Staff & team'), Icon: Users, onPress: () => navigation.navigate('StaffManager') },
    { label: 'Service Menu', Icon: Scissors, onPress: () => navigation.navigate('ServicesManager') },
    { label: t('Portfolio'), Icon: Sparkles, onPress: () => navigation.navigate('Portfolio') },
    { label: t('Customers'), Icon: Users, onPress: () => navigation.navigate('CustomersCRM') },
    { label: t('Consultations'), Icon: MessageSquare, onPress: () => navigation.navigate('ConsultationsInbox') },
    { label: t('Packages'), Icon: Package, onPress: () => navigation.navigate('PackagesManager') },
    { label: t('Group visits'), Icon: Users, onPress: () => navigation.navigate('GroupsList') },
    { label: t('Loyalty program'), Icon: Award, onPress: () => navigation.navigate('LoyaltyManager') },
    { label: t('Memberships'), Icon: Crown, onPress: () => navigation.navigate('MembershipsManager') },
    { label: t('Storefront'), Icon: ShoppingBag, onPress: () => navigation.navigate('SellerShop') },
    { label: t('Earnings'), Icon: Wallet, onPress: () => navigation.navigate('Earnings') },
    { label: t('Service area'), Icon: MapPin, onPress: () => navigation.navigate('ServiceArea') },
    { label: t('Working hours'), Icon: Clock, onPress: () => navigation.navigate('WorkingHours') },
    { label: t('Business profile'), Icon: Store, onPress: () => navigation.navigate('BusinessProfile') },
    { label: t('Notifications'), Icon: Bell, onPress: () => navigation.navigate('Notifications') },
    { label: t('Reminder settings'), Icon: Bell, onPress: () => navigation.navigate('ReminderSettings') },
    { label: t('Invite an artist'), Icon: Gift, onPress: () => navigation.navigate('Invite') },
    { label: t('Appearance'), Icon: Palette, onPress: () => setThemeOpen(true) },
    { label: t('Delete account'), Icon: Trash2, onPress: () => navigation.navigate('DeleteAccount') },
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: tokens.bg }} contentContainerStyle={styles.scroll}>
      <GradCard style={{ marginTop: 38, marginBottom: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Avatar uri={session?.avatarUrl} name={session?.businessName ?? 'Studio'} size={54} />
          <View style={{ flex: 1 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '800' }}>{session?.businessName}</Text>
            <Text style={{ color: '#F2E2B8', fontSize: 12 }}>{session?.status}</Text>
          </View>
        </View>
      </GradCard>

      <Card style={{ marginBottom: 14 }}>
        <Text style={[styles.secTitle, { color: tokens.fg }]}>{t('Language')}</Text>
        <View style={styles.chipsRow}>
          {LANGUAGES.map((l) => (
            <Chip key={l.code} label={l.native} active={lang === l.code} onPress={() => setLang(l.code)} />
          ))}
        </View>
      </Card>

      <Card style={{ padding: 0, overflow: 'hidden', marginBottom: 16 }}>
        {items.map(({ label, Icon, onPress }, i) => (
          <Pressable
            key={label}
            onPress={onPress}
            style={[styles.menuRow, i > 0 && { borderTopWidth: 1, borderTopColor: tokens.border }]}
          >
            <Icon size={16} color={tokens.primary} />
            <Text style={{ flex: 1, fontSize: 14, fontWeight: '700', color: tokens.fg }}>{label}</Text>
            <ChevronRight size={16} color={tokens.mutedFg} />
          </Pressable>
        ))}
      </Card>

      <OutlineButton title={t('Log out')} tone="danger" icon="LogOut" onPress={() => void logoutAll()} />

      <BottomSheet visible={themeOpen} onClose={() => setThemeOpen(false)} title={t('Appearance')}>
        <AppearanceSection />
      </BottomSheet>
    </ScrollView>
  );
}

export function ArtistNotificationsScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const notifications = useArtistStore((s) => s.notifications);
  const loadNotifications = useArtistStore((s) => s.loadNotifications);
  const markAllRead = useArtistStore((s) => s.markAllRead);
  const { active: reminders, dismiss, restore } = useReminders('artist');
  const [tab, setTab] = React.useState<'alerts' | 'reminders'>('alerts');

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
      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 10 }}>
        <Chip label={`Alerts (${notifications.length})`} active={tab === 'alerts'} onPress={() => setTab('alerts')} />
        <Chip label={`Reminders (${reminders.length})`} active={tab === 'reminders'} onPress={() => setTab('reminders')} />
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        {(tab === 'alerts' ? notifications : reminders).map((item) => (
          <Card key={item.id} style={{ marginBottom: 10 }}>
            <Text style={{ fontWeight: '800', color: tokens.fg }}>{item.title}</Text>
            <Text style={{ fontSize: 13, color: tokens.mutedFg, marginTop: 4 }}>{item.body}</Text>
            {'urgency' in item && (
              <OutlineButton title="Dismiss" onPress={() => dismiss(item)} style={{ marginTop: 8, paddingVertical: 5 }} />
            )}
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

export function ArtistReminderSettingsScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const flags = useArtistStore((s) => s.reminderFlags);
  const lead = useArtistStore((s) => s.reminderLead);
  const setFlag = useArtistStore((s) => s.setReminderFlag);
  const setLead = useArtistStore((s) => s.setReminderLead);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Reminder Settings" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={{ marginBottom: 12 }}>
          <Text style={[styles.secTitle, { color: tokens.fg }]}>Lead Time</Text>
          <View style={styles.chipsRow}>
            {LEAD_OPTIONS.map((o) => (
              <Chip key={o.mins} label={o.label} active={lead === o.mins} onPress={() => setLead(o.mins)} />
            ))}
          </View>
        </Card>
        <Card>
          {ARTIST_FLAGS.map((f, i) => (
            <View key={f.key} style={[styles.switchRow, i > 0 && { borderTopWidth: 1, borderTopColor: tokens.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: tokens.fg }}>{f.label}</Text>
                <Text style={{ fontSize: 12, color: tokens.mutedFg }}>{f.sub}</Text>
              </View>
              <Switch value={flags[f.key] !== false} onValueChange={(v) => setFlag(f.key, v)} trackColor={{ true: tokens.primary }} />
            </View>
          ))}
        </Card>
      </ScrollView>
    </View>
  );
}

export function ArtistInviteScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const referral = useArtistStore((s) => s.referral);
  const loading = useArtistStore((s) => s.referralLoading);
  const loadReferral = useArtistStore((s) => s.loadReferral);
  const recordShare = useArtistStore((s) => s.recordShare);

  React.useEffect(() => {
    void loadReferral();
  }, [loadReferral]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Invite an Artist" onBack={() => navigation.goBack()} />
      <InviteView
        referral={referral}
        targetKind="ARTIST"
        loading={loading}
        onShare={(channel) => recordShare({ targetKind: 'ARTIST', channel })}
      />
    </View>
  );
}

export function ArtistDeleteAccountScreen() {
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
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  secTitle: { fontSize: 15, fontWeight: '800', marginBottom: 8 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10 },
  menuRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
});
