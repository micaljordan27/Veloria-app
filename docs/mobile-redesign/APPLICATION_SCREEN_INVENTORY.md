# Application Screen Inventory (`project-mobile`)

Complete inventory of all screens, modals, shared views, and system states in `D:\private\valoria\project-mobile`.

## 1. Entry & Authentication Flow
| Screen / Component | File | Trigger / Route | Role | Status |
| --- | --- | --- | --- | --- |
| `SplashScreen` | `src/screens/auth/SplashScreen.tsx` | `authStore.status === 'loading'` | Boot | In Redesign |
| `AuthScreen` | `src/screens/auth/AuthScreen.tsx` | `authStore.status === 'anon'` | Guest | In Redesign |
| `OnboardingScreen` | `src/screens/auth/OnboardingScreen.tsx` | `!onboardedFor.includes(user.id)` | New User | In Redesign |
| `AdminFallbackScreen` | `src/navigation/RootNavigator.tsx` | `mode === 'admin'` | Admin | In Redesign |

## 2. Customer Bottom Tabs (`CustomerTabs`)
| Tab / Route | Screen | File | Primary Function |
| --- | --- | --- | --- |
| `HomeTab` | `HomeScreen` | `src/screens/customer/HomeScreen.tsx` | Location bar, shortcuts, upcoming visit, curated studios |
| `DiscoverTab` | `DiscoverScreen` | `src/screens/customer/DiscoverScreen.tsx` | Geo-filtered artist search, category/sort/radius filters |
| `ShopTab` | `ShopHomeScreen` | `src/screens/customer/ShopScreens.tsx` | Storefront discovery, categories, featured & trending items |
| `AppointmentsTab` | `AppointmentsScreen` | `src/screens/customer/AppointmentsScreen.tsx` | Booking status tabs, pay deposit/balance, review, cancel |
| `ProfileTab` | `ProfileScreen` | `src/screens/customer/CustomerAccountScreens.tsx` | Profile hero, wallet pill, language, grouped settings, logout |

## 3. Customer Stack Routes (`CustomerStackParamList`)
| Route Name | Screen | File |
| --- | --- | --- |
| `ArtistDetail` | `ArtistDetailScreen` | `src/screens/customer/ArtistDetailScreen.tsx` |
| `BookingWizard` | `BookingWizardScreen` | `src/screens/customer/BookingWizardScreen.tsx` |
| `PackagesList` | `PackagesListScreen` | `src/screens/customer/CustomerFeatureScreens.tsx` |
| `PackageDetail` | `PackageDetailScreen` | `src/screens/customer/CustomerFeatureScreens.tsx` |
| `GroupsList` | `GroupsListScreen` | `src/screens/customer/CustomerFeatureScreens.tsx` |
| `GroupNew` | `GroupNewScreen` | `src/screens/customer/CustomerFeatureScreens.tsx` |
| `GroupDetail` | `GroupDetailScreen` | `src/screens/customer/CustomerFeatureScreens.tsx` |
| `QueueJoin` | `QueueJoinScreen` | `src/screens/customer/CustomerFeatureScreens.tsx` |
| `QueueStatus` | `QueueStatusScreen` | `src/screens/customer/CustomerFeatureScreens.tsx` |
| `ConsultationsList` | `ConsultationsListScreen` | `src/screens/customer/CustomerFeatureScreens.tsx` |
| `ConsultationNew` | `ConsultationNewScreen` | `src/screens/customer/CustomerFeatureScreens.tsx` |
| `ConsultationDetail` | `ConsultationDetailScreen` | `src/screens/customer/CustomerFeatureScreens.tsx` |
| `CustomDesign` | `CustomDesignScreen` | `src/screens/customer/CustomerFeatureScreens.tsx` |
| `Memberships` | `MembershipsScreen` | `src/screens/customer/CustomerFeatureScreens.tsx` |
| `LoyaltyWallet` | `LoyaltyWalletScreen` | `src/screens/customer/CustomerFeatureScreens.tsx` |
| `Wallet` | `WalletScreen` | `src/screens/customer/CustomerFeatureScreens.tsx` |
| `Concierge` | `ConciergeScreen` | `src/screens/customer/CustomerFeatureScreens.tsx` |
| `Addresses` | `AddressesScreen` | `src/screens/customer/CustomerAccountScreens.tsx` |
| `Favorites` | `FavoritesScreen` | `src/screens/customer/CustomerAccountScreens.tsx` |
| `Notifications` | `NotificationsScreen` | `src/screens/customer/CustomerAccountScreens.tsx` |
| `ReminderSettings` | `ReminderSettingsScreen` | `src/screens/customer/CustomerAccountScreens.tsx` |
| `Invite` | `CustomerInviteScreen` | `src/screens/customer/CustomerAccountScreens.tsx` |
| `DeleteAccount` | `CustomerDeleteAccountScreen` | `src/screens/customer/CustomerAccountScreens.tsx` |
| `ShopCategory` | `ShopCategoryScreen` | `src/screens/customer/ShopScreens.tsx` |
| `ShopProduct` | `ShopProductScreen` | `src/screens/customer/ShopScreens.tsx` |
| `ShopSearch` | `ShopSearchScreen` | `src/screens/customer/ShopScreens.tsx` |
| `ShopCart` | `ShopCartScreen` | `src/screens/customer/ShopScreens.tsx` |
| `ShopCheckout` | `ShopCheckoutScreen` | `src/screens/customer/ShopScreens.tsx` |
| `ShopOrders` | `ShopOrdersScreen` | `src/screens/customer/ShopScreens.tsx` |
| `ShopOrderDetail` | `ShopOrderDetailScreen` | `src/screens/customer/ShopScreens.tsx` |

## 4. Artist Bottom Tabs (`ArtistTabs`)
| Tab / Route | Screen | File | Primary Function |
| --- | --- | --- | --- |
| `DashboardTab` | `DashboardScreen` | `src/screens/artist/ArtistMainScreens.tsx` | Executive KPIs, pending requests, today's agenda |
| `BookingsTab` | `ArtistBookingsScreen` | `src/screens/artist/ArtistMainScreens.tsx` | Request triage, service start/completion lifecycle |
| `QueueTab` | `QueueConsoleScreen` | `src/screens/artist/ArtistMainScreens.tsx` | Open/pause queue, call next, counter & waiting list |
| `CalendarTab` | `CalendarScreen` | `src/screens/artist/ArtistMainScreens.tsx` | Monthly schedule & availability blocking |
| `InboxTab` | `InboxScreen` | `src/screens/artist/ArtistInboxAndCatalogScreens.tsx` | WhatsApp enquiry inbox + webhook test sheet |
| `MoreTab` | `MoreScreen` | `src/screens/artist/ArtistGrowthAndSettingsScreens.tsx` | Grouped studio hub, language & appearance settings |

## 5. Artist Stack Routes (`ArtistStackParamList`)
| Route Name | Screen | File |
| --- | --- | --- |
| `BookingDetail` | `BookingDetailScreen` | `src/screens/artist/ArtistMainScreens.tsx` |
| `ManualBooking` | `ManualBookingScreen` | `src/screens/artist/ArtistMainScreens.tsx` |
| `WaThread` | `WaThreadScreen` | `src/screens/artist/ArtistInboxAndCatalogScreens.tsx` |
| `StaffManager` | `StaffManagerScreen` | `src/screens/artist/ArtistInboxAndCatalogScreens.tsx` |
| `ServicesManager` | `ServicesManagerScreen` | `src/screens/artist/ArtistInboxAndCatalogScreens.tsx` |
| `Portfolio` | `PortfolioScreen` | `src/screens/artist/ArtistInboxAndCatalogScreens.tsx` |
| `CustomersCRM` | `CustomersCRMScreen` | `src/screens/artist/ArtistInboxAndCatalogScreens.tsx` |
| `ConsultationsInbox` | `ConsultationsInboxScreen` | `src/screens/artist/ArtistInboxAndCatalogScreens.tsx` |
| `ConsultationDetail` | `ArtistConsultationDetailScreen` | `src/screens/artist/ArtistInboxAndCatalogScreens.tsx` |
| `PackagesManager` | `PackagesManagerScreen` | `src/screens/artist/ArtistGrowthAndSettingsScreens.tsx` |
| `GroupsList` | `ArtistGroupsListScreen` | `src/screens/artist/ArtistGrowthAndSettingsScreens.tsx` |
| `GroupDetail` | `ArtistGroupDetailScreen` | `src/screens/artist/ArtistGrowthAndSettingsScreens.tsx` |
| `LoyaltyManager` | `LoyaltyManagerScreen` | `src/screens/artist/ArtistGrowthAndSettingsScreens.tsx` |
| `MembershipsManager` | `MembershipsManagerScreen` | `src/screens/artist/ArtistGrowthAndSettingsScreens.tsx` |
| `Earnings` | `EarningsScreen` | `src/screens/artist/ArtistGrowthAndSettingsScreens.tsx` |
| `ServiceArea` | `ServiceAreaScreen` | `src/screens/artist/ArtistGrowthAndSettingsScreens.tsx` |
| `WorkingHours` | `WorkingHoursScreen` | `src/screens/artist/ArtistGrowthAndSettingsScreens.tsx` |
| `BusinessProfile` | `BusinessProfileScreen` | `src/screens/artist/ArtistGrowthAndSettingsScreens.tsx` |
| `SellerShop` | `SellerShopScreen` | `src/screens/artist/ArtistGrowthAndSettingsScreens.tsx` |
| `SellerProducts` | `SellerProductsScreen` | `src/screens/artist/ArtistGrowthAndSettingsScreens.tsx` |
| `SellerOrders` | `SellerOrdersScreen` | `src/screens/artist/ArtistGrowthAndSettingsScreens.tsx` |
| `Notifications` | `ArtistNotificationsScreen` | `src/screens/artist/ArtistGrowthAndSettingsScreens.tsx` |
| `ReminderSettings` | `ArtistReminderSettingsScreen` | `src/screens/artist/ArtistGrowthAndSettingsScreens.tsx` |
| `Invite` | `ArtistInviteScreen` | `src/screens/artist/ArtistGrowthAndSettingsScreens.tsx` |
| `DeleteAccount` | `ArtistDeleteAccountScreen` | `src/screens/artist/ArtistGrowthAndSettingsScreens.tsx` |

## 6. Shared Modals, Sheets & System States
- `LocationPickerSheet` (`src/components/map/LocationPickerSheet.tsx`)
- `AddressSheet` (`src/components/shared/AddressSheet.tsx`)
- `PaymentModal` (`src/components/shared/PaymentModal.tsx`)
- `InviteView` (`src/components/shared/InviteView.tsx`)
- `DeleteAccountView` (`src/components/shared/DeleteAccountView.tsx`)
- `AppearanceSection` (`src/components/theme/AppearanceSection.tsx`)
- System States (`src/components/ui/index.tsx`, `layout.tsx`, `motion.tsx`): `AppErrorBoundary`, `ErrorState`, `OfflineBanner`, `ConfirmDialog`, `SkeletonCard` / `SkeletonList`, `EmptyState`, `ToastOverlay`.
