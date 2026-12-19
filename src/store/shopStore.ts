// Customer shop marketplace store (boot, products, search, cart, wishlist, coupons, orders)
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { api } from '../services/apiClient';
import { asyncStorageAdapter } from '../services/storage';
import type {
  ShopBoot,
  ShopCartSnapshot,
  ShopCouponView,
  ShopOrderDetail,
  ShopOrderRow,
  ShopProductCard,
  ShopProductDetail,
} from '../types/veloria';
import { useAuthStore } from './authStore';
import { useUiStore } from './uiStore';

export const MAX_VISITED_PRODUCTS = 5;

export interface VisitedProductEntry {
  id: string;
  name: string;
  sellerName: string;
  imageUrl: string | null;
  price: number;
  mrp: number | null;
  rating: number;
  reviewCount: number;
  visitCount: number;
  lastVisitedAt: number;
}

interface ShopSearchResult {
  items: ShopProductCard[];
  total: number;
  page: number;
  hasMore: boolean;
  suggestions?: {
    categories: { key: string; name: string }[];
    brands: { id: string; name: string }[];
    sellers: { id: string; name: string; avatarUrl: string | null }[];
  };
  popular: string[];
}

interface ShopState {
  boot: ShopBoot | null;
  bootLoading: boolean;
  loadBoot: (force?: boolean) => Promise<void>;

  listing: { items: ShopProductCard[]; total: number; page: number; hasMore: boolean } | null;
  listingLoading: boolean;
  loadListing: (params: Record<string, string | number | undefined>, append?: boolean) => Promise<void>;

  detail: ShopProductDetail | null;
  detailLoading: boolean;
  loadDetail: (id: string) => Promise<ShopProductDetail | null>;
  clearDetail: () => void;

  visitedByUser: Record<string, VisitedProductEntry[]>;
  recordVisitedProduct: (product: Omit<VisitedProductEntry, 'visitCount' | 'lastVisitedAt'>) => void;
  getVisitedProducts: (userId?: string | null) => VisitedProductEntry[];

  searchResult: ShopSearchResult | null;
  searchLoading: boolean;
  searchHistory: string[];
  runSearch: (q: string, opts?: Record<string, string | number | undefined>, append?: boolean) => Promise<void>;
  clearSearchHistory: () => void;

  cart: ShopCartSnapshot | null;
  cartLoading: boolean;
  cartCount: number;
  loadCart: () => Promise<void>;
  addToCart: (variantId: string, qty?: number) => Promise<boolean>;
  setCartQty: (lineId: string, qty: number) => Promise<boolean>;
  removeCartLine: (lineId: string) => Promise<boolean>;
  clearCart: () => Promise<void>;

  wishlistIds: string[];
  wishlistItems: ShopProductCard[];
  wishlistLoading: boolean;
  loadWishlist: () => Promise<void>;
  toggleWishlist: (productId: string) => Promise<boolean>;

  coupons: ShopCouponView[];
  loadCoupons: () => Promise<void>;

  orders: ShopOrderRow[];
  ordersLoading: boolean;
  ordersFilter: string;
  setOrdersFilter: (f: string) => void;
  loadOrders: (status?: string) => Promise<void>;
  orderDetail: ShopOrderDetail | null;
  orderLoading: boolean;
  loadOrder: (id: string) => Promise<ShopOrderDetail | null>;
  cancelOrder: (id: string, reason: string) => Promise<boolean>;
  requestReturn: (orderId: string, orderItemId: string, reason: string, comment?: string) => Promise<boolean>;
  reorder: (orderId: string) => Promise<{ added: { name: string; qty: number }[]; skipped: { name: string; reason: string }[] } | null>;
  submitReview: (orderItemId: string, rating: number, comment: string, title?: string) => Promise<boolean>;
}

export const useShopStore = create<ShopState>()(
  persist(
    (set, get) => ({
      boot: null,
      bootLoading: false,
      loadBoot: async (force) => {
        if (get().boot && !force) return;
        set({ bootLoading: true });
        try {
          const data = await api.get<ShopBoot>(`/shop/bootstrap?country=${useAuthStore.getState().countryCode}`);
          set({ boot: data, bootLoading: false });
        } catch {
          set({ bootLoading: false });
        }
      },

      listing: null,
      listingLoading: false,
      loadListing: async (params, append) => {
        if (append && get().listingLoading) return;
        set({ listingLoading: true });
        const qs = new URLSearchParams();
        for (const [k, v] of Object.entries(params)) {
          if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
        }
        try {
          const data = await api.get<{ items: ShopProductCard[]; total: number; page: number; hasMore: boolean }>(
            `/shop/products?${qs.toString()}`,
          );
          set((s) => {
            const merged =
              append && s.listing
                ? [
                    ...s.listing.items,
                    ...data.items.filter((it) => !s.listing!.items.some((x) => x.id === it.id)),
                  ]
                : data.items;
            return {
              listing: { items: merged, total: data.total, page: data.page, hasMore: data.hasMore },
              listingLoading: false,
            };
          });
        } catch {
          set({ listingLoading: false });
        }
      },

      detail: null,
      detailLoading: false,
      visitedByUser: {},
      recordVisitedProduct: (product) => {
        const userId = useAuthStore.getState().user?.id;
        if (!userId || !product.id) return;
        set((s) => {
          const existingList = s.visitedByUser[userId] ?? [];
          const prev = existingList.find((p) => p.id === product.id);
          const updated: VisitedProductEntry = {
            ...product,
            visitCount: (prev?.visitCount ?? 0) + 1,
            lastVisitedAt: Date.now(),
          };
          const merged = [updated, ...existingList.filter((p) => p.id !== product.id)]
            .sort((a, b) => b.visitCount - a.visitCount || b.lastVisitedAt - a.lastVisitedAt)
            .slice(0, MAX_VISITED_PRODUCTS);
          return {
            visitedByUser: {
              ...s.visitedByUser,
              [userId]: merged,
            },
          };
        });
      },
      getVisitedProducts: (userId) => {
        const uid = userId ?? useAuthStore.getState().user?.id;
        if (!uid) return [];
        return (get().visitedByUser[uid] ?? []).slice(0, MAX_VISITED_PRODUCTS);
      },
      loadDetail: async (id) => {
        set({ detailLoading: true, detail: null });
        try {
          const data = await api.get<ShopProductDetail>(`/shop/products/${id}`);
          set({ detail: data, detailLoading: false });
          const defaultVar = data.variants[0];
          get().recordVisitedProduct({
            id: data.product.id,
            name: data.product.name,
            sellerName: data.seller.name,
            imageUrl: defaultVar?.imageUrl ?? data.product.images[0] ?? null,
            price: defaultVar?.price ?? data.product.price,
            mrp: defaultVar?.mrp ?? null,
            rating: data.product.rating,
            reviewCount: data.product.reviewCount,
          });
          void api.post('/shop/recently-viewed', { productId: id }).catch(() => undefined);
          return data;
        } catch {
          set({ detailLoading: false });
          return null;
        }
      },
      clearDetail: () => set({ detail: null }),

      searchResult: null,
      searchLoading: false,
      searchHistory: [],
      runSearch: async (q, opts, append) => {
        if (append && get().searchLoading) return;
        const clean = q.trim().slice(0, 60);
        if (clean) {
          set((s) => ({
            searchHistory: [clean, ...s.searchHistory.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 8),
          }));
        }
        set({ searchLoading: true });
        const qs = new URLSearchParams({ q: clean, country: useAuthStore.getState().countryCode });
        for (const [k, v] of Object.entries(opts ?? {})) {
          if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
        }
        try {
          const data = await api.get<ShopSearchResult>(`/shop/search?${qs.toString()}`);
          set((s) => ({
            searchResult: append && s.searchResult ? { ...data, items: [...s.searchResult.items, ...data.items] } : data,
            searchLoading: false,
          }));
        } catch {
          set({ searchLoading: false });
        }
      },
      clearSearchHistory: () => set({ searchHistory: [] }),

      cart: null,
      cartLoading: false,
      cartCount: 0,
      loadCart: async () => {
        if (!useAuthStore.getState().customerSession) {
          set({ cart: null, cartCount: 0 });
          return;
        }
        set({ cartLoading: true });
        try {
          const data = await api.get<ShopCartSnapshot>(`/shop/cart?country=${useAuthStore.getState().countryCode}`);
          set({ cart: data, cartCount: data.itemCount, cartLoading: false });
        } catch {
          set({ cartLoading: false });
        }
      },
      addToCart: async (variantId, qty = 1) => {
        if (!useAuthStore.getState().customerSession) {
          useUiStore.getState().toast('Log in to start your beauty bag', 'info');
          return false;
        }
        try {
          const data = await api.post<ShopCartSnapshot & { ok: boolean }>('/shop/cart', {
            variantId,
            qty,
            country: useAuthStore.getState().countryCode,
          });
          set({ cart: data, cartCount: data.itemCount });
          return true;
        } catch (e) {
          useUiStore.getState().toast(e instanceof Error ? e.message : 'Could not add to bag', 'error');
          return false;
        }
      },
      setCartQty: async (lineId, qty) => {
        try {
          const data = await api.patch<ShopCartSnapshot & { ok: boolean }>('/shop/cart', {
            id: lineId,
            qty,
            country: useAuthStore.getState().countryCode,
          });
          set({ cart: data, cartCount: data.itemCount });
          return true;
        } catch (e) {
          useUiStore.getState().toast(e instanceof Error ? e.message : 'Could not update the bag', 'error');
          return false;
        }
      },
      removeCartLine: async (lineId) => {
        try {
          const data = await api.del<ShopCartSnapshot & { ok: boolean }>(
            `/shop/cart?id=${lineId}&country=${useAuthStore.getState().countryCode}`,
          );
          set({ cart: data, cartCount: data.itemCount });
          return true;
        } catch {
          return false;
        }
      },
      clearCart: async () => {
        try {
          const data = await api.del<ShopCartSnapshot & { ok: boolean }>(
            `/shop/cart?all=1&country=${useAuthStore.getState().countryCode}`,
          );
          set({ cart: data, cartCount: data.itemCount });
        } catch {
          /* ignore */
        }
      },

      wishlistIds: [],
      wishlistItems: [],
      wishlistLoading: false,
      loadWishlist: async () => {
        if (!useAuthStore.getState().customerSession) {
          set({ wishlistIds: [], wishlistItems: [] });
          return;
        }
        set({ wishlistLoading: true });
        try {
          const data = await api.get<{ productIds: string[]; items: ShopProductCard[] }>('/shop/wishlist');
          set({ wishlistIds: data.productIds, wishlistItems: data.items, wishlistLoading: false });
        } catch {
          set({ wishlistLoading: false });
        }
      },
      toggleWishlist: async (productId) => {
        if (!useAuthStore.getState().customerSession) {
          useUiStore.getState().toast('Log in to save products to your wishlist', 'info');
          return false;
        }
        const had = get().wishlistIds.includes(productId);
        set((st) => ({
          wishlistIds: had ? st.wishlistIds.filter((x) => x !== productId) : [...st.wishlistIds, productId],
        }));
        try {
          const data = await api.post<{ wishlisted: boolean; productIds: string[] }>('/shop/wishlist', { productId });
          set({ wishlistIds: data.productIds });
          useUiStore.getState().toast(data.wishlisted ? 'Saved to your wishlist' : 'Removed from your wishlist', 'success');
          return data.wishlisted;
        } catch {
          set((st) => ({
            wishlistIds: had ? [...st.wishlistIds, productId] : st.wishlistIds.filter((x) => x !== productId),
          }));
          useUiStore.getState().toast('Could not update wishlist', 'error');
          return had;
        }
      },

      coupons: [],
      loadCoupons: async () => {
        try {
          const data = await api.get<{ coupons: ShopCouponView[] }>(
            `/shop/coupons?country=${useAuthStore.getState().countryCode}`,
          );
          set({ coupons: data.coupons });
        } catch {
          /* ignore */
        }
      },

      orders: [],
      ordersLoading: false,
      ordersFilter: 'ACTIVE',
      setOrdersFilter: (ordersFilter) => set({ ordersFilter }),
      loadOrders: async (status) => {
        if (!useAuthStore.getState().customerSession) {
          set({ orders: [] });
          return;
        }
        const f = status ?? get().ordersFilter;
        set({ ordersLoading: true });
        try {
          const data = await api.get<{ orders: ShopOrderRow[] }>(`/shop/orders?status=${f}`);
          set({ orders: data.orders, ordersLoading: false });
        } catch {
          set({ ordersLoading: false });
        }
      },
      orderDetail: null,
      orderLoading: false,
      loadOrder: async (id) => {
        set({ orderLoading: true, orderDetail: null });
        try {
          const data = await api.get<{ order: ShopOrderDetail }>(`/shop/orders/${id}`);
          set({ orderDetail: data.order, orderLoading: false });
          return data.order;
        } catch {
          set({ orderLoading: false });
          return null;
        }
      },
      cancelOrder: async (id, reason) => {
        try {
          await api.patch(`/shop/orders/${id}`, { action: 'cancel', reason });
          useUiStore.getState().toast('Order cancelled', 'success');
          await Promise.all([get().loadOrder(id), get().loadOrders()]);
          return true;
        } catch (e) {
          useUiStore.getState().toast(e instanceof Error ? e.message : 'Could not cancel the order', 'error');
          return false;
        }
      },
      requestReturn: async (orderId, orderItemId, reason, comment) => {
        try {
          await api.patch(`/shop/orders/${orderId}`, { action: 'return', orderItemId, reason, comment });
          useUiStore.getState().toast('Return requested — seller will inspect', 'success');
          await get().loadOrder(orderId);
          return true;
        } catch (e) {
          useUiStore.getState().toast(e instanceof Error ? e.message : 'Could not open return', 'error');
          return false;
        }
      },
      reorder: async (orderId) => {
        try {
          const data = await api.patch<{
            added: { name: string; qty: number }[];
            skipped: { name: string; reason: string }[];
          }>(`/shop/orders/${orderId}`, { action: 'reorder' });
          await get().loadCart();
          useUiStore.getState().toast(`${data.added.length} item(s) added to bag`, 'success');
          return data;
        } catch (e) {
          useUiStore.getState().toast(e instanceof Error ? e.message : 'Could not reorder', 'error');
          return null;
        }
      },
      submitReview: async (orderItemId, rating, comment, title) => {
        try {
          await api.post('/shop/reviews', { orderItemId, rating, comment, title });
          useUiStore.getState().toast('Thanks for the review!', 'success');
          return true;
        } catch (e) {
          useUiStore.getState().toast(e instanceof Error ? e.message : 'Could not post review', 'error');
          return false;
        }
      },
    }),
    {
      name: 'veloria.shop',
      storage: createJSONStorage(() => asyncStorageAdapter),
      partialize: (s) => ({
        searchHistory: s.searchHistory,
        visitedByUser: s.visitedByUser,
      }),
    },
  ),
);
