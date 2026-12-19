// Customer application store (bookings, discovery, addresses, wallet, loyalty, packages, groups, consultations, queue, memberships, reminders)
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { api } from '../services/apiClient';
import { asyncStorageAdapter } from '../services/storage';
import { fmtDate, fmtTime, inr, setActiveCountry } from '../services/format';
import { CUSTOMER_FLAGS } from '../services/reminders';
import { defaultOrigin, getCountry, isSupportedCountry } from '../config/countries';
import type {
  AddressInput,
  AppNotification,
  ArtistCard,
  ArtistDetail,
  Banner,
  Booking,
  BookingServiceLine,
  Category,
  ConsultationView,
  CustomerAddress,
  DiscoverArtist,
  DiscoverLocation,
  DiscoverResponse,
  GroupBookingView,
  LoyaltyAccountView,
  LoyaltyDetailPayload,
  LoyaltyQuote,
  MembershipPlanView,
  MembershipSubView,
  PackageView,
  PayQuote,
  PortfolioItem,
  QueueSnapshot,
  ReferralView,
  Service,
  SharePlan,
  WalletFeed,
  WalletSummary,
  WalletTxView,
} from '../types/veloria';
import { useAuthStore } from './authStore';
import { useUiStore } from './uiStore';

export interface ArtistFilters {
  search?: string;
  group?: string | null;
  category?: string | null;
  maxPrice?: number | null;
  minRating?: number | null;
  homeService?: boolean | null;
  mode?: 'home' | 'salon' | null;
  sort?: 'recommended' | 'rating' | 'price_low' | 'price_high' | 'nearest';
  radiusKm?: number | null;
}

export interface DiscoverState {
  results: DiscoverArtist[];
  total: number;
  page: number;
  pages: number;
  loading: boolean;
  suggestedRadiusKm: number | null;
  radiusKm: number | null;
  maxRadiusKm: number;
  defaultRadiusKm: number;
}

export interface BookingDraft {
  artistId?: string;
  staffId?: string | null;
  serviceIds: string[];
  options: Record<string, { group: string; label: string; delta: number }[]>;
  addOns: Record<string, { label: string; price: number }[]>;
  refImages: string[];
  mode: 'SALON' | 'HOME';
  addressNote?: string;
  addressLat?: number;
  addressLng?: number;
  date?: string;
  time?: string;
  notes?: string;
  coupon?: { code: string; label: string; discount: number } | null;
}

export interface SlotInfo {
  date: string;
  slots: string[];
  booked?: string[];
  closed: boolean;
  reason?: string;
  duration?: number;
  interval?: number;
  staffId?: string | null;
}

export interface MyQueueTicket {
  id: string;
  tokenNumber: number;
  status: string;
  artistId: string;
  artistName: string;
  artistAvatarUrl?: string | null;
  area: string;
  serviceName: string;
  staffName?: string | null;
  queueStatus: string;
  date: string;
  joinedAt: string;
  position?: number;
  etaMin?: number | null;
  waitingCount?: number;
  nowServing?: number[];
}

interface BootData {
  categories: Category[];
  banners: Banner[];
  featured: ArtistCard[];
  nearby: ArtistCard[];
  popular: Service[];
  trending: PortfolioItem[];
  upcoming: Booking | null;
  regionMatched?: boolean;
  origin?: { lat: number; lng: number; radiusKm: number } | null;
}

function originForAddress(a: CustomerAddress): DiscoverLocation | null {
  const label = [a.area, a.city].filter(Boolean).join(', ') || a.line1 || 'Saved address';
  if (typeof a.lat === 'number' && typeof a.lng === 'number') {
    return { lat: a.lat, lng: a.lng, label, countryCode: a.country || null };
  }
  const cfg = getCountry(a.country);
  const city = a.city.trim().toLowerCase();
  const hit = city
    ? cfg.cities.find((p) => p.label.toLowerCase() === city) ?? cfg.cities.find((p) => p.label.toLowerCase().includes(city))
    : null;
  const fallback = hit ?? (cfg.cities.length > 0 ? cfg.cities[0] : null);
  if (fallback) return { lat: fallback.lat, lng: fallback.lng, label, countryCode: a.country || null };
  const def = defaultOrigin(a.country);
  return { lat: def.lat, lng: def.lng, label, countryCode: a.country || null };
}

interface CustomerState {
  boot: BootData | null;
  bootLoading: boolean;
  loadBoot: (force?: boolean) => Promise<void>;

  artists: ArtistCard[];
  artistsLoading: boolean;
  artistFilters: ArtistFilters;
  setArtistFilters: (f: ArtistFilters) => void;
  loadArtists: () => Promise<void>;

  discoverLoc: DiscoverLocation | null;
  recentLocs: DiscoverLocation[];
  setDiscoverLoc: (loc: DiscoverLocation | null) => void;

  addresses: CustomerAddress[];
  addressesLoading: boolean;
  selectedAddressId: string | null;
  loadAddresses: () => Promise<void>;
  saveAddress: (p: AddressInput & { id?: string }) => Promise<CustomerAddress>;
  deleteAddress: (id: string) => Promise<void>;
  setDefaultAddress: (id: string) => Promise<void>;
  selectAddress: (id: string | null) => CustomerAddress | null;

  discover: DiscoverState;
  setDiscoverRadius: (km: number) => void;
  loadDiscover: (page?: number) => Promise<void>;

  artistDetail: ArtistDetail | null;
  artistLoading: boolean;
  loadArtist: (id: string) => Promise<ArtistDetail | null>;

  slots: SlotInfo | null;
  loadSlots: (artistId: string, date: string, duration?: number, staffId?: string | null) => Promise<void>;

  favorites: string[];
  loadFavorites: () => Promise<void>;
  toggleFavorite: (artistId: string) => Promise<void>;
  recentlyViewed: string[];

  draft: BookingDraft;
  setDraft: (d: Partial<BookingDraft>) => void;
  resetDraft: (artistId?: string) => void;
  applyCoupon: (code: string, subtotal: number) => Promise<{ code: string; label: string; discount: number }>;
  clearCoupon: () => void;

  bookings: Booking[];
  setBookings: (bookings: Booking[]) => void;
  bookingsTab: string;
  setBookingsTab: (t: string) => void;
  loadBookings: () => Promise<void>;
  createBooking: () => Promise<Booking>;
  payQuote: PayQuote | null;
  loadPayQuote: (artistId: string, serviceIds: string[], mode: 'SALON' | 'HOME') => Promise<void>;
  payBooking: (bookingId: string, method: string, walletAmount?: number) => Promise<{ receiptNo: string; booking: Booking }>;
  cancelBooking: (id: string, reason: string) => Promise<void>;
  acceptProposed: (id: string) => Promise<void>;
  submitReview: (bookingId: string, rating: number, comment: string) => Promise<void>;

  wallet: WalletSummary | null;
  walletFeed: WalletFeed | null;
  walletLoading: boolean;
  loadWallet: (opts?: { silent?: boolean }) => Promise<void>;
  walletTopup: (amount: number, method: string) => Promise<{ receiptNo: string; transaction: WalletTxView }>;

  notifications: AppNotification[];
  unread: number;
  setNotifications: (notifications: AppNotification[], unread: number) => void;
  loadNotifications: () => Promise<void>;
  markAllRead: () => Promise<void>;

  reminderFlags: Record<string, boolean>;
  reminderLead: number;
  dismissedReminders: string[];
  pushEnabled: boolean;
  setReminderFlag: (key: string, val: boolean) => void;
  setAllReminderFlags: (val: boolean) => void;
  setReminderLead: (mins: number) => void;
  dismissReminder: (id: string) => void;
  restoreDismissed: () => void;
  setPushEnabled: (v: boolean) => void;

  submitDesign: (p: { artistId?: string; category: string; instructions: string; length: string; shape: string; images: string[] }) => Promise<void>;

  consultations: ConsultationView[];
  consultationsLoading: boolean;
  consultation: ConsultationView | null;
  loadConsultations: () => Promise<void>;
  loadConsultation: (id: string) => Promise<ConsultationView | null>;
  createConsultation: (p: {
    artistId: string;
    type: string;
    consultationType: 'FREE' | 'PAID';
    requirements: string;
    refImages?: string[];
    preferredDate?: string | null;
    preferredTime?: string | null;
    meetingMode?: string;
    durationMin?: number;
  }) => Promise<ConsultationView>;
  sendConsultationMessage: (id: string, p: { text?: string; imageUrl?: string | null }) => Promise<void>;
  cancelConsultation: (id: string, reason?: string) => Promise<void>;
  payConsultationFee: (id: string, method: string, walletAmount?: number) => Promise<{ receiptNo: string | null }>;

  artistPackages: PackageView[];
  artistPackagesLoading: boolean;
  packageDetail: PackageView | null;
  loadArtistPackages: (artistId: string) => Promise<void>;
  loadPackage: (id: string) => Promise<PackageView | null>;
  bookPackage: (p: {
    packageId: string;
    artistId: string;
    date: string;
    time: string;
    staffId?: string | null;
    mode?: 'SALON' | 'HOME';
    addressNote?: string | null;
    addressLat?: number | null;
    addressLng?: number | null;
    addOnLabels?: string[];
    participants?: number;
    notes?: string;
  }) => Promise<Booking>;

  groups: GroupBookingView[];
  groupsLoading: boolean;
  group: GroupBookingView | null;
  loadGroups: () => Promise<void>;
  loadGroup: (id: string) => Promise<GroupBookingView | null>;
  createGroup: (p: {
    artistId: string;
    occasion: string;
    date: string;
    time: string;
    participants: number;
    paymentMode: string;
    groupDiscountPct?: number;
    notes?: string;
    children: Array<{ participantLabel: string; staffId?: string | null; serviceIds: string[]; time?: string }>;
  }) => Promise<GroupBookingView>;
  cancelGroup: (id: string, reason?: string) => Promise<void>;

  loyaltyAccounts: LoyaltyAccountView[];
  loyaltyLoading: boolean;
  loadLoyalty: () => Promise<void>;
  loyaltyDetail: LoyaltyDetailPayload | null;
  loyaltyDetailLoading: boolean;
  loadLoyaltyDetail: (artistId: string) => Promise<LoyaltyDetailPayload | null>;
  loyaltyQuote: LoyaltyQuote | null;
  loadLoyaltyQuote: (artistId: string, amount: number) => Promise<void>;
  redeemReward: (artistId: string, rewardId: string) => Promise<{
    ok: boolean;
    error?: string;
    redemption?: { rewardName: string; couponCode: string | null; fulfillmentNote: string | null };
    balance?: number;
  }>;

  queueSnapshot: QueueSnapshot | null;
  setQueueSnapshot: (snap: QueueSnapshot | null) => void;
  queueLoading: boolean;
  myQueueTickets: MyQueueTicket[];
  loadQueueSnapshot: (artistId: string, opts?: { silent?: boolean }) => Promise<QueueSnapshot | null>;
  loadMyQueueTickets: () => Promise<void>;
  joinQueue: (artistId: string, opts?: { serviceId?: string; notes?: string }) => Promise<{ entryId: string; tokenNumber: number }>;
  leaveQueue: (entryId: string) => Promise<void>;

  referral: ReferralView | null;
  referralLoading: boolean;
  loadReferral: () => Promise<void>;
  recordShare: (p: { targetKind: 'CUSTOMER' | 'ARTIST'; channel: string; contextNote?: string }) => Promise<SharePlan>;

  myMemberships: MembershipSubView[];
  myMembershipsLoading: boolean;
  loadMyMemberships: () => Promise<void>;
  artistPlans: MembershipPlanView[];
  artistMySubs: MembershipSubView[];
  artistPlansLoading: boolean;
  loadArtistPlans: (artistId: string) => Promise<void>;
  subscribePlan: (planId: string, method?: string) => Promise<MembershipSubView>;
  renewMembership: (id: string, method?: string) => Promise<void>;
  cancelMembership: (id: string, reason?: string) => Promise<void>;

  interests: string[];
  setInterests: (v: string[]) => void;
  resetSessionData: () => void;
}

export const useCustomerStore = create<CustomerState>()(
  persist(
    (set, get) => ({
      boot: null,
      bootLoading: false,
      loadBoot: async (force) => {
        if (get().boot && !force) return;
        set({ bootLoading: true });
        try {
          const loc = get().discoverLoc;
          const q = new URLSearchParams({ country: useAuthStore.getState().countryCode });
          if (loc) {
            q.set('lat', String(loc.lat));
            q.set('lng', String(loc.lng));
            const r = get().discover.radiusKm;
            if (r) q.set('radius', String(r));
          }
          const data = await api.get<BootData>(`/bootstrap?${q.toString()}`);
          set({ boot: data, bootLoading: false });
        } catch {
          set({ bootLoading: false });
        }
      },

      artists: [],
      artistsLoading: false,
      artistFilters: { sort: 'recommended' },
      setArtistFilters: (artistFilters) => set({ artistFilters }),
      loadArtists: async () => {
        set({ artistsLoading: true });
        const f = get().artistFilters;
        const q = new URLSearchParams({ country: useAuthStore.getState().countryCode });
        if (f.search) q.set('search', f.search);
        if (f.group) q.set('group', f.group);
        if (f.category) q.set('category', f.category);
        if (f.maxPrice) q.set('maxPrice', String(f.maxPrice));
        if (f.minRating) q.set('minRating', String(f.minRating));
        if (f.homeService) q.set('homeService', '1');
        if (f.mode) q.set('mode', f.mode);
        if (f.sort) q.set('sort', f.sort);
        try {
          const data = await api.get<{ artists: ArtistCard[] }>(`/artists?${q.toString()}`);
          set({ artists: data.artists, artistsLoading: false });
        } catch {
          set({ artistsLoading: false });
        }
      },

      discoverLoc: null,
      recentLocs: [],
      setDiscoverLoc: (loc) => {
        set((s) => {
          if (!loc) return { discoverLoc: null };
          const dedup = s.recentLocs.filter((r) => Math.abs(r.lat - loc.lat) > 0.002 || Math.abs(r.lng - loc.lng) > 0.002);
          return { discoverLoc: loc, recentLocs: [loc, ...dedup].slice(0, 4) };
        });
        const auth = useAuthStore.getState();
        const pickedCode = loc?.countryCode;
        if (pickedCode && pickedCode !== auth.countryCode) {
          if (auth.status === 'authed') {
            const cfg = getCountry(auth.countryCode);
            useUiStore.getState().toast(`Your account is registered in ${cfg.flag} ${cfg.name}`, 'info');
          } else if (isSupportedCountry(pickedCode) && getCountry(pickedCode).active !== false) {
            auth.setAnonCountry(pickedCode);
            setActiveCountry(pickedCode);
          }
        }
        void get().loadBoot(true);
      },

      addresses: [],
      addressesLoading: false,
      selectedAddressId: null,
      loadAddresses: async () => {
        if (!useAuthStore.getState().customerSession) return;
        set({ addressesLoading: true });
        try {
          const data = await api.get<{ addresses: CustomerAddress[] }>('/addresses');
          const list = data.addresses;
          set({ addresses: list, addressesLoading: false });
          const target = list.find((a) => a.id === get().selectedAddressId) ?? null;
          if (target) {
            const cur = get().discoverLoc;
            const drifted =
              !cur || target.lat == null || target.lng == null ||
              Math.abs(cur.lat - target.lat) > 0.0005 || Math.abs(cur.lng - target.lng) > 0.0005;
            if (drifted) get().selectAddress(target.id);
          } else if (!get().discoverLoc && list.length > 0) {
            get().selectAddress(list.find((a) => a.isDefault)?.id ?? list[0].id);
          }
        } catch {
          set({ addressesLoading: false });
        }
      },
      saveAddress: async (p) => {
        const { id, ...payload } = p;
        const res = id
          ? await api.patch<{ address: CustomerAddress }>(`/addresses/${id}`, payload)
          : await api.post<{ address: CustomerAddress }>('/addresses', payload);
        const saved = res.address;
        set((s) => {
          const withoutDefault = saved.isDefault
            ? s.addresses.map((a) => (a.id === saved.id ? a : { ...a, isDefault: false }))
            : s.addresses;
          const merged = id ? withoutDefault.map((a) => (a.id === saved.id ? saved : a)) : [saved, ...withoutDefault];
          merged.sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
          return { addresses: merged };
        });
        if (!id || get().selectedAddressId === saved.id) {
          get().selectAddress(saved.id);
        }
        return saved;
      },
      deleteAddress: async (id) => {
        await api.del(`/addresses/${id}`);
        const prev = get();
        const rest = prev.addresses.filter((a) => a.id !== id);
        const hadDefault = rest.some((a) => a.isDefault);
        const next = rest.map((a, i) => (!hadDefault && i === 0 ? { ...a, isDefault: true } : a));
        const wasSelected = prev.selectedAddressId === id;
        const fallback = next.find((a) => a.isDefault) ?? null;
        set({ addresses: next, selectedAddressId: wasSelected ? fallback?.id ?? null : prev.selectedAddressId });
        if (wasSelected && fallback) get().selectAddress(fallback.id);
      },
      setDefaultAddress: async (id) => {
        const res = await api.patch<{ address: CustomerAddress }>(`/addresses/${id}`, { isDefault: true });
        set((s) => ({
          addresses: s.addresses.map((a) => ({ ...a, isDefault: a.id === res.address.id })),
        }));
      },
      selectAddress: (id) => {
        const a = id ? get().addresses.find((x) => x.id === id) : null;
        set({ selectedAddressId: a ? a.id : null });
        if (a) {
          const origin = originForAddress(a);
          if (origin) get().setDiscoverLoc(origin);
        }
        return a ?? null;
      },

      discover: {
        results: [],
        total: 0,
        page: 1,
        pages: 1,
        loading: false,
        suggestedRadiusKm: null,
        radiusKm: null,
        maxRadiusKm: 50,
        defaultRadiusKm: 10,
      },
      setDiscoverRadius: (km) => set((s) => ({ discover: { ...s.discover, radiusKm: km } })),
      loadDiscover: async (page = 1) => {
        if (page > 1 && get().discover.loading) return;
        const loc = get().discoverLoc ?? defaultOrigin(useAuthStore.getState().countryCode);
        set((s) => ({ discover: { ...s.discover, loading: true, page } }));
        const d = get().discover;
        const f = get().artistFilters;
        const q = new URLSearchParams({
          lat: String(loc.lat),
          lng: String(loc.lng),
          radius: String(d.radiusKm ?? d.defaultRadiusKm),
          page: String(page),
          limit: '10',
          country: useAuthStore.getState().countryCode,
        });
        if (f.search) q.set('search', f.search);
        if (f.group) q.set('group', f.group);
        if (f.category) q.set('category', f.category);
        if (f.maxPrice) q.set('maxPrice', String(f.maxPrice));
        if (f.minRating) q.set('minRating', String(f.minRating));
        if (f.mode) q.set('mode', f.mode);
        q.set('sort', f.sort === 'nearest' || !f.sort ? 'distance' : f.sort);
        try {
          const data = await api.get<DiscoverResponse>(`/discover?${q.toString()}`);
          set((s) => {
            const merged =
              page > 1
                ? [
                    ...s.discover.results,
                    ...data.results.filter((r) => !s.discover.results.some((x) => x.id === r.id)),
                  ]
                : data.results;
            return {
              discover: {
                ...s.discover,
                results: merged,
                total: data.total,
                pages: data.pages,
                loading: false,
                suggestedRadiusKm: data.suggestedRadiusKm ?? null,
                maxRadiusKm: data.settings.maxRadiusKm,
                defaultRadiusKm: data.settings.defaultRadiusKm,
                radiusKm: data.query.radiusKm,
              },
            };
          });
        } catch {
          set((s) => ({ discover: { ...s.discover, loading: false } }));
        }
      },

      artistDetail: null,
      artistLoading: false,
      loadArtist: async (id) => {
        set({ artistLoading: true });
        try {
          const data = await api.get<{ artist: ArtistDetail }>(`/artists/${id}`);
          set((s) => ({
            artistDetail: data.artist,
            artistLoading: false,
            recentlyViewed: [id, ...s.recentlyViewed.filter((x) => x !== id)].slice(0, 6),
          }));
          return data.artist;
        } catch (e) {
          set({ artistLoading: false });
          useUiStore.getState().toast(e instanceof Error ? e.message : 'Failed to load artist', 'error');
          return null;
        }
      },

      slots: null,
      loadSlots: async (artistId, date, duration, staffId) => {
        const data = await api.get<SlotInfo>(
          `/artists/${artistId}/slots?date=${date}${duration ? `&duration=${duration}` : ''}${staffId ? `&staffId=${staffId}` : ''}`,
        );
        set({ slots: { ...data, duration, staffId: staffId ?? null } });
      },

      favorites: [],
      loadFavorites: async () => {
        const s = useAuthStore.getState().customerSession;
        if (!s) return;
        const data = await api.get<{ artistIds: string[] }>(`/favorites?customerId=${s.customerId}`);
        set({ favorites: data.artistIds });
      },
      toggleFavorite: async (artistId) => {
        const s = useAuthStore.getState().customerSession;
        if (!s) return;
        const data = await api.post<{ artistIds: string[] }>('/favorites', { customerId: s.customerId, artistId });
        set({ favorites: data.artistIds });
      },
      recentlyViewed: [],

      draft: { serviceIds: [], options: {}, addOns: {}, refImages: [], mode: 'SALON' },
      setDraft: (d) => set((s) => ({ draft: { ...s.draft, ...d } })),
      resetDraft: (artistId) =>
        set({
          draft: {
            artistId,
            staffId: null,
            serviceIds: [],
            options: {},
            addOns: {},
            refImages: [],
            mode: 'SALON',
            coupon: null,
          },
        }),

      applyCoupon: async (code, subtotal) => {
        const clean = code.trim().toUpperCase();
        if (!clean) throw new Error('Enter a promo code');
        const data = await api.get<{ code: string; label: string; discount: number }>(
          `/coupons?code=${encodeURIComponent(clean)}&subtotal=${Math.round(subtotal)}`,
        );
        set((s) => ({ draft: { ...s.draft, coupon: { code: data.code, label: data.label, discount: data.discount } } }));
        return data;
      },
      clearCoupon: () => set((s) => ({ draft: { ...s.draft, coupon: null } })),

      bookings: [],
      setBookings: (bookings) => set({ bookings }),
      bookingsTab: 'ALL',
      setBookingsTab: (bookingsTab) => set({ bookingsTab }),
      payQuote: null,
      loadPayQuote: async (artistId, serviceIds, mode) => {
        if (!artistId || serviceIds.length === 0) {
          set({ payQuote: null });
          return;
        }
        try {
          const data = await api.get<PayQuote>(
            `/payments/quote?artistId=${artistId}&serviceIds=${serviceIds.join(',')}&mode=${mode}`,
          );
          set({ payQuote: data });
        } catch {
          set({ payQuote: null });
        }
      },
      loadBookings: async () => {
        const s = useAuthStore.getState().customerSession;
        if (!s) return;
        await api.get<{ swept: number }>('/bookings/sweep').catch(() => undefined);
        const data = await api.get<{ bookings: Booking[] }>(`/bookings?customerId=${s.customerId}`);
        set({ bookings: data.bookings });
      },
      createBooking: async () => {
        const s = useAuthStore.getState().customerSession;
        const d = get().draft;
        if (!s) throw new Error('Please log in to book');
        if (!d.artistId || !d.date || !d.time) throw new Error('Select a date and time first');
        const detail = get().artistDetail;
        if (!detail) throw new Error('Artist details missing');
        const lines: BookingServiceLine[] = detail.services
          .filter((sv) => d.serviceIds.includes(sv.id))
          .map((sv) => ({
            serviceId: sv.id,
            name: sv.name,
            price: sv.basePrice,
            durationMin: sv.durationMin,
            options: d.options[sv.id] ?? [],
            ...(d.addOns[sv.id]?.length ? ({ addOns: d.addOns[sv.id] } as object) : {}),
          }));
        const data = await api.post<{ booking: Booking }>('/bookings', {
          customerId: s.customerId,
          artistId: d.artistId,
          date: d.date,
          time: d.time,
          notes: d.notes,
          refImages: d.refImages,
          services: lines,
          source: 'MOBILE_APP',
          mode: d.mode ?? 'SALON',
          ...(d.staffId ? { staffId: d.staffId } : {}),
          ...(d.mode === 'HOME' && d.addressNote?.trim() ? { addressNote: d.addressNote.trim() } : {}),
          ...(d.mode === 'HOME' && typeof d.addressLat === 'number' && typeof d.addressLng === 'number'
            ? { addressLat: d.addressLat, addressLng: d.addressLng }
            : {}),
          ...(d.coupon?.code ? { couponCode: d.coupon.code } : {}),
        });
        await get().loadBookings();
        return data.booking;
      },
      payBooking: async (bookingId, method, walletAmount) => {
        if (method === 'veloria_wallet' || (walletAmount && walletAmount > 0)) {
          const wIntent = await api.post<{ paymentId: string; amount: number; orderRef: string }>('/payments', {
            bookingId,
            method: 'veloria_wallet',
            ...(walletAmount && walletAmount > 0 ? { amount: walletAmount } : {}),
          });
          await new Promise((r) => setTimeout(r, 900));
          const wVerify = await api.patch<{ receiptNo: string; booking: Booking }>('/payments', {
            paymentId: wIntent.paymentId,
            action: 'verify',
          });
          void get().loadWallet({ silent: true });
          if (method === 'veloria_wallet') {
            await get().loadBookings();
            const dataFull = get().bookings.find((b) => b.id === bookingId);
            return { receiptNo: wVerify.receiptNo ?? wIntent.orderRef, booking: (dataFull ?? wVerify.booking) as Booking };
          }
        }
        const order = await api.post<{ paymentId: string; amount: number; orderRef: string }>('/payments', {
          bookingId,
          method,
        });
        await new Promise((r) => setTimeout(r, 1200));
        const data = await api.patch<{ receiptNo: string; booking: Booking }>('/payments', {
          paymentId: order.paymentId,
          action: 'verify',
        });
        await get().loadBookings();
        void get().loadWallet({ silent: true });
        return data;
      },
      cancelBooking: async (id, reason) => {
        await api.patch(`/bookings/${id}`, { action: 'cancel', reason });
        await get().loadBookings();
      },
      acceptProposed: async (id) => {
        await api.patch(`/bookings/${id}`, { action: 'accept_time' });
        await get().loadBookings();
      },
      submitReview: async (bookingId, rating, comment) => {
        await api.patch(`/bookings/${bookingId}`, { action: 'review', rating, comment });
        await get().loadBookings();
      },

      wallet: null,
      walletFeed: null,
      walletLoading: false,
      loadWallet: async (opts) => {
        if (!useAuthStore.getState().customerSession) return;
        if (!opts?.silent) set({ walletLoading: true });
        try {
          const data = await api.get<WalletFeed>('/wallet?page=1&pageSize=20');
          set({ wallet: data.wallet, walletFeed: data, walletLoading: false });
        } catch {
          set({ walletLoading: false });
        }
      },
      walletTopup: async (amount, method) => {
        const intent = await api.post<{ paymentId: string; amount: number; orderRef: string }>('/wallet/topup', {
          amount,
          method,
        });
        await new Promise((r) => setTimeout(r, 1200));
        const data = await api.patch<{ receiptNo: string; transaction: WalletTxView; wallet: WalletSummary }>(
          '/wallet/topup',
          { paymentId: intent.paymentId, action: 'verify' },
        );
        set({ wallet: data.wallet });
        void get().loadWallet({ silent: true });
        useUiStore.getState().pushFire({
          app: 'customer',
          dedupeId: `push:c:TOPUP:${intent.paymentId}`,
          title: 'Money added to your wallet',
          body: `${inr(data.transaction.amount)} credited · balance ${inr(data.wallet.balance)}`,
          icon: 'wallet',
          tone: 'green',
          action: { label: 'View wallet', kind: 'wallet', refId: data.transaction.id },
        });
        return { receiptNo: data.receiptNo, transaction: data.transaction };
      },

      notifications: [],
      unread: 0,
      setNotifications: (notifications, unread) => set({ notifications, unread }),
      loadNotifications: async () => {
        const s = useAuthStore.getState().customerSession;
        if (!s) return;
        const data = await api.get<{ notifications: AppNotification[]; unread: number }>(
          `/notifications?scope=CUSTOMER&userId=${s.userId}`,
        );
        set({ notifications: data.notifications, unread: data.unread });
      },
      markAllRead: async () => {
        const s = useAuthStore.getState().customerSession;
        if (!s) return;
        await api.patch('/notifications', { scope: 'CUSTOMER', userId: s.userId, all: true });
        await get().loadNotifications();
      },

      reminderFlags: {},
      reminderLead: 120,
      dismissedReminders: [],
      pushEnabled: true,
      setReminderFlag: (key, val) => set((s) => ({ reminderFlags: { ...s.reminderFlags, [key]: val } })),
      setAllReminderFlags: (val) =>
        set({
          reminderFlags: Object.fromEntries([...CUSTOMER_FLAGS.map((f) => f.key), 'master'].map((k) => [k, val])) as Record<
            string,
            boolean
          >,
        }),
      setReminderLead: (reminderLead) => set({ reminderLead }),
      dismissReminder: (id) =>
        set((s) => ({
          dismissedReminders: s.dismissedReminders.includes(id) ? s.dismissedReminders : [...s.dismissedReminders, id],
        })),
      restoreDismissed: () => set({ dismissedReminders: [] }),
      setPushEnabled: (pushEnabled) => set({ pushEnabled }),

      submitDesign: async (p) => {
        const s = useAuthStore.getState().customerSession;
        if (!s) throw new Error('Please log in first');
        await api.post('/custom-designs', { customerId: s.customerId, ...p });
      },

      consultations: [],
      consultationsLoading: false,
      consultation: null,
      loadConsultations: async () => {
        if (!useAuthStore.getState().customerSession) return;
        set({ consultationsLoading: true });
        try {
          const data = await api.get<{ consultations: ConsultationView[] }>('/consultations');
          set({ consultations: data.consultations, consultationsLoading: false });
        } catch {
          set({ consultationsLoading: false });
        }
      },
      loadConsultation: async (id) => {
        try {
          const data = await api.get<{ consultation: ConsultationView }>(`/consultations/${id}`);
          set({ consultation: data.consultation });
          return data.consultation;
        } catch {
          return null;
        }
      },
      createConsultation: async (p) => {
        if (!useAuthStore.getState().customerSession) throw new Error('Please log in first');
        const data = await api.post<{ consultation: ConsultationView }>('/consultations', p);
        await get().loadConsultations();
        return data.consultation;
      },
      sendConsultationMessage: async (id, p) => {
        await api.post(`/consultations/${id}/messages`, p);
        await get().loadConsultation(id);
      },
      cancelConsultation: async (id, reason) => {
        await api.patch(`/consultations/${id}`, { action: 'cancel', reason });
        await get().loadConsultation(id);
        await get().loadConsultations();
      },
      payConsultationFee: async (id, method, walletAmount) => {
        const order = await api.post<{ paymentId: string; orderRef: string }>('/payments', {
          consultationId: id,
          method,
          ...(walletAmount && walletAmount > 0 ? { amount: walletAmount } : {}),
        });
        await new Promise((r) => setTimeout(r, method === 'veloria_wallet' ? 900 : 1200));
        const data = await api.patch<{ receiptNo: string | null }>('/payments', {
          paymentId: order.paymentId,
          action: 'verify',
        });
        await get().loadConsultation(id);
        void get().loadWallet({ silent: true });
        return { receiptNo: data.receiptNo ?? order.orderRef };
      },

      artistPackages: [],
      artistPackagesLoading: false,
      packageDetail: null,
      loadArtistPackages: async (artistId) => {
        set({ artistPackagesLoading: true });
        try {
          const data = await api.get<{ packages: PackageView[] }>(`/packages?artistId=${artistId}`);
          set({ artistPackages: data.packages, artistPackagesLoading: false });
        } catch {
          set({ artistPackages: [], artistPackagesLoading: false });
        }
      },
      loadPackage: async (id) => {
        try {
          const data = await api.get<{ package: PackageView }>(`/packages/${id}`);
          set({ packageDetail: data.package });
          return data.package;
        } catch {
          return null;
        }
      },
      bookPackage: async (p) => {
        const data = await api.post<{ booking: Booking }>('/bookings', {
          artistId: p.artistId,
          date: p.date,
          time: p.time,
          ...(p.staffId ? { staffId: p.staffId } : {}),
          ...(p.mode ? { mode: p.mode } : {}),
          ...(p.mode === 'HOME' && p.addressNote ? { addressNote: p.addressNote } : {}),
          ...(p.mode === 'HOME' && typeof p.addressLat === 'number' && typeof p.addressLng === 'number'
            ? { addressLat: p.addressLat, addressLng: p.addressLng }
            : {}),
          packageId: p.packageId,
          ...(p.addOnLabels?.length ? { packageAddOnLabels: p.addOnLabels } : {}),
          ...(p.participants ? { participants: p.participants } : {}),
          ...(p.notes ? { notes: p.notes } : {}),
        });
        await get().loadBookings();
        return data.booking;
      },

      groups: [],
      groupsLoading: false,
      group: null,
      loadGroups: async () => {
        if (!useAuthStore.getState().customerSession) return;
        set({ groupsLoading: true });
        try {
          const data = await api.get<{ groups: GroupBookingView[] }>('/group-bookings');
          set({ groups: data.groups, groupsLoading: false });
        } catch {
          set({ groupsLoading: false });
        }
      },
      loadGroup: async (id) => {
        try {
          const data = await api.get<{ group: GroupBookingView }>(`/group-bookings/${id}`);
          set({ group: data.group });
          return data.group;
        } catch {
          return null;
        }
      },
      createGroup: async (p) => {
        const data = await api.post<{ group: GroupBookingView }>('/group-bookings', p);
        await get().loadGroups();
        return data.group;
      },
      cancelGroup: async (id, reason) => {
        await api.patch(`/group-bookings/${id}`, { action: 'cancel', reason });
        await get().loadGroup(id);
        await get().loadGroups();
      },

      loyaltyAccounts: [],
      loyaltyLoading: false,
      loadLoyalty: async () => {
        if (!useAuthStore.getState().customerSession) return;
        set({ loyaltyLoading: true });
        try {
          const data = await api.get<{ accounts: LoyaltyAccountView[] }>('/loyalty');
          set({ loyaltyAccounts: data.accounts, loyaltyLoading: false });
        } catch {
          set({ loyaltyLoading: false });
        }
      },
      loyaltyDetail: null,
      loyaltyDetailLoading: false,
      loadLoyaltyDetail: async (artistId) => {
        set({ loyaltyDetailLoading: true });
        try {
          const data = await api.get<LoyaltyDetailPayload>(`/loyalty/${artistId}`);
          set({ loyaltyDetail: data, loyaltyDetailLoading: false });
          return data;
        } catch {
          set({ loyaltyDetailLoading: false });
          return null;
        }
      },
      loyaltyQuote: null,
      loadLoyaltyQuote: async (artistId, amount) => {
        if (!artistId || amount <= 0) {
          set({ loyaltyQuote: null });
          return;
        }
        try {
          const data = await api.get<LoyaltyQuote>(`/loyalty/quote?artistId=${artistId}&amount=${amount}`);
          set({ loyaltyQuote: data });
        } catch {
          set({ loyaltyQuote: null });
        }
      },
      redeemReward: async (artistId, rewardId) => {
        const data = await api.post<{
          ok: boolean;
          redemption: { rewardName: string; couponCode: string | null; fulfillmentNote: string | null };
          balance: number;
        }>('/loyalty/redeem', { artistId, rewardId });
        await get().loadLoyaltyDetail(artistId);
        await get().loadLoyalty();
        void get().loadWallet({ silent: true });
        return data;
      },

      queueSnapshot: null,
      setQueueSnapshot: (queueSnapshot) => set({ queueSnapshot }),
      queueLoading: false,
      myQueueTickets: [],
      loadQueueSnapshot: async (artistId, opts) => {
        if (!opts?.silent) set({ queueLoading: true });
        try {
          const data = await api.get<{ snapshot: QueueSnapshot }>(`/queue?artistId=${artistId}`);
          set({ queueSnapshot: data.snapshot, queueLoading: false });
          const mine = data.snapshot.myEntry;
          if (!mine || !['WAITING', 'CALLED', 'SERVING'].includes(mine.status)) {
            if (get().myQueueTickets.some((t) => t.artistId === artistId)) {
              void get().loadMyQueueTickets();
            }
          }
          return data.snapshot;
        } catch {
          set({ queueSnapshot: null, queueLoading: false });
          return null;
        }
      },
      loadMyQueueTickets: async () => {
        if (!useAuthStore.getState().customerSession) return;
        try {
          const data = await api.get<{ tickets: MyQueueTicket[] }>('/queue?scope=mine');
          set({ myQueueTickets: data.tickets });
        } catch {
          set({ myQueueTickets: [] });
        }
      },
      joinQueue: async (artistId, opts) => {
        if (!useAuthStore.getState().customerSession) throw new Error('Please log in first');
        const data = await api.post<{ entryId: string; tokenNumber: number; snapshot: QueueSnapshot }>('/queue', {
          action: 'join',
          artistId,
          ...(opts?.serviceId ? { serviceId: opts.serviceId } : {}),
          ...(opts?.notes ? { notes: opts.notes } : {}),
        });
        set({ queueSnapshot: data.snapshot });
        await get().loadMyQueueTickets();
        return { entryId: data.entryId, tokenNumber: data.tokenNumber };
      },
      leaveQueue: async (entryId) => {
        const data = await api.post<{ snapshot: QueueSnapshot }>('/queue', { action: 'leave', entryId });
        set({ queueSnapshot: data.snapshot });
        await get().loadMyQueueTickets();
      },

      referral: null,
      referralLoading: false,
      loadReferral: async () => {
        set({ referralLoading: true });
        try {
          const data = await api.get<ReferralView>('/referrals');
          set({ referral: data, referralLoading: false });
        } catch {
          set({ referralLoading: false });
        }
      },
      recordShare: async (p) => {
        const data = await api.post<SharePlan>('/referrals', p);
        await get().loadReferral();
        return data;
      },

      myMemberships: [],
      myMembershipsLoading: false,
      loadMyMemberships: async () => {
        if (!useAuthStore.getState().customerSession) return;
        set({ myMembershipsLoading: true });
        try {
          const data = await api.get<{ subs: MembershipSubView[] }>('/memberships?scope=mine');
          set({ myMemberships: data.subs });
        } finally {
          set({ myMembershipsLoading: false });
        }
      },
      artistPlans: [],
      artistMySubs: [],
      artistPlansLoading: false,
      loadArtistPlans: async (artistId) => {
        set({ artistPlansLoading: true });
        try {
          const data = await api.get<{ plans: MembershipPlanView[]; mySubs: MembershipSubView[] }>(
            `/memberships?scope=public&artistId=${artistId}`,
          );
          set({ artistPlans: data.plans, artistMySubs: data.mySubs });
        } finally {
          set({ artistPlansLoading: false });
        }
      },
      subscribePlan: async (planId, method = 'upi') => {
        const data = await api.post<{ sub: MembershipSubView }>('/memberships', { action: 'subscribe', planId, method });
        await Promise.all([get().loadMyMemberships(), get().loadArtistPlans(data.sub.artistId).catch(() => {})]);
        return data.sub;
      },
      renewMembership: async (id, method = 'upi') => {
        await api.patch('/memberships', { action: 'sub-renew', id, method });
        await get().loadMyMemberships();
      },
      cancelMembership: async (id, reason) => {
        await api.patch('/memberships', { action: 'sub-cancel', id, ...(reason ? { reason } : {}) });
        await get().loadMyMemberships();
      },

      interests: [],
      setInterests: (interests) => set({ interests }),
      resetSessionData: () =>
        set({
          bookings: [],
          notifications: [],
          favorites: [],
          unread: 0,
          addresses: [],
          wallet: null,
          walletFeed: null,
          myQueueTickets: [],
          consultations: [],
          groups: [],
          loyaltyAccounts: [],
          myMemberships: [],
        }),
    }),
    {
      name: 'veloria.customer',
      storage: createJSONStorage(() => asyncStorageAdapter),
      partialize: (s) => ({
        discoverLoc: s.discoverLoc,
        recentLocs: s.recentLocs,
        selectedAddressId: s.selectedAddressId,
        recentlyViewed: s.recentlyViewed,
        interests: s.interests,
        reminderFlags: s.reminderFlags,
        reminderLead: s.reminderLead,
        dismissedReminders: s.dismissedReminders,
        pushEnabled: s.pushEnabled,
      }),
    },
  ),
);
