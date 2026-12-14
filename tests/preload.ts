import { mock } from 'bun:test';

const memoryStore = new Map<string, string>();
const secureMemory = new Map<string, string>();

mock.module('react-native', () => ({
  Platform: {
    OS: 'ios',
    select: (obj: Record<string, unknown>) => obj.ios ?? obj.default,
  },
  BackHandler: {
    addEventListener: () => ({ remove: () => undefined }),
  },
  useWindowDimensions: () => ({ width: 390, height: 844, scale: 3, fontScale: 1 }),
  StyleSheet: {
    create: <T extends Record<string, unknown>>(s: T) => s,
    hairlineWidth: 0.5,
  },
  Linking: {
    openURL: async () => true,
  },
  Share: {
    share: async () => ({ action: 'sharedAction' }),
  },
}));

mock.module('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }: { children: unknown }) => children,
  useSafeAreaInsets: () => ({ top: 44, right: 0, bottom: 34, left: 0 }),
}));

mock.module('expo-secure-store', () => ({
  AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 1,
  setItemAsync: async (k: string, v: string) => {
    secureMemory.set(k, v);
  },
  getItemAsync: async (k: string) => secureMemory.get(k) ?? null,
  deleteItemAsync: async (k: string) => {
    secureMemory.delete(k);
  },
}));

mock.module('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (k: string) => memoryStore.get(k) ?? null,
    setItem: async (k: string, v: string) => {
      memoryStore.set(k, v);
    },
    removeItem: async (k: string) => {
      memoryStore.delete(k);
    },
  },
}));
