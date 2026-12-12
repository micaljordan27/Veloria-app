// Artist / Studio / Barbershop store slice (dashboard, bookings, queue, calendar, WA inbox, CRM, services, staff, loyalty, memberships, packages, groups, seller shop)
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { api } from '../services/apiClient';
import { asyncStorageAdapter } from '../services/storage';
import { ARTIST_FLAGS } from '../services/reminders';
import type {
  AppNotification,
  ArtistCard,
  ArtistCustomer,
  ArtistDashboard,
  ArtistLocationProfile,
  Booking,
  BookingServiceLine,
  CalendarDay,
  ConsultationView,
  EarningsData,
  GroupBookingView,
  LoyaltyCampaignView,
  LoyaltyMemberView,
  LoyaltyProgramView,
  LoyaltyRewardView,
  MembershipPlanView,
  MembershipSubView,
  PackageView,
  PortfolioItem,
  QueueSnapshot,
  ReferralView,
  SellerOrderItemRow,
  SellerOverview,
  SellerProduct,
  SellerReturnRow,
  Service,
  SharePlan,
  ShopBrandRow,
  ShopCategoryRow,
  StaffMember,
  WhatsAppConnectionInfo,
  WhatsAppConversation,
  WhatsAppMsg,
  WorkHourView,
} from '../types/veloria';
import { useAuthStore } from './authStore';
import { useUiStore } from './uiStore';
import type { SlotInfo } from './customerStore';

interface ArtistState {
  dashboard: ArtistDashboard | null;
  loadDashboard: () => Promise<void>;

  bookings: Booking[];
  setBookings: (bookings: Booking[]) => void;
  bookingsTab: string;
  setBookingsTab: (t: string) => void;
  loadBookings: () => Promise<void>;
  bookingAction: (id: string, action: string, payload?: Record<string, unknown>) => Promise<void>;
  recordPayment: (
    bookingId: string,
    input: { amount: number; method: 'cash' | 'upi' | 'card' | 'netbanking' | 'wallet'; reference?: string; note?: string },
  ) => Promise<{ receiptNo: string | null }>;
  createManualBooking: (p: {
    customerId: string;
    serviceLines: BookingServiceLine[];
    date: string;
    time: string;
    notes?: string;
    customTotal?: number;
    method?: string;
    mode?: 'SALON' | 'HOME';
    addressNote?: string;
    staffId?: string | null;
  }) => Promise<void>;
  slots: SlotInfo | null;
  loadSlots: (date: string, duration?: number, staffId?: string | null) => Promise<void>;

  services: Service[];
  loadServices: () => Promise<void>;
  saveService: (s: Partial<Service> & { id?: string }) => Promise<void>;
  deleteService: (id: string) => Promise<void>;

  portfolio: PortfolioItem[];
  loadPortfolio: () => Promise<void>;
  addPortfolio: (p: { imageUrl: string; title: string; category: string; description?: string; priceHint?: number }) => Promise<void>;
  deletePortfolio: (id: string) => Promise<void>;

  customers: ArtistCustomer[];
  loadCustomers: () => Promise<void>;
  saveCustomerNote: (customerId: string, note: string) => Promise<void>;
  createWalkInCustomer: (p: { name: string; phone: string; area?: string }) => Promise<{
    customer: { id: string; name: string; phone: string; area: string };
    existing: boolean;
  }>;

  workHours: WorkHourView[];
  workHoursLoading: boolean;
  loadWorkingHours: () => Promise<void>;
  saveWorkingHours: (
    hours: Array<{ dayOfWeek: number; open: string; close: string; closed: boolean; breakStart?: string | null; breakEnd?: string | null }>,
  ) => Promise<void>;

  saveProfile: (p: Record<string, unknown>) => Promise<void>;

  mPlans: MembershipPlanView[];
  mSubs: MembershipSubView[];
  mStats: { activeMembers: number; mrr: number; totalRevenue: number; savingsGiven: number; cancelled: number } | null;
  mLoading: boolean;
  loadMemberships: () => Promise<void>;
  savePlan: (p: Partial<MembershipPlanView> & { id?: string }) => Promise<void>;
  setPlanStatus: (id: string, status: 'ACTIVE' | 'PAUSED') => Promise<void>;
  cancelMemberSub: (id: string, reason?: string) => Promise<void>;

  locProfile: ArtistLocationProfile | null;
  locLoading: boolean;
  locMaxRadiusKm: number;
  loadLocationProfile: () => Promise<void>;
  saveLocationProfile: (patch: Record<string, unknown>) => Promise<void>;

  earnings: EarningsData | null;
  loadEarnings: () => Promise<void>;

  month: string;
  calendar: CalendarDay[];
  loadCalendar: (month: string) => Promise<void>;
  blockDate: (p: { date: string; start?: string; end?: string; reason?: string }) => Promise<void>;
  unblock: (id: string) => Promise<void>;

  conversations: WhatsAppConversation[];
  waConnection: WhatsAppConnectionInfo | null;
  loadConversations: () => Promise<void>;
  thread: { conversation: WhatsAppConversation; messages: WhatsAppMsg[] } | null;
  loadThread: (id: string) => Promise<void>;
  sendReply: (convId: string, text: string, imageUrl?: string | null, ref?: { kind: 'package' | 'booking'; id: string } | null) => Promise<void>;
  simulateWhatsApp: (text: string, name?: string, phone?: string) => Promise<void>;
  convertEnquiry: (convId: string, p: { date: string; time: string; serviceName?: string; price?: number }) => Promise<void>;
  connectWhatsApp: (phone: string, businessName: string) => Promise<void>;
  disconnectWhatsApp: () => Promise<void>;
  markConvRead: (convId: string) => Promise<void>;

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

  referral: ReferralView | null;
  referralLoading: boolean;
  loadReferral: () => Promise<void>;
  recordShare: (p: { targetKind: 'CUSTOMER' | 'ARTIST'; channel: string; contextNote?: string }) => Promise<SharePlan>;

  queue: QueueSnapshot | null;
  setQueue: (q: QueueSnapshot | null) => void;
  queueLoading: boolean;
  loadQueue: (opts?: { silent?: boolean }) => Promise<void>;
  queueAction: (action: string, payload?: Record<string, unknown>) => Promise<void>;

  loyaltyProgram: LoyaltyProgramView | null;
  loyaltyStats: { members: number; pointsIssued: number; pointsRedeemed: number; pointsExpired: number; pointsOutstanding: number } | null;
  loyaltyLoading: boolean;
  loyaltyRewards: LoyaltyRewardView[];
  loyaltyCampaigns: LoyaltyCampaignView[];
  loyaltyMembers: LoyaltyMemberView[];
  loadLoyaltyProgram: () => Promise<void>;
  saveLoyaltyProgram: (
    p: Partial<LoyaltyProgramView> & { tiers?: Array<{ name: string; thresholdPoints: number; discountPct: number; earnMultiplierPct: number; perks: string[] }> },
  ) => Promise<void>;
  saveReward: (p: {
    id?: string;
    kind: string;
    name: string;
    description?: string;
    cost: number;
    value: number;
    stock?: number | null;
    maxPerCustomer?: number | null;
    validityDays?: number | null;
    terms?: string | null;
    imageUrl?: string | null;
    active?: boolean;
  }) => Promise<void>;
  deleteReward: (id: string) => Promise<void>;
  saveCampaign: (p: {
    id?: string;
    name: string;
    description?: string;
    kind: string;
    multiplierPct?: number;
    bonusPoints?: number;
    startsAt: string;
    endsAt: string;
    active?: boolean;
  }) => Promise<void>;
  deleteCampaign: (id: string) => Promise<void>;
  loadLoyaltyMembers: (q?: string) => Promise<void>;
  adjustMemberPoints: (customerId: string, points: number, reason: string) => Promise<void>;

  staff: StaffMember[];
  staffLoading: boolean;
  loadStaff: () => Promise<void>;
  saveStaff: (p: {
    id?: string;
    name?: string;
    role?: string;
    gender?: string;
    bio?: string;
    specialties?: string[];
    experienceYears?: number;
    avatarUrl?: string | null;
    phone?: string | null;
    active?: boolean;
    acceptsQueue?: boolean;
  }) => Promise<void>;
  deleteStaff: (id: string) => Promise<void>;
  saveStaffHours: (
    id: string,
    hours: Array<{ dayOfWeek: number; open: string; close: string; closed: boolean; breakStart?: string | null; breakEnd?: string | null }>,
  ) => Promise<void>;
  saveStaffServices: (id: string, services: Array<{ serviceId: string; priceOverride?: number | null; durationMinOverride?: number | null }>) => Promise<void>;

  consultations: ConsultationView[];
  consultationsLoading: boolean;
  consultation: ConsultationView | null;
  loadConsultations: () => Promise<void>;
  loadConsultation: (id: string) => Promise<ConsultationView | null>;
  consultationAction: (id: string, action: string, payload?: Record<string, unknown>) => Promise<void>;
  sendConsultationMessage: (id: string, p: { text?: string; imageUrl?: string | null }) => Promise<void>;
  convertConsultation: (id: string, bookingId: string) => Promise<void>;

  myPackages: PackageView[];
  myPackagesLoading: boolean;
  loadMyPackages: () => Promise<void>;
  savePackage: (p: {
    id?: string;
    name: string;
    description?: string;
    category: string;
    services: Array<{ serviceId?: string | null; name: string; price: number; durationMin: number }>;
    products?: Array<{ productId?: string | null; name: string; qty: number }>;
    addOns?: Array<{ label: string; price: number }>;
    price: number;
    durationMin?: number;
    minParticipants?: number;
    maxParticipants?: number;
    imageUrl?: string | null;
    depositType?: string;
    depositValue?: number | null;
    cancelFreeHours?: number | null;
    active?: boolean;
  }) => Promise<void>;
  deletePackage: (id: string) => Promise<void>;

  myGroups: GroupBookingView[];
  myGroupsLoading: boolean;
  loadMyGroups: () => Promise<void>;
  loadMyGroup: (id: string) => Promise<GroupBookingView | null>;
  groupAction: (id: string, action: string, payload?: Record<string, unknown>) => Promise<void>;

  // Seller shop slices
  sellerOverview: SellerOverview | null;
  sellerOverviewLoading: boolean;
  loadSellerOverview: (force?: boolean) => Promise<void>;
  sellerProducts: SellerProduct[];
  sellerProductsLoading: boolean;
  sellerCategories: ShopCategoryRow[];
  sellerBrands: ShopBrandRow[];
  loadSellerProducts: (opts?: { status?: string; q?: string }) => Promise<void>;
  saveSellerProduct: (payload: Record<string, unknown> & { id?: string }) => Promise<boolean>;
  deleteSellerProduct: (id: string) => Promise<boolean>;
  sellerOrders: SellerOrderItemRow[];
  sellerOrdersLoading: boolean;
  sellerOrdersFilter: string;
  setSellerOrdersFilter: (f: string) => void;
  loadSellerOrders: () => Promise<void>;
  sellerItemAction: (itemId: string, action: string, payload?: Record<string, unknown>) => Promise<boolean>;
  sellerReturns: SellerReturnRow[];
  sellerReturnsLoading: boolean;
  loadSellerReturns: () => Promise<void>;
  sellerReturnAction: (id: string, action: string, payload?: Record<string, unknown>) => Promise<boolean>;

  allArtists: ArtistCard[];
  loadAllArtists: () => Promise<void>;
  resetSessionData: () => void;
}

export const useArtistStore = create<ArtistState>()(
  persist(
    (set, get) => ({
      dashboard: null,
      loadDashboard: async () => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        const data = await api.get<ArtistDashboard>(`/artist/dashboard?artistId=${s.artistId}`);
        set({ dashboard: data });
      },

      bookings: [],
      setBookings: (bookings) => set({ bookings }),
      bookingsTab: 'NEW_REQUESTS',
      setBookingsTab: (bookingsTab) => set({ bookingsTab }),
      loadBookings: async () => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        await api.get('/bookings/sweep').catch(() => undefined);
        const data = await api.get<{ bookings: Booking[] }>(`/bookings?artistId=${s.artistId}`);
        set({ bookings: data.bookings });
      },
      bookingAction: async (id, action, payload = {}) => {
        await api.patch(`/bookings/${id}`, { action, ...payload });
        await get().loadBookings();
        await get().loadDashboard();
      },
      recordPayment: async (bookingId, input) => {
        const data = await api.patch<{ receiptNo: string | null }>('/payments', {
          action: 'record',
          bookingId,
          amount: Math.round(input.amount),
          method: input.method,
          reference: input.reference ?? undefined,
          note: input.note ?? undefined,
        });
        await get().loadBookings();
        return data;
      },
      createManualBooking: async (p) => {
        const s = useAuthStore.getState().artistSession;
        if (!s) throw new Error('Not logged in');
        await api.post('/bookings', { artistId: s.artistId, source: 'ARTIST_MANUAL', ...p });
        await get().loadBookings();
        await get().loadDashboard();
      },
      slots: null,
      loadSlots: async (date, duration, staffId) => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        const data = await api.get<SlotInfo>(
          `/artists/${s.artistId}/slots?date=${date}${duration ? `&duration=${duration}` : ''}${staffId ? `&staffId=${staffId}` : ''}`,
        );
        set({ slots: { ...data, duration, staffId: staffId ?? null } });
      },

      services: [],
      loadServices: async () => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        const data = await api.get<{ services: Service[] }>(`/artist/services?artistId=${s.artistId}`);
        set({ services: data.services });
      },
      saveService: async (sv) => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        await api.post('/artist/services', { artistId: s.artistId, ...sv });
        await get().loadServices();
        await get().loadDashboard();
      },
      deleteService: async (id) => {
        await api.del(`/artist/services?id=${id}`);
        await get().loadServices();
      },

      portfolio: [],
      loadPortfolio: async () => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        const data = await api.get<{ portfolio: PortfolioItem[] }>(`/artist/portfolio?artistId=${s.artistId}`);
        set({ portfolio: data.portfolio });
      },
      addPortfolio: async (p) => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        await api.post('/artist/portfolio', { artistId: s.artistId, ...p });
        await get().loadPortfolio();
      },
      deletePortfolio: async (id) => {
        await api.del(`/artist/portfolio?id=${id}`);
        await get().loadPortfolio();
      },

      customers: [],
      loadCustomers: async () => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        const data = await api.get<{ customers: ArtistCustomer[] }>(`/artist/customers?artistId=${s.artistId}`);
        set({ customers: data.customers });
      },
      saveCustomerNote: async (customerId, note) => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        await api.patch('/artist/customers', { artistId: s.artistId, customerId, note });
        await get().loadCustomers();
      },
      createWalkInCustomer: async (p) => {
        const s = useAuthStore.getState().artistSession;
        if (!s) throw new Error('Not logged in');
        const data = await api.post<{ customer: { id: string; name: string; phone: string; area: string }; existing: boolean }>(
          '/artist/customers',
          { artistId: s.artistId, ...p },
        );
        await get().loadCustomers();
        return data;
      },

      workHours: [],
      workHoursLoading: false,
      loadWorkingHours: async () => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        set({ workHoursLoading: true });
        try {
          const data = await api.get<{ hours: WorkHourView[] }>(`/artist/hours?artistId=${s.artistId}`);
          set({ workHours: data.hours, workHoursLoading: false });
        } catch {
          set({ workHoursLoading: false });
        }
      },
      saveWorkingHours: async (hours) => {
        const s = useAuthStore.getState().artistSession;
        if (!s) throw new Error('Not logged in');
        const data = await api.put<{ hours: WorkHourView[] }>('/artist/hours', { artistId: s.artistId, hours });
        set({ workHours: data.hours });
      },

      saveProfile: async (p) => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        const res = await api.patch<{ ok: true; profile?: { avatarUrl?: string | null; coverUrl?: string | null } }>(
          '/artist/profile',
          { artistId: s.artistId, ...p },
        );
        if (res.profile && res.profile.avatarUrl !== undefined) {
          useAuthStore.getState().updateArtistAvatar(res.profile.avatarUrl ?? null);
        }
        await get().loadDashboard();
      },

      mPlans: [],
      mSubs: [],
      mStats: null,
      mLoading: false,
      loadMemberships: async () => {
        if (!useAuthStore.getState().artistSession) return;
        set({ mLoading: true });
        try {
          const data = await api.get<{
            plans: MembershipPlanView[];
            subs: MembershipSubView[];
            stats: { activeMembers: number; mrr: number; totalRevenue: number; savingsGiven: number; cancelled: number };
          }>('/memberships?scope=studio');
          set({ mPlans: data.plans, mSubs: data.subs, mStats: data.stats });
        } finally {
          set({ mLoading: false });
        }
      },
      savePlan: async (p) => {
        if (p.id) {
          await api.patch('/memberships', { action: 'plan-update', id: p.id, ...p });
        } else {
          await api.post('/memberships', { action: 'plan-create', ...p });
        }
        await get().loadMemberships();
      },
      setPlanStatus: async (id, status) => {
        await api.patch('/memberships', { action: 'plan-status', id, status });
        await get().loadMemberships();
      },
      cancelMemberSub: async (id, reason) => {
        await api.patch('/memberships', { action: 'sub-cancel', id, ...(reason ? { reason } : {}) });
        await get().loadMemberships();
      },

      locProfile: null,
      locLoading: false,
      locMaxRadiusKm: 50,
      loadLocationProfile: async () => {
        set({ locLoading: true });
        try {
          const data = await api.get<{ location: ArtistLocationProfile; settings: { maxRadiusKm: number } }>('/artist/location');
          set({ locProfile: data.location, locMaxRadiusKm: data.settings.maxRadiusKm, locLoading: false });
        } catch {
          set({ locLoading: false });
        }
      },
      saveLocationProfile: async (patch) => {
        const data = await api.patch<{ location: ArtistLocationProfile }>('/artist/location', patch);
        set({ locProfile: data.location });
        await get().loadDashboard().catch(() => {});
      },

      earnings: null,
      loadEarnings: async () => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        const data = await api.get<EarningsData>(`/artist/earnings?artistId=${s.artistId}`);
        set({ earnings: data });
      },

      month: '',
      calendar: [],
      loadCalendar: async (month) => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        set({ month });
        const data = await api.get<{ days: CalendarDay[] }>(`/artist/calendar?artistId=${s.artistId}&month=${month}`);
        set({ calendar: data.days });
      },
      blockDate: async (p) => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        await api.post('/artist/calendar', { artistId: s.artistId, action: 'block', ...p });
        const m = get().month;
        if (m) await get().loadCalendar(m);
      },
      unblock: async (id) => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        await api.post('/artist/calendar', { artistId: s.artistId, action: 'unblock', id });
        const m = get().month;
        if (m) await get().loadCalendar(m);
      },

      conversations: [],
      waConnection: null,
      loadConversations: async () => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        const data = await api.get<{ conversations: WhatsAppConversation[]; connection: WhatsAppConnectionInfo }>(
          `/whatsapp?artistId=${s.artistId}`,
        );
        set({ conversations: data.conversations, waConnection: data.connection });
      },
      thread: null,
      loadThread: async (id) => {
        const data = await api.get<{ conversation: WhatsAppConversation; messages: WhatsAppMsg[] }>(`/whatsapp/${id}`);
        set({ thread: data });
      },
      sendReply: async (convId, text, imageUrl, ref) => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        await api.post('/whatsapp', {
          artistId: s.artistId,
          action: 'reply',
          conversationId: convId,
          text,
          ...(imageUrl ? { imageUrl } : {}),
          ...(ref ? { refKind: ref.kind, refId: ref.id } : {}),
        });
        await get().loadThread(convId);
        await get().loadConversations();
      },
      simulateWhatsApp: async (text, name, phone) => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        await api.post('/whatsapp', {
          artistId: s.artistId,
          action: 'webhook-sim',
          text,
          customerName: name,
          customerPhone: phone,
        });
        await get().loadConversations();
        await get().loadDashboard();
      },
      convertEnquiry: async (convId, p) => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        await api.post('/whatsapp', { artistId: s.artistId, action: 'convert', conversationId: convId, ...p });
        await get().loadThread(convId);
        await get().loadConversations();
        await get().loadBookings();
        await get().loadDashboard();
      },
      connectWhatsApp: async (phone, businessName) => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        await api.post('/whatsapp', { artistId: s.artistId, action: 'connect', phone, businessName });
        await get().loadConversations();
      },
      disconnectWhatsApp: async () => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        await api.post('/whatsapp', { artistId: s.artistId, action: 'disconnect' });
        await get().loadConversations();
      },
      markConvRead: async (convId) => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        await api.post('/whatsapp', { artistId: s.artistId, action: 'read', conversationId: convId });
      },

      notifications: [],
      unread: 0,
      setNotifications: (notifications, unread) => set({ notifications, unread }),
      loadNotifications: async () => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        const data = await api.get<{ notifications: AppNotification[]; unread: number }>(
          `/notifications?scope=ARTIST&userId=${s.userId}`,
        );
        set({ notifications: data.notifications, unread: data.unread });
      },
      markAllRead: async () => {
        const s = useAuthStore.getState().artistSession;
        if (!s) return;
        await api.patch('/notifications', { scope: 'ARTIST', userId: s.userId, all: true });
        await get().loadNotifications();
      },

      reminderFlags: {},
      reminderLead: 120,
      dismissedReminders: [],
      pushEnabled: true,
      setReminderFlag: (key, val) => set((s) => ({ reminderFlags: { ...s.reminderFlags, [key]: val } })),
      setAllReminderFlags: (val) =>
        set({
          reminderFlags: Object.fromEntries([...ARTIST_FLAGS.map((f) => f.key), 'master'].map((k) => [k, val])) as Record<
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

      queue: null,
      setQueue: (queue) => set({ queue }),
      queueLoading: false,
      loadQueue: async (opts) => {
        if (!useAuthStore.getState().artistSession) return;
        if (!opts?.silent) set({ queueLoading: true });
        try {
          const data = await api.get<{ snapshot: QueueSnapshot }>('/queue?scope=business');
          set({ queue: data.snapshot, queueLoading: false });
        } catch {
          set({ queueLoading: false });
        }
      },
      queueAction: async (action, payload = {}) => {
        await api.post<{ snapshot: QueueSnapshot }>('/queue', { action, ...payload });
        await get().loadQueue({ silent: true });
        await get().loadDashboard().catch(() => {});
      },

      loyaltyProgram: null,
      loyaltyStats: null,
      loyaltyLoading: false,
      loyaltyRewards: [],
      loyaltyCampaigns: [],
      loyaltyMembers: [],
      loadLoyaltyProgram: async () => {
        set({ loyaltyLoading: true });
        try {
          const data = await api.get<{
            program: LoyaltyProgramView;
            stats: { members: number; pointsIssued: number; pointsRedeemed: number; pointsExpired: number; pointsOutstanding: number };
            rewards?: LoyaltyRewardView[];
            campaigns?: LoyaltyCampaignView[];
          }>('/loyalty/program');
          set({
            loyaltyProgram: data.program,
            loyaltyStats: data.stats,
            ...(data.rewards ? { loyaltyRewards: data.rewards } : {}),
            ...(data.campaigns ? { loyaltyCampaigns: data.campaigns } : {}),
            loyaltyLoading: false,
          });
        } catch {
          set({ loyaltyLoading: false });
        }
      },
      saveLoyaltyProgram: async (p) => {
        await api.put('/loyalty/program', p);
        await get().loadLoyaltyProgram();
      },
      saveReward: async (p) => {
        if (p.id) await api.patch(`/loyalty/rewards/${p.id}`, p);
        else await api.post('/loyalty/rewards', p);
        await get().loadLoyaltyProgram();
      },
      deleteReward: async (id) => {
        await api.del(`/loyalty/rewards/${id}`);
        await get().loadLoyaltyProgram();
      },
      saveCampaign: async (p) => {
        if (p.id) await api.patch(`/loyalty/campaigns/${p.id}`, p);
        else await api.post('/loyalty/campaigns', p);
        await get().loadLoyaltyProgram();
      },
      deleteCampaign: async (id) => {
        await api.del(`/loyalty/campaigns/${id}`);
        await get().loadLoyaltyProgram();
      },
      loadLoyaltyMembers: async (q) => {
        try {
          const data = await api.get<{ members: LoyaltyMemberView[] }>(
            `/loyalty/members${q ? `?q=${encodeURIComponent(q)}` : ''}`,
          );
          set({ loyaltyMembers: data.members });
        } catch {
          set({ loyaltyMembers: [] });
        }
      },
      adjustMemberPoints: async (customerId, points, reason) => {
        await api.post('/loyalty/members/adjust', { customerId, points, reason });
        await get().loadLoyaltyMembers();
      },

      staff: [],
      staffLoading: false,
      loadStaff: async () => {
        if (!useAuthStore.getState().artistSession) return;
        set({ staffLoading: true });
        try {
          const data = await api.get<{ staff: StaffMember[] }>('/staff');
          set({ staff: data.staff, staffLoading: false });
        } catch {
          set({ staffLoading: false });
        }
      },
      saveStaff: async (p) => {
        if (!useAuthStore.getState().artistSession) throw new Error('Not logged in');
        if (p.id) await api.post('/staff', { action: 'update', id: p.id, ...p });
        else await api.post('/staff', { action: 'create', ...p });
        await get().loadStaff();
      },
      deleteStaff: async (id) => {
        await api.post('/staff', { action: 'delete', id });
        await get().loadStaff();
      },
      saveStaffHours: async (id, hours) => {
        await api.post('/staff', { action: 'hours', id, hours });
        await get().loadStaff();
      },
      saveStaffServices: async (id, services) => {
        await api.post('/staff', { action: 'services', id, services });
        await get().loadStaff();
      },

      consultations: [],
      consultationsLoading: false,
      consultation: null,
      loadConsultations: async () => {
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
      consultationAction: async (id, action, payload = {}) => {
        await api.patch(`/consultations/${id}`, { action, ...payload });
        await get().loadConsultation(id);
        await get().loadConsultations();
      },
      sendConsultationMessage: async (id, p) => {
        await api.post(`/consultations/${id}/messages`, p);
        await get().loadConsultation(id);
      },
      convertConsultation: async (id, bookingId) => {
        await api.patch(`/consultations/${id}`, { action: 'convert', bookingId });
        await get().loadConsultation(id);
        await get().loadConsultations();
      },

      myPackages: [],
      myPackagesLoading: false,
      loadMyPackages: async () => {
        set({ myPackagesLoading: true });
        try {
          const data = await api.get<{ packages: PackageView[] }>('/packages?scope=mine');
          set({ myPackages: data.packages, myPackagesLoading: false });
        } catch {
          set({ myPackagesLoading: false });
        }
      },
      savePackage: async (p) => {
        if (p.id) await api.patch(`/packages/${p.id}`, p);
        else await api.post('/packages', p);
        await get().loadMyPackages();
      },
      deletePackage: async (id) => {
        await api.del(`/packages/${id}`);
        await get().loadMyPackages();
      },

      myGroups: [],
      myGroupsLoading: false,
      loadMyGroups: async () => {
        set({ myGroupsLoading: true });
        try {
          const data = await api.get<{ groups: GroupBookingView[] }>('/group-bookings?scope=business');
          set({ myGroups: data.groups, myGroupsLoading: false });
        } catch {
          set({ myGroupsLoading: false });
        }
      },
      loadMyGroup: async (id) => {
        try {
          const data = await api.get<{ group: GroupBookingView }>(`/group-bookings/${id}`);
          set((s) => ({ myGroups: s.myGroups.map((g) => (g.id === id ? data.group : g)) }));
          return data.group;
        } catch {
          return null;
        }
      },
      groupAction: async (id, action, payload = {}) => {
        await api.patch(`/group-bookings/${id}`, { action, ...payload });
        await get().loadMyGroup(id);
        await get().loadMyGroups();
      },

      sellerOverview: null,
      sellerOverviewLoading: false,
      loadSellerOverview: async (force) => {
        if (get().sellerOverview && !force) return;
        set({ sellerOverviewLoading: true });
        try {
          const data = await api.get<SellerOverview>('/seller/shop');
          set({ sellerOverview: data, sellerOverviewLoading: false });
        } catch (e) {
          set({ sellerOverviewLoading: false });
          useUiStore.getState().toast(e instanceof Error ? e.message : 'Could not load storefront', 'error');
        }
      },
      sellerProducts: [],
      sellerProductsLoading: false,
      sellerCategories: [],
      sellerBrands: [],
      loadSellerProducts: async (opts) => {
        set({ sellerProductsLoading: true });
        const qs = new URLSearchParams();
        if (opts?.status && opts.status !== 'ALL') qs.set('status', opts.status);
        if (opts?.q) qs.set('q', opts.q);
        qs.set('pageSize', '50');
        try {
          const data = await api.get<{ products: SellerProduct[]; categories: ShopCategoryRow[]; brands: ShopBrandRow[] }>(
            `/seller/shop/products?${qs.toString()}`,
          );
          set({
            sellerProducts: data.products,
            sellerCategories: data.categories,
            sellerBrands: data.brands,
            sellerProductsLoading: false,
          });
        } catch {
          set({ sellerProductsLoading: false });
        }
      },
      saveSellerProduct: async (payload) => {
        try {
          if (payload.id) {
            await api.patch(`/seller/shop/products/${payload.id}`, payload);
          } else {
            await api.post('/seller/shop/products', payload);
          }
          await Promise.all([get().loadSellerProducts(), get().loadSellerOverview(true)]);
          return true;
        } catch (e) {
          useUiStore.getState().toast(e instanceof Error ? e.message : 'Could not save product', 'error');
          return false;
        }
      },
      deleteSellerProduct: async (id) => {
        try {
          await api.del(`/seller/shop/products/${id}`);
          await Promise.all([get().loadSellerProducts(), get().loadSellerOverview(true)]);
          return true;
        } catch {
          return false;
        }
      },
      sellerOrders: [],
      sellerOrdersLoading: false,
      sellerOrdersFilter: 'ACTIVE',
      setSellerOrdersFilter: (sellerOrdersFilter) => set({ sellerOrdersFilter }),
      loadSellerOrders: async () => {
        set({ sellerOrdersLoading: true });
        try {
          const data = await api.get<{ items: SellerOrderItemRow[] }>(
            `/seller/shop/orders?status=${get().sellerOrdersFilter}`,
          );
          set({ sellerOrders: data.items, sellerOrdersLoading: false });
        } catch {
          set({ sellerOrdersLoading: false });
        }
      },
      sellerItemAction: async (itemId, action, payload = {}) => {
        try {
          await api.patch(`/seller/shop/orders/${itemId}`, { action, ...payload });
          await Promise.all([get().loadSellerOrders(), get().loadSellerOverview(true)]);
          return true;
        } catch (e) {
          useUiStore.getState().toast(e instanceof Error ? e.message : 'Order action failed', 'error');
          return false;
        }
      },
      sellerReturns: [],
      sellerReturnsLoading: false,
      loadSellerReturns: async () => {
        set({ sellerReturnsLoading: true });
        try {
          const data = await api.get<{ returns: SellerReturnRow[] }>('/seller/shop/returns');
          set({ sellerReturns: data.returns, sellerReturnsLoading: false });
        } catch {
          set({ sellerReturnsLoading: false });
        }
      },
      sellerReturnAction: async (id, action, payload = {}) => {
        try {
          await api.patch(`/seller/shop/returns/${id}`, { action, ...payload });
          await Promise.all([get().loadSellerReturns(), get().loadSellerOverview(true)]);
          return true;
        } catch {
          return false;
        }
      },

      allArtists: [],
      loadAllArtists: async () => {
        const data = await api.get<{ artists: ArtistCard[] }>('/artists?all=1');
        set({ allArtists: data.artists });
      },
      resetSessionData: () =>
        set({
          dashboard: null,
          bookings: [],
          notifications: [],
          unread: 0,
          conversations: [],
          queue: null,
          staff: [],
          consultations: [],
          myPackages: [],
          myGroups: [],
          sellerOverview: null,
          sellerProducts: [],
          sellerOrders: [],
        }),
    }),
    {
      name: 'veloria.artist',
      storage: createJSONStorage(() => asyncStorageAdapter),
      partialize: (s) => ({
        reminderFlags: s.reminderFlags,
        reminderLead: s.reminderLead,
        dismissedReminders: s.dismissedReminders,
        pushEnabled: s.pushEnabled,
      }),
    },
  ),
);
