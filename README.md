# VELORIA Mobile (`project-mobile/`)

Standalone React Native (Expo SDK 58 + TypeScript + React Navigation) mobile application extracted from the VELORIA platform and connected directly to `project-web/` (`/api/veloria/*` REST APIs + Socket.IO realtime server).

## Architecture Overview

- **Navigation**: `RootNavigator` (`Splash` -> `Auth` -> `Onboarding` -> `CustomerNavigator` or `ArtistNavigator` based on signed-in role).
- **Auth & Security**: SMS / Email OTP via `/api/veloria/auth`; 30-day session `Bearer` token persisted in hardware-backed storage via `expo-secure-store` (`src/services/storage.ts`) and injected by `src/services/apiClient.ts`.
- **State Management**: Decoupled persisted Zustand stores (`authStore`, `customerStore`, `artistStore`, `shopStore`, `uiStore`) using `AsyncStorage` (`@react-native-async-storage/async-storage`).
- **Realtime**: `socketClient.ts` + `useRealtimeCustomer` / `useRealtimeArtist` subscribing to `u:{userId}`, `biz:{artistId}`, and `q:{artistId}` rooms.
- **Theme System**: `ThemeProvider` + `AppearanceSection` supporting Light / Dark / System mode and all 8 VELORIA color palettes (`veloria`, `rose`, `gold`, `emerald`, `plum`, `terracotta`, `teal`, `noir`).
- **Localization & Multi-Country**: `IN`, `AE`, and `GB` country formatting (INR/AED/GBP, timezone clocks, 12h/24h time, postcode regex) synced with `/config/countries`, plus `en` / `hi` / `mr` UI translations.

## Environment Setup

Copy `.env.example` to `.env` and point `EXPO_PUBLIC_API_URL` and `EXPO_PUBLIC_SOCKET_URL` to your running `project-web` server (for Android emulator on localhost use `http://10.0.2.2:3000`; for physical devices use your LAN IP):

```env
EXPO_PUBLIC_API_URL=http://localhost:3000
EXPO_PUBLIC_SOCKET_URL=http://localhost:3007
```

## Scripts

```bash
npm start          # Start Expo Metro bundler
npm run android    # Launch Android target
npm run ios        # Launch iOS Simulator
npm run typecheck  # TypeScript strict check (tsc --noEmit)
npm test           # Run Bun unit tests (bun test)
```

## Directory Layout

- `src/config/`: Environment, Brand, Constants, Country Registry, 8-Palette Theme Tokens, Realtime Events
- `src/types/`: Full Domain Types (`veloria.ts`) & React Navigation Param Lists (`navigation.ts`)
- `src/services/`: `apiClient.ts`, `socketClient.ts`, `storage.ts`, `format.ts`, `reminders.ts`, `i18n.ts`
- `src/store/`: Decoupled Zustand Stores (`authStore`, `customerStore`, `artistStore`, `shopStore`, `uiStore`)
- `src/hooks/`: `useRealtimeCustomer`, `useRealtimeArtist`, `useReminders`, `useImageUpload`
- `src/components/`: `theme/`, `ui/`, `map/LocationPickerSheet`, `shared/{AddressSheet,PaymentModal,InviteView,DeleteAccountView}`
- `src/screens/`: `auth/`, `customer/` (Home, Discover, Shop, Bookings, Profile + all detail workflows), `artist/` (Dashboard, Bookings, Queue, Calendar, Inbox, More + all business workflows)
- `src/navigation/`: `RootNavigator`, `CustomerNavigator`, `ArtistNavigator`
- `tests/`: Unit & store integration tests (`bun test`)
