// Auth, registration, session restoration, market/country state, and account deletion slice
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { api, onUnauthorized, setAuthToken } from '../services/apiClient';
import { asyncStorageAdapter, loadSessionToken, saveSessionToken } from '../services/storage';
import { setActiveCountry } from '../services/format';
import { DEFAULT_COUNTRY_CODE, getCountry, hydrateCountries, isSupportedCountry } from '../config/countries';
import type { ArtistSession, AuthUser, CustomerSession, DeletionMyData } from '../types/veloria';
import { useUiStore } from './uiStore';
import { realtimeDisconnect, realtimeRefreshIdentity } from '../services/socketClient';

export type AppMode = 'customer' | 'artist' | 'admin';
export type AuthOtpChannel = 'sms' | 'email';

export interface AuthOtpRequest {
  channel: AuthOtpChannel;
  phone?: string;
  email?: string;
}

export interface AuthOtpResponse {
  debugCode?: string;
  expiresInSec?: number;
  channel: AuthOtpChannel;
  target: string;
}

export interface AuthVerifyPayload {
  otp: string;
  channel: AuthOtpChannel;
  phone?: string;
  email?: string;
  name?: string;
  linkEmail?: string;
  role?: 'CUSTOMER' | 'ARTIST';
  businessName?: string;
  regCountry?: string;
}

interface AuthMeResponse {
  user: AuthUser | null;
  customer?: { customerId: string; area: string; country?: string } | null;
  artist?: { artistId: string; businessName: string; status: string; country?: string } | null;
  isNew?: boolean;
  sessionToken?: string;
}

export interface PendingReferral {
  code: string;
  source: string;
  context: string | null;
  ts: number;
}

interface AuthState {
  status: 'loading' | 'anon' | 'authed';
  user: AuthUser | null;
  mode: AppMode;
  countryCode: string;
  customerSession: CustomerSession | null;
  artistSession: ArtistSession | null;
  onboardedFor: string[];
  pendingReferral: PendingReferral | null;

  deletionData: DeletionMyData | null;
  deletionLoading: boolean;

  bootstrapAuth: () => Promise<void>;
  refreshCountryRegistry: () => Promise<void>;
  detectCountry: (hint?: { lat?: number; lng?: number }) => Promise<void>;
  setAnonCountry: (code: string) => void;
  capturePendingReferral: (code: string, source?: string, context?: string | null) => void;
  clearPendingReferral: () => void;

  authRequestOtp: (req: AuthOtpRequest) => Promise<AuthOtpResponse>;
  authVerify: (payload: AuthVerifyPayload) => Promise<{ isNew: boolean }>;
  completeOnboarding: (userId: string) => void;
  updateProfile: (p: { name?: string; email?: string; avatarUrl?: string | null }) => Promise<void>;
  updateArtistAvatar: (avatarUrl: string | null) => void;
  logoutAll: () => Promise<void>;
  handleSessionExpired: () => void;

  loadDeletion: () => Promise<void>;
  requestDeletionOtp: () => Promise<AuthOtpResponse>;
  submitDeletion: (p: { reason: string; reasonNote?: string; otp: string }) => Promise<{ ref: string }>;
  cancelDeletion: (id: string) => Promise<void>;
}

const PENDING_REF_TTL_MS = 7 * 24 * 3600 * 1000;

function resolveMode(role: string): AppMode {
  if (role === 'ARTIST') return 'artist';
  if (role !== 'CUSTOMER' && role !== 'DELETED') return 'admin';
  return 'customer';
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      status: 'loading',
      user: null,
      mode: 'customer',
      countryCode: DEFAULT_COUNTRY_CODE,
      customerSession: null,
      artistSession: null,
      onboardedFor: [],
      pendingReferral: null,
      deletionData: null,
      deletionLoading: false,

      bootstrapAuth: async () => {
        const storedToken = await loadSessionToken();
        setAuthToken(storedToken);
        await get().refreshCountryRegistry();
        try {
          const data = await api.get<AuthMeResponse>('/auth');
          if (!data.user) {
            await saveSessionToken(null);
            setAuthToken(null);
            set({ status: 'anon', user: null, mode: 'customer', customerSession: null, artistSession: null });
            await get().detectCountry();
            return;
          }
          const mode = resolveMode(data.user.role);
          let nextCountry = get().countryCode;
          if (mode === 'artist' && data.artist?.country && isSupportedCountry(data.artist.country)) {
            nextCountry = data.artist.country;
          } else if (mode === 'customer' && data.customer?.country && isSupportedCountry(data.customer.country)) {
            nextCountry = data.customer.country;
          }
          setActiveCountry(nextCountry);
          set({
            status: 'authed',
            user: data.user,
            mode,
            countryCode: nextCountry,
            customerSession:
              mode === 'customer'
                ? {
                    id: data.user.id,
                    userId: data.user.id,
                    customerId: data.customer?.customerId ?? '',
                    name: data.user.name,
                    phone: data.user.phone,
                    avatarUrl: data.user.avatarUrl,
                    area: data.customer?.area ?? 'Andheri West',
                  }
                : null,
            artistSession:
              mode === 'artist'
                ? {
                    userId: data.user.id,
                    artistId: data.artist?.artistId ?? '',
                    businessName: data.artist?.businessName ?? data.user.name,
                    name: data.user.name,
                    avatarUrl: data.user.avatarUrl,
                    status: data.artist?.status ?? 'PENDING',
                  }
                : null,
          });
          realtimeRefreshIdentity();
        } catch {
          set({ status: 'anon', user: null, customerSession: null, artistSession: null });
        }
      },

      refreshCountryRegistry: async () => {
        try {
          const data = await api.get<{ countries: Array<Record<string, unknown> & { code: string }>; defaultCode: string }>('/config/countries');
          hydrateCountries(data.countries as never);
          const cfg = getCountry(get().countryCode);
          if (cfg.active === false && get().status !== 'authed') {
            const fallback = getCountry(data.defaultCode);
            set({ countryCode: fallback.code });
            setActiveCountry(fallback.code);
          } else {
            setActiveCountry(cfg.code);
          }
        } catch {
          setActiveCountry(get().countryCode);
        }
      },

      detectCountry: async (hint) => {
        if (get().status === 'authed') return;
        try {
          const q = new URLSearchParams();
          if (typeof hint?.lat === 'number' && typeof hint?.lng === 'number') {
            q.set('lat', String(hint.lat));
            q.set('lng', String(hint.lng));
          } else if (typeof Intl !== 'undefined') {
            const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
            if (tz) q.set('tz', tz);
          }
          const data = await api.get<{ code: string }>(`/geo/country?${q.toString()}`);
          if (isSupportedCountry(data.code) && data.code !== get().countryCode) {
            const cfg = getCountry(data.code);
            set({ countryCode: cfg.code });
            setActiveCountry(cfg.code);
          }
        } catch {
          /* best-effort fallback */
        }
      },

      setAnonCountry: (code) => {
        if (get().status === 'authed' || !isSupportedCountry(code)) return;
        const cfg = getCountry(code);
        if (cfg.active === false) return;
        set({ countryCode: cfg.code });
        setActiveCountry(cfg.code);
      },

      capturePendingReferral: (code, source = 'LINK', context = null) => {
        if (!code) return;
        set({
          pendingReferral: {
            code: code.toUpperCase().trim(),
            source,
            context,
            ts: Date.now(),
          },
        });
      },

      clearPendingReferral: () => set({ pendingReferral: null }),

      authRequestOtp: async (req) => {
        return await api.post<AuthOtpResponse>('/auth', {
          action: 'request-otp',
          country: get().countryCode,
          ...(req.channel === 'email' ? { email: req.email } : { phone: req.phone }),
        });
      },

      authVerify: async (payload) => {
        const ref = get().pendingReferral;
        const validRef = ref && Date.now() - ref.ts <= PENDING_REF_TTL_MS ? ref : null;
        if (ref && !validRef) set({ pendingReferral: null });

        const registrationCountry = payload.regCountry ?? get().countryCode;
        const data = await api.post<AuthMeResponse>('/auth', {
          action: 'verify',
          country: registrationCountry,
          ...(payload.channel === 'email' ? { email: payload.email } : { phone: payload.phone }),
          otp: payload.otp,
          ...(payload.name ? { name: payload.name } : {}),
          ...(payload.linkEmail ? { linkEmail: payload.linkEmail } : {}),
          ...(payload.role ? { role: payload.role } : {}),
          ...(payload.businessName ? { businessName: payload.businessName } : {}),
          ...(validRef ? { ref: validRef.code, refSource: validRef.source, refContext: validRef.context ?? undefined } : {}),
        });

        if (!data.user) throw new Error('Sign-in failed — please try again');
        if (validRef && data.isNew) set({ pendingReferral: null });

        if (data.sessionToken) {
          setAuthToken(data.sessionToken);
          await saveSessionToken(data.sessionToken);
        }

        const mode = resolveMode(data.user.role);
        let nextCountry = get().countryCode;
        if (mode === 'artist' && data.artist?.country && isSupportedCountry(data.artist.country)) {
          nextCountry = data.artist.country;
        } else if (mode === 'customer' && data.customer?.country && isSupportedCountry(data.customer.country)) {
          nextCountry = data.customer.country;
        }
        setActiveCountry(nextCountry);

        set({
          status: 'authed',
          user: data.user,
          mode,
          countryCode: nextCountry,
          customerSession:
            mode === 'customer'
              ? {
                  id: data.user.id,
                  userId: data.user.id,
                  customerId: data.customer?.customerId ?? '',
                  name: data.user.name,
                  phone: data.user.phone,
                  avatarUrl: data.user.avatarUrl,
                  area: data.customer?.area ?? 'Andheri West',
                }
              : null,
          artistSession:
            mode === 'artist'
              ? {
                  userId: data.user.id,
                  artistId: data.artist?.artistId ?? '',
                  businessName: data.artist?.businessName ?? data.user.name,
                  name: data.user.name,
                  avatarUrl: data.user.avatarUrl,
                  status: data.artist?.status ?? 'PENDING',
                }
              : null,
        });
        realtimeRefreshIdentity();
        return { isNew: !!data.isNew };
      },

      completeOnboarding: (userId) =>
        set((s) => ({
          onboardedFor: s.onboardedFor.includes(userId) ? s.onboardedFor : [...s.onboardedFor, userId],
        })),

      updateProfile: async (p) => {
        const res = await api.patch<{ ok: true; user: AuthUser }>('/me', p);
        set((s) => ({
          user: s.user ? { ...s.user, ...res.user } : res.user,
          customerSession: s.customerSession
            ? { ...s.customerSession, name: res.user.name, avatarUrl: res.user.avatarUrl }
            : null,
          artistSession: s.artistSession
            ? { ...s.artistSession, name: res.user.name, avatarUrl: res.user.avatarUrl }
            : null,
        }));
      },

      updateArtistAvatar: (avatarUrl) =>
        set((s) => ({
          user: s.user ? { ...s.user, avatarUrl } : null,
          artistSession: s.artistSession ? { ...s.artistSession, avatarUrl } : null,
        })),

      logoutAll: async () => {
        try {
          await api.post('/auth', { action: 'logout' });
        } catch {
          /* ignore */
        }
        await saveSessionToken(null);
        setAuthToken(null);
        realtimeDisconnect();
        set({
          status: 'anon',
          user: null,
          mode: 'customer',
          customerSession: null,
          artistSession: null,
          deletionData: null,
        });
      },

      handleSessionExpired: () => {
        if (get().status !== 'authed') return;
        void saveSessionToken(null);
        setAuthToken(null);
        realtimeDisconnect();
        set({
          status: 'anon',
          user: null,
          mode: 'customer',
          customerSession: null,
          artistSession: null,
        });
        useUiStore.getState().toast('Your session ended — please sign in again', 'info');
      },

      loadDeletion: async () => {
        set({ deletionLoading: true });
        try {
          const data = await api.get<DeletionMyData>('/deletion');
          set({ deletionData: data, deletionLoading: false });
        } catch {
          set({ deletionLoading: false });
        }
      },

      requestDeletionOtp: async () => {
        return await api.post<AuthOtpResponse>('/deletion', { action: 'otp-request' });
      },

      submitDeletion: async (p) => {
        const res = await api.post<{ ref: string }>('/deletion', { action: 'request', ...p });
        await get().loadDeletion();
        return res;
      },

      cancelDeletion: async (id) => {
        await api.post('/deletion', { action: 'cancel', id });
        await get().loadDeletion();
      },
    }),
    {
      name: 'veloria.auth',
      storage: createJSONStorage(() => asyncStorageAdapter),
      partialize: (s) => ({
        onboardedFor: s.onboardedFor,
        countryCode: s.countryCode,
        pendingReferral: s.pendingReferral,
      }),
    },
  ),
);

onUnauthorized(() => {
  useAuthStore.getState().handleSessionExpired();
});
