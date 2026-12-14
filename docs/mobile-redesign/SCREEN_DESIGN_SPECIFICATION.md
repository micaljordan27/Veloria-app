# Screen Design Specification (`project-mobile`)

Every module adheres to the unified surface hierarchy (`card`, `bg2` subtle surface, `GroupedList` inset sections, sparse signature `GradCard` highlights), `TYPE` typographic hierarchy, and safe-area geometry.

## A. Entry & Auth Experience
- **`SplashScreen`**: Full-bleed dark-plum canvas with gentle `Animated` scale + fade logo entrance, brand tracking (`letterSpacing: 6`), subtle shimmer indicator, and edge-to-edge bottom descriptor.
- **`AuthScreen`**: Compact hero header with interactive 3-slide carousel dots, horizontal edge-bleed country chips, Role (`Customer` / `Artist`) & Channel (`Mobile OTP` / `Email OTP`) `SegmentedControl`s, focus-highlighted inputs, inline dev-OTP banner, and 2-column quick demo card. Hardware back returns from OTP step to input step.
- **`OnboardingScreen`**: Minimal hero prompt + `StepProgressBar` (Steps 1–3) + `FadeInView` transitions between Identity, Category Interests, and Ready confirmation.

## B. Customer Experience
- **`HomeScreen`**: Personalized greeting + location pill + unread alert badge; pill search trigger; Concierge AI editorial spotlight banner; 4 squircle shortcut tiles (`Packages`, `Group Visit`, `Custom Look`, `Live Queue`); left-accent timeline upcoming visit card; live queue token card; edge-to-edge horizontal Categories & Featured Studios cards (overlay rating/distance/price pills); nearby studios list with structured price + queue indicators.
- **`DiscoverScreen`**: Streamlined safe-area filter bar maximizing list viewport; horizontal category, sort, visit-mode, and radius chips; structured studio cards with mode/queue tags; `SkeletonList` loading state; `EmptyState` smart radius-expansion action.
- **`ArtistDetailScreen` & `BookingWizardScreen`**: Full-bleed cover hero + verified metadata card; responsive quick action strip; grouped Working Hours & Reviews; StickyFooter CTA; 3-step `StepProgressBar` wizard with interactive service cards, Salon/Home cards, horizontal dates, slot chips, inspiration photo strip, tabular receipt summary, and promo code control.
- **`ShopHomeScreen` & Shop Stack**: Search bar + cart badge + orders shortcut; edge-bleed curated banners & carousels; `% OFF` discount badge tiles in responsive 2/3/4-column grids; variant chips + stepper + sticky 2-action footer; cart line steppers + itemized tax/shipping totals; `SegmentedControl` Online vs COD checkout; segmented order filters & itemized return/cancel actions (`ConfirmDialog`).
- **`AppointmentsScreen` & Customer Features**: Shortcut pill bar (`Groups`, `Consultations`, `Walk-In Queue`) + status chips; clear booking lifecycle actions; `WalletScreen` hero balance + preset chips + `GroupedList` ledger; `ConciergeScreen` & `ConsultationDetailScreen` with typing indicator bubble & keyboard-aware bottom composer.
- **`ProfileScreen` & Customer Account**: Profile header card with camera avatar badge + Wallet shortcut pill; Language `SegmentedControl`; 3 `GroupedList` sections (`Wallet & Loyalty`, `Bookings & Concierge`, `Preferences & Account`) with tinted leading icon badges; logout `ConfirmDialog`.

## C. Artist Pro Experience
- **`DashboardScreen`**: Studio status pill + alert bell; Executive Revenue summary card (`GradCard`) with tabular earnings & 2x2 / 4-col KPI grid; 4 squircle quick-action dock (`Walk-In`, `Queue`, `Services`, `Earnings`); Priority Requests with inline Approve/Decline; Today's Agenda timeline with vertical time column.
- **`ArtistBookingsScreen`, `BookingDetailScreen`, `ManualBookingScreen`**: Status chip strip + lifecycle action buttons; structured service/payment breakdown & onsite payment / time proposal `BottomSheet`s; keyboard-safe walk-in creator.
- **`QueueConsoleScreen` & `CalendarScreen`**: High-contrast live counter hero with `Call Next` CTA, In-Chair / Waiting Line hierarchy, `+ Token` modal; month navigation + grouped day agendas + Block Time modal.
- **`InboxScreen`, `WaThreadScreen`, Catalog & CRM**: Real-time message preview + unread chip; keyboard-safe WhatsApp thread with Convert-to-Booking modal; responsive Portfolio gallery grid; Client Note editor sheet.
- **`MoreScreen` & Growth/Settings Stack**: Studio workspace card + Language `SegmentedControl` + 4 `GroupedList` categories (`Studio Operations`, `Growth & Commerce`, `Finance & Schedule`, `Preferences & Account`) + `ConfirmDialog` for logout/delete; all 16 sub-screens (Packages, Groups, Loyalty, Memberships, Earnings, Service Area, Working Hours, Business Profile, Storefront/Products/Orders, Notifications, Reminder Settings, Invite, Delete Account) aligned to `GroupedList`, `SegmentedControl`, `SkeletonCard`, and keyboard-safe layouts.

## D. System & Exceptional States
- `SkeletonCard` / `SkeletonList` on every async detail & list view.
- `OfflineBanner` reacting to socket `'offline'` / `'reconnecting'` states (`useRealtimeStatus()`).
- `AppErrorBoundary` + `ErrorState` for unexpected render or fetch failures with retry.
- `ConfirmDialog` protecting destructive/irreversible actions (`Logout`, `Cancel Order`, `Leave Queue`, `Delete Package/Service/Staff`).
- `ToastOverlay` with semantic leading icons (`CheckCircle2`, `AlertTriangle`, `Info`).
