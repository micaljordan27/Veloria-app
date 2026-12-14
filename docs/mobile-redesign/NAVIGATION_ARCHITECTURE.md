# Navigation Architecture (`project-mobile`)

## 1. Root Shell (`src/navigation/RootNavigator.tsx`)
- Root wraps `ThemeProvider`, `SafeAreaProvider`, `AppErrorBoundary`, global `OfflineBanner`, `RootNavigator`, and `ToastOverlay`.
- Deep linking listens for `veloria://...?ref=...` on cold launch and foreground events to capture referral attribution.
- Role routing splits cleanly into `CustomerNavigator`, `ArtistNavigator`, or `AdminFallbackScreen`.

## 2. Tab Navigators (`CustomerNavigator.tsx` & `ArtistNavigator.tsx`)
- Both use `@react-navigation/bottom-tabs` with `headerShown: false`.
- **Safe-Area Calculation**: Tab height is dynamically computed via `useResponsiveLayout()`:
  `tabBarBottomPadding = Math.max(insets.bottom, 8)` and `tabBarHeight = 54 + tabBarBottomPadding + 4`, preventing fixed heights from overlapping iOS home indicators or Android gesture/3-button bars.
- **Compact 320px Adaptation**: 6-tab `ArtistTabs` compacts icon size (`18px`), pill padding (`6px`), label size (`9px`), and shortens `'Dashboard'` -> `'Home'` below `360px` width so no label truncates or wraps awkwardly.
- **Scroll-to-Top**: All 5 customer tabs and all 6 artist tabs attach `useScrollToTop(ref)` to their primary `ScrollView` / `FlatList`.
- **Active Affordance**: Active tab icon renders inside a subtle `tokens.tintA` pill badge above a single-line crisp label.

## 3. Native Stack & Back Navigation
- Stack screens render `ScreenHeader` (`paddingTop: Math.max(insets.top, 8) + 8`), eliminating top notch/Dynamic Island overlaps across all stack routes while preserving clean single-tap back navigation.
- Multi-step flows (`AuthScreen` OTP step, `OnboardingScreen` steps 1-2, `BookingWizardScreen` steps 1-2) hook `useHardwareBack` so Android's hardware back gesture/button navigates backward cleanly between steps instead of exiting mid-flow.
- Loading detail screens (`BookingWizard`, `ArtistDetail`, `ShopProduct`, `ShopOrderDetail`, `PackageDetail`, `GroupDetail`, `ConsultationDetail`, `ArtistGroupDetail`) always render `<ScreenHeader onBack={...} />` + `SkeletonCard` placeholders—never returning `null`.
