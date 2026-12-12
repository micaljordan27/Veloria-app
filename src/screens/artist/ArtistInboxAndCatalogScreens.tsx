import * as React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute, type RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MessageCircle, Plus, Trash2 } from 'lucide-react-native';
import { useTheme } from '../../components/theme/ThemeProvider';
import {
  Avatar,
  BottomSheet,
  Card,
  Chip,
  EmptyState,
  Money,
  OutlineButton,
  PrimaryButton,
  ScreenHeader,
  StatusPill,
  TextField,
} from '../../components/ui';
import { CATEGORIES, STAFF_ROLES } from '../../config/constants';
import { resolveMediaUrl } from '../../services/apiClient';
import { fmtTime, money, timeAgo, todayStr } from '../../services/format';
import { useArtistStore, useUiStore } from '../../store';
import { useImageUpload } from '../../hooks';
import type { ArtistStackParamList } from '../../types/navigation';

type Nav = NativeStackNavigationProp<ArtistStackParamList>;

export function InboxScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const conversations = useArtistStore((s) => s.conversations);
  const waConn = useArtistStore((s) => s.waConnection);
  const loadConversations = useArtistStore((s) => s.loadConversations);
  const connectWhatsApp = useArtistStore((s) => s.connectWhatsApp);
  const simulateWhatsApp = useArtistStore((s) => s.simulateWhatsApp);

  const [simOpen, setSimOpen] = React.useState(false);
  const [simName, setSimName] = React.useState('Riya Sharma');
  const [simMsg, setSimMsg] = React.useState('Hi, do you have a gel manicure slot tomorrow at 3 PM?');

  React.useEffect(() => {
    void loadConversations();
  }, [loadConversations]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <View style={[styles.header, { borderBottomColor: tokens.border }]}>
        <View style={styles.rowBetween}>
          <Text style={[styles.title, { color: tokens.fg }]}>WhatsApp Inbox</Text>
          <OutlineButton title="Test Webhook" onPress={() => setSimOpen(true)} style={{ paddingVertical: 6, paddingHorizontal: 10 }} />
        </View>
        <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 4 }}>
          {waConn?.status === 'CONNECTED' ? `Connected: ${waConn.phoneNumber}` : 'Cloud API ready'}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {conversations.length === 0 ? (
          <EmptyState
            icon="MessageCircle"
            title="No WhatsApp enquiries yet"
            body="Connect your WhatsApp Business number or simulate an incoming message."
            actionLabel="Connect Demo Number"
            onAction={() => void connectWhatsApp('+919820011001', 'Studio WhatsApp')}
          />
        ) : (
          conversations.map((c) => (
            <Card key={c.id} onPress={() => navigation.navigate('WaThread', { id: c.id })} style={{ marginBottom: 10 }}>
              <View style={styles.rowBetween}>
                <Text style={{ fontWeight: '800', fontSize: 15, color: tokens.fg }}>{c.customerName}</Text>
                <Text style={{ fontSize: 11, color: tokens.mutedFg }}>{timeAgo(c.lastMessageAt)}</Text>
              </View>
              <View style={[styles.rowBetween, { marginTop: 4 }]}>
                <Text style={{ fontSize: 13, color: tokens.mutedFg, flex: 1 }} numberOfLines={1}>
                  {c.lastMessage ?? c.customerPhone}
                </Text>
                {c.unread > 0 && <Chip label={`${c.unread} new`} active />}
              </View>
            </Card>
          ))
        )}
      </ScrollView>

      <BottomSheet visible={simOpen} onClose={() => setSimOpen(false)} title="Simulate Customer Enquiry">
        <TextField label="Customer Name" value={simName} onChangeText={setSimName} />
        <TextField label="Message" value={simMsg} onChangeText={setSimMsg} multiline />
        <PrimaryButton
          title="Send Simulated Message"
          onPress={async () => {
            await simulateWhatsApp(simMsg, simName);
            setSimOpen(false);
          }}
        />
      </BottomSheet>
    </View>
  );
}

export function WaThreadScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<ArtistStackParamList, 'WaThread'>>();
  const thread = useArtistStore((s) => s.thread);
  const loadThread = useArtistStore((s) => s.loadThread);
  const sendReply = useArtistStore((s) => s.sendReply);
  const convertEnquiry = useArtistStore((s) => s.convertEnquiry);
  const markConvRead = useArtistStore((s) => s.markConvRead);

  const [reply, setReply] = React.useState('');
  const [convOpen, setConvOpen] = React.useState(false);
  const [date, setDate] = React.useState(todayStr());
  const [time, setTime] = React.useState('15:00');
  const [svc, setSvc] = React.useState('Gel Manicure');

  React.useEffect(() => {
    void loadThread(params.id);
    void markConvRead(params.id);
  }, [params.id, loadThread, markConvRead]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader
        title={thread?.conversation.customerName ?? 'Thread'}
        subtitle={thread?.conversation.customerPhone}
        onBack={() => navigation.goBack()}
        right={<OutlineButton title="Book" onPress={() => setConvOpen(true)} style={{ paddingVertical: 5, paddingHorizontal: 10 }} />}
      />

      <ScrollView contentContainerStyle={styles.scroll}>
        {(thread?.messages ?? []).map((m) => (
          <View
            key={m.id}
            style={[
              styles.bubble,
              {
                alignSelf: m.fromCustomer ? 'flex-start' : 'flex-end',
                backgroundColor: m.fromCustomer ? tokens.card : tokens.primary,
                borderColor: tokens.border,
              },
            ]}
          >
            <Text style={{ color: m.fromCustomer ? tokens.fg : tokens.primaryFg, fontSize: 13 }}>{m.text}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={[styles.chatBar, { backgroundColor: tokens.card, borderTopColor: tokens.border }]}>
        <TextField value={reply} onChangeText={setReply} placeholder="Reply on WhatsApp…" containerStyle={{ flex: 1, marginBottom: 0 }} />
        <PrimaryButton
          title="Send"
          onPress={async () => {
            if (!reply.trim()) return;
            await sendReply(params.id, reply.trim());
            setReply('');
          }}
        />
      </View>

      <BottomSheet visible={convOpen} onClose={() => setConvOpen(false)} title="Convert to Booking">
        <TextField label="Service" value={svc} onChangeText={setSvc} />
        <TextField label="Date (YYYY-MM-DD)" value={date} onChangeText={setDate} />
        <TextField label="Time (HH:mm)" value={time} onChangeText={setTime} />
        <PrimaryButton
          title="Create Booking Request"
          onPress={async () => {
            await convertEnquiry(params.id, { date, time, serviceName: svc });
            setConvOpen(false);
            useUiStore.getState().toast('Booking request created', 'success');
          }}
        />
      </BottomSheet>
    </View>
  );
}

export function StaffManagerScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const staff = useArtistStore((s) => s.staff);
  const loadStaff = useArtistStore((s) => s.loadStaff);
  const saveStaff = useArtistStore((s) => s.saveStaff);
  const deleteStaff = useArtistStore((s) => s.deleteStaff);

  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState('');
  const [role, setRole] = React.useState<string>('STYLIST');
  const [phone, setPhone] = React.useState('');

  React.useEffect(() => {
    void loadStaff();
  }, [loadStaff]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader
        title="Staff & Team"
        onBack={() => navigation.goBack()}
        right={<OutlineButton title="Add" onPress={() => setOpen(true)} style={{ paddingVertical: 5, paddingHorizontal: 10 }} />}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        {staff.map((st) => (
          <Card key={st.id} style={{ marginBottom: 10 }}>
            <View style={styles.rowBetween}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Avatar uri={st.avatarUrl} name={st.name} size={44} />
                <View>
                  <Text style={{ fontWeight: '800', fontSize: 15, color: tokens.fg }}>{st.name}</Text>
                  <Text style={{ fontSize: 12, color: tokens.mutedFg }}>{st.role} · {st.experienceYears}y exp</Text>
                </View>
              </View>
              <Pressable onPress={() => void deleteStaff(st.id)}>
                <Trash2 size={16} color="#DC2626" />
              </Pressable>
            </View>
          </Card>
        ))}
      </ScrollView>

      <BottomSheet visible={open} onClose={() => setOpen(false)} title="Add Team Member">
        <TextField label="Full Name" value={name} onChangeText={setName} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          {Object.values(STAFF_ROLES).map((r) => (
            <Chip key={r} label={r} active={role === r} onPress={() => setRole(r)} />
          ))}
        </View>
        <TextField label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <PrimaryButton
          title="Save Staff Member"
          onPress={async () => {
            if (!name.trim()) return;
            await saveStaff({ name: name.trim(), role, phone: phone.trim() || undefined, acceptsQueue: true, active: true });
            setOpen(false);
            setName('');
          }}
        />
      </BottomSheet>
    </View>
  );
}

export function ServicesManagerScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const services = useArtistStore((s) => s.services);
  const loadServices = useArtistStore((s) => s.loadServices);
  const saveService = useArtistStore((s) => s.saveService);
  const deleteService = useArtistStore((s) => s.deleteService);

  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState('');
  const [price, setPrice] = React.useState('999');
  const [duration, setDuration] = React.useState('45');
  const [catKey, setCatKey] = React.useState<string>(CATEGORIES[0].key);

  React.useEffect(() => {
    void loadServices();
  }, [loadServices]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader
        title="Service Menu"
        onBack={() => navigation.goBack()}
        right={<OutlineButton title="Add" onPress={() => setOpen(true)} style={{ paddingVertical: 5, paddingHorizontal: 10 }} />}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        {services.map((sv) => (
          <Card key={sv.id} style={{ marginBottom: 10 }}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', fontSize: 15, color: tokens.fg }}>{sv.name}</Text>
                <Text style={{ fontSize: 12, color: tokens.mutedFg }}>{sv.durationMin} min · {sv.categoryKey}</Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <Money amount={sv.basePrice} />
                <Pressable onPress={() => void deleteService(sv.id)}>
                  <Trash2 size={15} color="#DC2626" />
                </Pressable>
              </View>
            </View>
          </Card>
        ))}
      </ScrollView>

      <BottomSheet visible={open} onClose={() => setOpen(false)} title="New Service">
        <TextField label="Service Name" value={name} onChangeText={setName} />
        <TextField label="Base Price" value={price} onChangeText={setPrice} keyboardType="number-pad" />
        <TextField label="Duration (minutes)" value={duration} onChangeText={setDuration} keyboardType="number-pad" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {CATEGORIES.slice(0, 12).map((c) => (
              <Chip key={c.key} label={c.label} active={catKey === c.key} onPress={() => setCatKey(c.key)} />
            ))}
          </View>
        </ScrollView>
        <PrimaryButton
          title="Save Service"
          onPress={async () => {
            if (!name.trim()) return;
            await saveService({
              name: name.trim(),
              categoryKey: catKey,
              basePrice: Number(price) || 500,
              durationMin: Number(duration) || 45,
              active: true,
              homeAvailable: true,
            });
            setOpen(false);
            setName('');
          }}
        />
      </BottomSheet>
    </View>
  );
}

export function PortfolioScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const portfolio = useArtistStore((s) => s.portfolio);
  const loadPortfolio = useArtistStore((s) => s.loadPortfolio);
  const addPortfolio = useArtistStore((s) => s.addPortfolio);
  const deletePortfolio = useArtistStore((s) => s.deletePortfolio);
  const { pickAndUpload, uploading } = useImageUpload('portfolio');

  React.useEffect(() => {
    void loadPortfolio();
  }, [loadPortfolio]);

  const handleUpload = async () => {
    const url = await pickAndUpload();
    if (url) {
      await addPortfolio({ imageUrl: url, title: 'Studio Work', category: 'nails' });
      useUiStore.getState().toast('Photo added to portfolio', 'success');
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader
        title="Portfolio Gallery"
        onBack={() => navigation.goBack()}
        right={<OutlineButton title={uploading ? '…' : 'Upload'} onPress={handleUpload} style={{ paddingVertical: 5, paddingHorizontal: 10 }} />}
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.portGrid}>
          {portfolio.map((p) => {
            const uri = resolveMediaUrl(p.imageUrl);
            return (
              <Card key={p.id} style={{ width: '48%', padding: 8 }}>
                {uri ? <Image source={{ uri }} style={{ width: '100%', height: 130, borderRadius: 10 }} /> : null}
                <View style={[styles.rowBetween, { marginTop: 6 }]}>
                  <Text style={{ fontWeight: '700', fontSize: 12, color: tokens.fg, flex: 1 }} numberOfLines={1}>
                    {p.title}
                  </Text>
                  <Pressable onPress={() => void deletePortfolio(p.id)}>
                    <Trash2 size={14} color="#DC2626" />
                  </Pressable>
                </View>
              </Card>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

export function CustomersCRMScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const customers = useArtistStore((s) => s.customers);
  const loadCustomers = useArtistStore((s) => s.loadCustomers);
  const saveCustomerNote = useArtistStore((s) => s.saveCustomerNote);

  const [editId, setEditId] = React.useState<string | null>(null);
  const [note, setNote] = React.useState('');

  React.useEffect(() => {
    void loadCustomers();
  }, [loadCustomers]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Customers CRM" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {customers.map((c) => (
          <Card key={c.id} style={{ marginBottom: 10 }}>
            <View style={styles.rowBetween}>
              <Text style={{ fontWeight: '800', fontSize: 15, color: tokens.fg }}>{c.name}</Text>
              <Money amount={c.totalSpent} />
            </View>
            <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 2 }}>
              {c.phone} · {c.bookingCount} visits
            </Text>
            {c.note ? <Text style={{ fontSize: 12, color: tokens.primary, marginTop: 6 }}>Note: {c.note}</Text> : null}
            <OutlineButton
              title={c.note ? 'Edit Note' : 'Add Client Note'}
              onPress={() => {
                setEditId(c.id);
                setNote(c.note ?? '');
              }}
              style={{ marginTop: 8, paddingVertical: 6 }}
            />
          </Card>
        ))}
      </ScrollView>

      <BottomSheet visible={!!editId} onClose={() => setEditId(null)} title="Client Note">
        <TextField label="Notes / Formula / Preferences" value={note} onChangeText={setNote} multiline />
        <PrimaryButton
          title="Save Note"
          onPress={async () => {
            if (!editId) return;
            await saveCustomerNote(editId, note);
            setEditId(null);
          }}
        />
      </BottomSheet>
    </View>
  );
}

export function ConsultationsInboxScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const consultations = useArtistStore((s) => s.consultations);
  const loadConsultations = useArtistStore((s) => s.loadConsultations);

  React.useEffect(() => {
    void loadConsultations();
  }, [loadConsultations]);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title="Consultations Inbox" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {consultations.map((c) => (
          <Card key={c.id} onPress={() => navigation.navigate('ConsultationDetail', { id: c.id })} style={{ marginBottom: 10 }}>
            <View style={styles.rowBetween}>
              <Text style={{ fontWeight: '800', color: tokens.fg }}>{c.ref} · {c.customer?.name}</Text>
              <StatusPill status={c.status} />
            </View>
            <Text style={{ fontSize: 12, color: tokens.mutedFg, marginTop: 4 }} numberOfLines={2}>
              {c.requirements}
            </Text>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

export function ArtistConsultationDetailScreen() {
  const { tokens } = useTheme();
  const navigation = useNavigation<Nav>();
  const { params } = useRoute<RouteProp<ArtistStackParamList, 'ConsultationDetail'>>();
  const c = useArtistStore((s) => s.consultation);
  const loadConsultation = useArtistStore((s) => s.loadConsultation);
  const action = useArtistStore((s) => s.consultationAction);
  const sendMessage = useArtistStore((s) => s.sendConsultationMessage);

  const [msg, setMsg] = React.useState('');

  React.useEffect(() => {
    void loadConsultation(params.id);
  }, [params.id, loadConsultation]);

  if (!c) return null;

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <ScreenHeader title={c.ref} subtitle={c.customer?.name} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={{ marginBottom: 12 }}>
          <StatusPill status={c.status} />
          <Text style={{ fontSize: 13, color: tokens.fg, marginTop: 8 }}>{c.requirements}</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            {c.status === 'REQUESTED' && (
              <>
                <PrimaryButton title="Accept" onPress={() => void action(c.id, 'accept')} style={{ flex: 1 }} />
                <OutlineButton title="Decline" tone="danger" onPress={() => void action(c.id, 'decline', { reason: 'Unavailable' })} style={{ flex: 1 }} />
              </>
            )}
            {c.status === 'SCHEDULED' && (
              <PrimaryButton title="Complete" onPress={() => void action(c.id, 'complete', { outcome: 'Recommended studio set' })} style={{ flex: 1 }} />
            )}
          </View>
        </Card>

        {(c.messages ?? []).map((m) => (
          <View
            key={m.id}
            style={[
              styles.bubble,
              {
                alignSelf: m.fromCustomer ? 'flex-start' : 'flex-end',
                backgroundColor: m.fromCustomer ? tokens.card : tokens.primary,
                borderColor: tokens.border,
              },
            ]}
          >
            <Text style={{ color: m.fromCustomer ? tokens.fg : tokens.primaryFg, fontSize: 13 }}>{m.text}</Text>
          </View>
        ))}

        <TextField label="Reply" value={msg} onChangeText={setMsg} />
        <PrimaryButton
          title="Send Message"
          onPress={async () => {
            if (!msg.trim()) return;
            await sendMessage(c.id, { text: msg.trim() });
            setMsg('');
          }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 52, paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1 },
  title: { fontSize: 22, fontWeight: '800' },
  scroll: { padding: 16, paddingBottom: 40 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  bubble: { maxWidth: '84%', padding: 12, borderRadius: 16, borderWidth: 1, marginBottom: 10 },
  chatBar: { flexDirection: 'row', gap: 8, alignItems: 'center', padding: 12, borderTopWidth: 1 },
  portGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 },
});
