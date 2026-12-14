# User Journey Map (`project-mobile`)

## 1. Entry & Onboarding Journey
`SplashScreen` (auth bootstrap + animated brand mark) ->
- Unauthenticated: `AuthScreen` (Country + Role segmented selector + SMS/Email OTP -> 6-digit verification) ->
- First-time user: `OnboardingScreen` (3-step progress bar: Display Name -> Service Interests -> Ready confirmation, hardware-back aware) ->
- Authenticated & Onboarded:
  - `mode === 'customer'` -> `CustomerNavigator` (`HomeTab`)
  - `mode === 'artist'` -> `ArtistNavigator` (`DashboardTab`)
  - `mode === 'admin'` -> `AdminFallbackScreen` (web portal redirect info + Sign Out)

## 2. Customer End-to-End Journeys
1. **Discovery -> Studio -> Appointment**:
   `HomeTab` / `DiscoverTab` (location picker / filters / search) -> `ArtistDetailScreen` -> `BookingWizardScreen` (Step 1 Services & Salon/Home -> Step 2 Date, Slots & Inspiration Upload -> Step 3 Summary, Quote & Promo) -> `PaymentModal` (optional deposit) -> `AppointmentsTab`.
2. **Walk-In Live Queue**:
   `ArtistDetailScreen` -> `QueueJoinScreen` -> live ticket issued -> `QueueStatusScreen` (real-time socket position updates / Leave Queue confirmation).
3. **Advisory & Custom Look**:
   `HomeTab` / `ProfileTab` -> `ConsultationsList` -> `ConsultationNew` -> `ConsultationDetail` (chat + fee settlement) OR `CustomDesignScreen` (upload up to 3 inspiration photos) OR `ConciergeScreen` (AI stylist finder).
4. **Packages & Group Visits**:
   `PackagesList` / `ArtistDetailScreen` -> `PackageDetail` -> schedule bottom sheet -> `AppointmentsTab`.
   `GroupsList` -> `GroupNew` -> `GroupDetail` (participant breakdown + cancel option).
5. **Beauty Shop & Checkout**:
   `ShopTab` (`ShopHomeScreen`) -> `ShopCategory` / `ShopSearch` -> `ShopProduct` (variant + quantity) -> `ShopCart` -> `ShopCheckout` (delivery address + Online/COD + coupon) -> `PaymentModal` -> `ShopOrderDetail` -> `ShopOrders`.
6. **Wallet, Loyalty & Account Lifecycle**:
   `ProfileTab` -> `WalletScreen` (presets + top-up + ledger) / `LoyaltyWalletScreen` / `MembershipsScreen` / `AddressesScreen` / `FavoritesScreen` / `NotificationsScreen` / `ReminderSettingsScreen` / `Invite` / `AppearanceSection` / `DeleteAccount` -> `Logout`.

## 3. Artist Pro End-to-End Journeys
1. **Daily Operations**:
   `DashboardTab` (KPIs + pending requests + agenda) -> `BookingsTab` / `BookingDetailScreen` (approve / propose new slot / decline / record onsite payment / arrive / start / complete) OR `ManualBookingScreen`.
2. **Walk-In Queue Counter**:
   `QueueTab` (`QueueConsoleScreen`) -> Open/Pause -> Issue `+ Token` -> Call Next -> Start -> Finish / Skip / Cancel.
3. **Calendar & WhatsApp Inbox**:
   `CalendarTab` (month switcher + Block Time) | `InboxTab` -> `WaThreadScreen` (reply + convert enquiry to booking).
4. **Studio Management, Commerce & Account (`MoreTab`)**:
   - Operations: `StaffManager`, `ServicesManager`, `Portfolio`, `CustomersCRM`, `ConsultationsInbox` -> `ConsultationDetail`.
   - Growth & Storefront: `PackagesManager`, `GroupsList` -> `GroupDetail`, `LoyaltyManager`, `MembershipsManager`, `SellerShop` -> `SellerProducts` & `SellerOrders`.
   - Finance & Preferences: `Earnings`, `ServiceArea`, `WorkingHours`, `BusinessProfile`, `Notifications`, `ReminderSettings`, `Invite`, `Appearance`, `DeleteAccount`.
