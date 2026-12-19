export type CustomerTabParamList = {
  HomeTab: undefined;
  DiscoverTab: undefined;
  ShopTab: undefined;
  AppointmentsTab: undefined;
  ProfileTab: undefined;
};

export type CustomerStackParamList = {
  CustomerTabs: { screen?: keyof CustomerTabParamList } | undefined;
  ArtistDetail: { id: string };
  BookingWizard: { artistId: string; serviceId?: string };
  PackagesList: { artistId?: string } | undefined;
  PackageDetail: { id: string };
  GroupsList: undefined;
  GroupNew: { artistId?: string } | undefined;
  GroupDetail: { id: string };
  QueueJoin: { artistId: string };
  QueueStatus: { artistId?: string } | undefined;
  ConsultationsList: undefined;
  ConsultationNew: { artistId?: string } | undefined;
  ConsultationDetail: { id: string };
  CustomDesign: { artistId?: string } | undefined;
  Memberships: undefined;
  LoyaltyWallet: { artistId?: string } | undefined;
  Addresses: undefined;
  Wallet: undefined;
  Concierge: undefined;
  Favorites: undefined;
  Notifications: { tab?: 'alerts' | 'reminders' } | undefined;
  ReminderSettings: undefined;
  Invite: undefined;
  DeleteAccount: undefined;
  ShopCategory: { categoryKey?: string; title?: string } | undefined;
  ShopProduct: { id: string };
  ShopSearch: undefined;
  ShopCart: undefined;
  ShopCheckout: undefined;
  ShopOrders: undefined;
  ShopOrderDetail: { id: string };
  ShopOrderStatus: {
    id?: string;
    ref?: string;
    amount?: number;
    status: 'success' | 'pending' | 'failed';
    reason?: string;
    receiptNo?: string;
    paymentMethod?: string;
  };
};

export type ArtistTabParamList = {
  DashboardTab: undefined;
  BookingsTab: { tab?: string } | undefined;
  QueueTab: undefined;
  CalendarTab: undefined;
  InboxTab: undefined;
  MoreTab: undefined;
};

export type ArtistStackParamList = {
  ArtistTabs: { screen?: keyof ArtistTabParamList } | undefined;
  BookingDetail: { id: string };
  ManualBooking: { consultationId?: string } | undefined;
  WaThread: { id: string };
  StaffManager: undefined;
  ServicesManager: undefined;
  Portfolio: undefined;
  CustomersCRM: undefined;
  ConsultationsInbox: undefined;
  ConsultationDetail: { id: string };
  PackagesManager: undefined;
  GroupsList: undefined;
  GroupDetail: { id: string };
  LoyaltyManager: undefined;
  MembershipsManager: undefined;
  Earnings: undefined;
  ServiceArea: undefined;
  WorkingHours: undefined;
  BusinessProfile: undefined;
  SellerShop: undefined;
  SellerProducts: undefined;
  SellerOrders: undefined;
  Notifications: { tab?: 'alerts' | 'reminders' } | undefined;
  ReminderSettings: undefined;
  Invite: undefined;
  DeleteAccount: undefined;
};
