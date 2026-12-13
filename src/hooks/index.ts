// Realtime hooks + reminder derivation + native image upload hooks
import * as React from 'react';
import { useSyncExternalStore } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { RT_EVENTS, rtRoom } from '../config/realtimeEvents';
import {
  getRealtimeStatus,
  onRealtimeEvent,
  realtimeRefreshIdentity,
  realtimeSubscribe,
  realtimeUnsubscribe,
  subscribeRealtimeStatus,
  type RealtimeStatus,
} from '../services/socketClient';
import { uploadImage, resolveMediaUrl } from '../services/apiClient';
import { buildArtistReminders, buildCustomerReminders, type Reminder, type ReminderScope } from '../services/reminders';
import type { AppNotification, Booking, QueueSnapshot } from '../types/veloria';
import { useAuthStore, useCustomerStore, useArtistStore, useUiStore } from '../store';

export function useRealtimeStatus(): RealtimeStatus {
  return useSyncExternalStore(subscribeRealtimeStatus, getRealtimeStatus, () => 'offline' as RealtimeStatus);
}

function upsertBooking(list: Booking[], booking: Booking): Booking[] {
  const idx = list.findIndex((b) => b.id === booking.id);
  if (idx === -1) return [booking, ...list];
  const next = [...list];
  next[idx] = booking;
  return next;
}

export function useRealtimeCustomer(): void {
  const session = useAuthStore((s) => s.customerSession);
  const userId = session?.userId ?? null;
  const tickets = useCustomerStore((s) => s.myQueueTickets);
  const status = useRealtimeStatus();

  React.useEffect(() => {
    realtimeRefreshIdentity();
  }, [userId]);

  React.useEffect(() => {
    if (!userId) return;
    realtimeSubscribe([rtRoom.user(userId)]);
    return () => realtimeUnsubscribe([rtRoom.user(userId)]);
  }, [userId]);

  const ticketRoomKey = tickets.map((t) => `${t.artistId}:${t.status}`).join('|');
  React.useEffect(() => {
    if (!userId || tickets.length === 0) return;
    const rooms = [...new Set(tickets.map((t) => rtRoom.queue(t.artistId)))];
    realtimeSubscribe(rooms);
    return () => realtimeUnsubscribe(rooms);
  }, [userId, ticketRoomKey]);

  React.useEffect(() => {
    if (status !== 'online' || !userId) return;
    const cs = useCustomerStore.getState();
    void cs.loadBookings();
    void cs.loadNotifications();
    void cs.loadMyQueueTickets();
  }, [status, userId]);

  React.useEffect(() => {
    if (!userId) return;
    const offs = [
      onRealtimeEvent(RT_EVENTS.BOOKING_UPDATE, (raw) => {
        const b = (raw as { booking?: Booking })?.booking;
        if (!b) return;
        const st = useCustomerStore.getState();
        st.setBookings(upsertBooking(st.bookings, b));
      }),
      onRealtimeEvent(RT_EVENTS.PAYMENT_UPDATE, (raw) => {
        const b = (raw as { booking?: Booking })?.booking;
        if (b) {
          const st = useCustomerStore.getState();
          st.setBookings(upsertBooking(st.bookings, b));
        }
        void useCustomerStore.getState().loadWallet({ silent: true });
      }),
      onRealtimeEvent(RT_EVENTS.WALLET_UPDATE, () => {
        void useCustomerStore.getState().loadWallet({ silent: true });
      }),
      onRealtimeEvent(RT_EVENTS.NOTIFICATION_NEW, (raw) => {
        const n = (raw as { notification?: AppNotification })?.notification;
        if (!n) return;
        const st = useCustomerStore.getState();
        if (!st.notifications.some((x) => x.id === n.id)) {
          st.setNotifications([n, ...st.notifications], st.unread + (n.read ? 0 : 1));
        }
        useUiStore.getState().pushFire(
          {
            app: 'customer',
            dedupeId: `push:rt:${n.id}`,
            title: n.title,
            body: n.body,
            icon: n.type === 'PAYMENT' ? 'wallet' : 'bell-ring',
            tone: 'plum',
            action: { label: 'View', kind: 'notifications', refId: n.refId },
          },
          { pushEnabled: st.pushEnabled, reminderFlags: st.reminderFlags },
        );
      }),
      onRealtimeEvent(RT_EVENTS.QUEUE, (raw) => {
        const snap = (raw as { snapshot?: QueueSnapshot })?.snapshot;
        if (!snap) return;
        const st = useCustomerStore.getState();
        if (st.queueSnapshot?.artistId === snap.artistId) {
          st.setQueueSnapshot(snap);
        }
        void st.loadMyQueueTickets();
      }),
    ];
    return () => {
      for (const off of offs) off();
    };
  }, [userId]);
}

export function useRealtimeArtist(): void {
  const session = useAuthStore((s) => s.artistSession);
  const userId = session?.userId ?? null;
  const artistId = session?.artistId ?? null;
  const status = useRealtimeStatus();

  React.useEffect(() => {
    realtimeRefreshIdentity();
  }, [userId]);

  React.useEffect(() => {
    if (!userId || !artistId) return;
    const rooms = [rtRoom.user(userId), rtRoom.biz(artistId)];
    realtimeSubscribe(rooms);
    return () => realtimeUnsubscribe(rooms);
  }, [userId, artistId]);

  React.useEffect(() => {
    if (status !== 'online' || !artistId) return;
    const as = useArtistStore.getState();
    void as.loadDashboard();
    void as.loadBookings();
    void as.loadNotifications();
    void as.loadQueue({ silent: true });
  }, [status, artistId]);

  React.useEffect(() => {
    if (!artistId) return;
    const offs = [
      onRealtimeEvent(RT_EVENTS.BOOKING_UPDATE, (raw) => {
        const b = (raw as { booking?: Booking })?.booking;
        if (!b || b.artistId !== artistId) return;
        const as = useArtistStore.getState();
        as.setBookings(upsertBooking(as.bookings, b));
        void as.loadDashboard();
      }),
      onRealtimeEvent(RT_EVENTS.PAYMENT_UPDATE, (raw) => {
        const b = (raw as { booking?: Booking })?.booking;
        if (b && b.artistId === artistId) {
          const as = useArtistStore.getState();
          as.setBookings(upsertBooking(as.bookings, b));
          void as.loadDashboard();
        }
      }),
      onRealtimeEvent(RT_EVENTS.QUEUE, (raw) => {
        const snap = (raw as { snapshot?: QueueSnapshot })?.snapshot;
        if (snap && snap.artistId === artistId) {
          useArtistStore.getState().setQueue(snap);
        }
      }),
      onRealtimeEvent(RT_EVENTS.NOTIFICATION_NEW, (raw) => {
        const n = (raw as { notification?: AppNotification })?.notification;
        if (!n) return;
        const as = useArtistStore.getState();
        if (!as.notifications.some((x) => x.id === n.id)) {
          as.setNotifications([n, ...as.notifications], as.unread + (n.read ? 0 : 1));
        }
        useUiStore.getState().pushFire(
          {
            app: 'artist',
            dedupeId: `push:rt:${n.id}`,
            title: n.title,
            body: n.body,
            icon: n.type === 'PAYMENT' ? 'wallet' : 'bell-ring',
            tone: 'gold',
            action: { label: 'Open', kind: 'notifications', refId: n.refId },
          },
          { pushEnabled: as.pushEnabled, reminderFlags: as.reminderFlags },
        );
      }),
    ];
    return () => {
      for (const off of offs) off();
    };
  }, [artistId]);
}

export function useReminders(scope: ReminderScope) {
  const [tick, setTick] = React.useState(() => Math.floor(Date.now() / 30000));
  React.useEffect(() => {
    const t = setInterval(() => setTick(Math.floor(Date.now() / 30000)), 15000);
    return () => clearInterval(t);
  }, []);

  const custBookings = useCustomerStore((s) => s.bookings);
  const custFlags = useCustomerStore((s) => s.reminderFlags);
  const custLead = useCustomerStore((s) => s.reminderLead);
  const custDismissed = useCustomerStore((s) => s.dismissedReminders);

  const artBookings = useArtistStore((s) => s.bookings);
  const artFlags = useArtistStore((s) => s.reminderFlags);
  const artLead = useArtistStore((s) => s.reminderLead);
  const artDismissed = useArtistStore((s) => s.dismissedReminders);

  const bookings = scope === 'customer' ? custBookings : artBookings;
  const flags = scope === 'customer' ? custFlags : artFlags;
  const lead = scope === 'customer' ? custLead : artLead;
  const dismissed = scope === 'customer' ? custDismissed : artDismissed;

  const all = React.useMemo(() => {
    void tick;
    return scope === 'customer'
      ? buildCustomerReminders(bookings, flags, lead)
      : buildArtistReminders(bookings, flags, lead);
  }, [scope, bookings, flags, lead, tick]);

  const dismissedSet = React.useMemo(() => new Set(dismissed), [dismissed]);
  const active = React.useMemo(() => all.filter((r) => !dismissedSet.has(r.id)), [all, dismissedSet]);
  const dismissedList = React.useMemo(() => all.filter((r) => dismissedSet.has(r.id)), [all, dismissedSet]);

  const dismiss = React.useCallback(
    (r: Reminder) => {
      if (scope === 'customer') useCustomerStore.getState().dismissReminder(r.id);
      else useArtistStore.getState().dismissReminder(r.id);
    },
    [scope],
  );

  const restore = React.useCallback(() => {
    if (scope === 'customer') useCustomerStore.getState().restoreDismissed();
    else useArtistStore.getState().restoreDismissed();
  }, [scope]);

  return { all, active, dismissed: dismissedList, count: active.length, dismiss, restore, lead, flags, scope };
}

export function useImageUpload(
  kind: 'avatar' | 'cover' | 'portfolio' | 'service' | 'product' | 'chat' | 'consultation' = 'portfolio',
) {
  const [uploading, setUploading] = React.useState(false);

  const pickAndUpload = React.useCallback(async (): Promise<string | null> => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      useUiStore.getState().toast('Photo library permission is required to upload images', 'info');
      return null;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.85,
    });
    if (res.canceled || !res.assets?.[0]?.uri) return null;

    setUploading(true);
    try {
      const uploaded = await uploadImage(res.assets[0].uri, kind);
      return resolveMediaUrl(uploaded.url) ?? uploaded.url;
    } catch (e) {
      useUiStore.getState().toast(e instanceof Error ? e.message : 'Upload failed', 'error');
      return null;
    } finally {
      setUploading(false);
    }
  }, [kind]);

  return { pickAndUpload, uploading };
}

export * from './responsive';
