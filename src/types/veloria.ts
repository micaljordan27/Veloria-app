// Shared client types for VELORIA Mobile (synced with project-web/src/lib/veloria/types.ts & shop stores)

export interface UserSession {
  id: string;
  name: string;
  phone: string;
  avatarUrl?: string | null;
}

export interface CustomerSession extends UserSession {
  userId: string;
  customerId: string;
  area: string;
}

export interface ArtistSession {
  userId: string;
  artistId: string;
  businessName: string;
  name: string;
  avatarUrl?: string | null;
  status: string;
}

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  role: string;
  avatarUrl: string | null;
  readableModules?: string[];
}

export interface AuthVerifyPayload {
  ok: true;
  user: AuthUser;
  customer: CustomerSession | null;
  artist: ArtistSession | null;
  sessionToken?: string;
  isNew?: boolean;
}

export interface Category {
  key: string;
  label: string;
  icon: string;
  blurb: string;
  group: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl?: string | null;
  bg: string;
}

export interface ArtistCard {
  id: string;
  businessName: string;
  name: string;
  bio: string;
  avatarUrl?: string | null;
  coverUrl?: string | null;
  area: string;
  city: string;
  rating: number;
  reviewCount: number;
  startingPrice: number;
  popularService: string;
  experienceYears: number;
  isStudio: boolean;
  homeService: boolean;
  salonService: boolean;
  homeServiceCharge: number;
  featured: boolean;
  status: string;
  nextSlot?: string | null;
  categoryKeys: string[];
  businessType?: string;
  bookingMode?: string;
  staffCount?: number;
  queueLive?: { waiting: number; nowServing: string | null; estWaitMin: number } | null;
  locationLabel?: string | null;
  serviceRadiusKm?: number;
  discoverable?: boolean;
  distanceKm?: number;
  distanceLabel?: string;
  studioEligible?: boolean;
  homeEligible?: boolean;
}

export interface ServiceVariationOption {
  label: string;
  delta: number;
}
export interface ServiceVariation {
  group: string;
  options: ServiceVariationOption[];
}
export interface ServiceAddOn {
  label: string;
  price: number;
}

export interface Service {
  id: string;
  artistId: string;
  categoryKey: string;
  name: string;
  description: string;
  imageUrl?: string | null;
  basePrice: number;
  durationMin: number;
  pricingType: 'FLAT' | 'HOURLY';
  active: boolean;
  homeAvailable: boolean;
  payPolicy: 'INHERIT' | 'NONE' | 'DEPOSIT' | 'FULL';
  payDepositType?: 'PERCENT' | 'FIXED' | null;
  payDepositValue?: number | null;
  variations: ServiceVariation[];
  addOns: ServiceAddOn[];
}

export interface PortfolioItem {
  id: string;
  imageUrl: string;
  title: string;
  category: string;
  description: string;
  priceHint?: number | null;
}

export interface Review {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  reported: boolean;
  createdAt: string;
}

export interface StaffServiceLink {
  serviceId: string;
  priceOverride?: number | null;
  durationMinOverride?: number | null;
}

export interface StaffMember {
  id: string;
  artistId: string;
  name: string;
  role: string;
  gender: string;
  bio: string;
  specialties: string[];
  experienceYears: number;
  avatarUrl?: string | null;
  phone?: string | null;
  rating: number;
  reviewCount: number;
  active: boolean;
  acceptsQueue: boolean;
  sortOrder: number;
  services?: StaffServiceLink[];
  hours?: { dayOfWeek: number; open: string; close: string; closed: boolean; breakStart: string | null; breakEnd: string | null }[];
  busyWithToken?: number | null;
}

export interface QueueEntryView {
  id: string;
  tokenNumber: number;
  customerId?: string | null;
  customerName: string;
  customerPhone?: string;
  serviceId?: string | null;
  serviceName: string;
  notes?: string | null;
  staffId?: string | null;
  staffName?: string | null;
  status: string;
  estDurationMin: number;
  source: string;
  joinedAt: string;
  calledAt?: string | null;
  startedAt?: string | null;
  finishedAt?: string | null;
  position?: number;
  etaMin?: number | null;
}

export interface QueueStaffStatus {
  id: string;
  name: string;
  role: string;
  avatarUrl?: string | null;
  acceptsQueue: boolean;
  active: boolean;
  busyToken: number | null;
  servedCount: number;
}

export interface QueueSnapshot {
  artistId: string;
  artistName: string;
  date: string;
  status: 'OPEN' | 'PAUSED' | 'CLOSED' | 'NONE';
  nowServing: (QueueEntryView & { tokenNumber: number })[];
  waiting: QueueEntryView[];
  recentlyDone: QueueEntryView[];
  waitingCount: number;
  servedCount: number;
  lastToken: number;
  staff: QueueStaffStatus[];
  avgServiceMin: number;
  estNextWaitMin: number;
  myEntry?: QueueEntryView | null;
  updatedAt: string;
}

export interface ArtistLocationPublic {
  city: string;
  area: string;
  locationLabel?: string | null;
  serviceRadiusKm: number;
  minTravelKm: number;
  maxTravelKm: number;
  travelFeePerKm: number;
  serviceAreas: string[];
  displayLat?: number | null;
  displayLng?: number | null;
  hasBase: boolean;
}

export interface ArtistDetail extends ArtistCard {
  country?: string;
  address?: string | null;
  phone?: string | null;
  depositType: string;
  depositValue: number;
  cancellationPolicy: string;
  whatsappNumber?: string | null;
  services: Service[];
  portfolio: PortfolioItem[];
  reviews: Review[];
  workingHours: { dayOfWeek: number; open: string; close: string; closed: boolean }[];
  location?: ArtistLocationPublic;
  avgServiceMin?: number;
  staff: StaffMember[];
  queueSnapshot?: QueueSnapshot | null;
}

export interface DiscoverLocation {
  lat: number;
  lng: number;
  label: string;
  countryCode?: string | null;
}

export type AddressLabel = 'HOME' | 'WORK' | 'OTHER' | 'CUSTOM';
export type AddressType = 'HOME' | 'WORK' | 'OTHER';

export interface CustomerAddress {
  id: string;
  label: AddressLabel;
  customLabel: string | null;
  type: AddressType;
  recipientName: string;
  phone: string | null;
  line1: string;
  line2: string | null;
  landmark: string | null;
  area: string;
  city: string;
  state: string | null;
  country: string;
  postcode: string | null;
  lat: number | null;
  lng: number | null;
  isDefault: boolean;
}

export interface AddressInput {
  label: AddressLabel;
  customLabel?: string | null;
  type?: AddressType;
  recipientName?: string;
  phone?: string | null;
  line1: string;
  line2?: string | null;
  landmark?: string | null;
  area: string;
  city?: string;
  state?: string | null;
  country?: string;
  postcode?: string | null;
  lat?: number | null;
  lng?: number | null;
  isDefault?: boolean;
}

export interface DiscoverArtist extends ArtistCard {
  locationLabel?: string | null;
  distanceKm: number;
  distanceLabel: string;
  studioEligible: boolean;
  homeEligible: boolean;
  travelFee: number | null;
  serviceRadiusKm: number;
  displayLat: number;
  displayLng: number;
}

export interface DiscoverResponse {
  query: { lat: number; lng: number; radiusKm: number; sort: string; page: number; limit: number; appliedMode: string };
  settings: { defaultRadiusKm: number; maxRadiusKm: number };
  results: DiscoverArtist[];
  total: number;
  page: number;
  pages: number;
  suggestedRadiusKm?: number;
}

export interface ArtistLocationProfile {
  baseLat: number | null;
  baseLng: number | null;
  locationLabel: string | null;
  serviceRadiusKm: number;
  minTravelKm: number;
  maxTravelKm: number;
  travelFeePerKm: number;
  discoverable: boolean;
  serviceAreas: string[];
  homeService: boolean;
  salonService: boolean;
  isStudio: boolean;
  homeServiceCharge: number;
  area: string;
  city: string;
}

export interface BookingServiceLine {
  id?: string;
  serviceId?: string | null;
  name: string;
  price: number;
  durationMin: number;
  options?: { group: string; label: string; delta: number }[] | null;
}

export interface PayQuote {
  currency: string;
  currencySymbol: string;
  lines: { name: string; price: number; durationMin: number }[];
  subtotal: number;
  homeCharge: number;
  taxLabel: string | null;
  taxAmount: number;
  total: number;
  policy: 'NONE' | 'DEPOSIT' | 'FULL';
  policyLabel: string;
  policyTiming: string;
  paySource: 'ARTIST_DEFAULT' | 'SERVICE_OVERRIDE';
  depositType?: 'PERCENT' | 'FIXED' | null;
  depositValue?: number | null;
  depositDue: number;
  remainingDue: number;
  refundPolicy: string;
}

export interface PaymentRecord {
  id: string;
  amount: number;
  method: string;
  status: string;
  provider: string;
  kind?: string;
  note?: string | null;
  reference?: string | null;
  recordedByName?: string | null;
  refundedAmount?: number;
  orderRef?: string | null;
  paymentRef?: string | null;
  receiptNo?: string | null;
  createdAt: string;
}

export interface WalletSummary {
  id: string;
  balance: number;
  currency: string;
  countryCode: string;
  totalToppedUp: number;
  totalSpent: number;
  totalRefunded: number;
  status: string;
}

export interface WalletTxView {
  id: string;
  code: string | null;
  direction: 'CREDIT' | 'DEBIT';
  type: string;
  amount: number;
  balanceBefore: number;
  balanceAfter: number;
  status: string;
  description: string | null;
  reference: string | null;
  bookingId: string | null;
  shopOrderId: string | null;
  paymentId: string | null;
  refundId: string | null;
  gatewayName: string | null;
  adjustedByName: string | null;
  reason: string | null;
  createdAt: string;
  bookingRef?: string | null;
  orderRef?: string | null;
}

export interface WalletFeed {
  wallet: WalletSummary;
  transactions: WalletTxView[];
  total: number;
  page: number;
  pages: number;
}

export interface Booking {
  id: string;
  ref: string;
  customerId: string;
  artistId: string;
  status: string;
  source: string;
  mode: 'SALON' | 'HOME';
  homeCharge: number;
  addressNote?: string | null;
  addressLat?: number | null;
  addressLng?: number | null;
  date: string;
  time: string;
  durationMin: number;
  staffId?: string | null;
  staffName?: string | null;
  notes?: string | null;
  internalNotes?: string | null;
  refImages?: string[];
  customerName: string;
  customerPhone: string;
  subtotal: number;
  currency: string;
  countryCode?: string;
  invoiceNo?: string | null;
  taxLabel: string | null;
  taxAmount: number;
  taxRate?: number;
  commissionRate?: number;
  discount?: number;
  memberDiscount?: number;
  memberPlanName?: string | null;
  couponCode?: string | null;
  quotedTotal?: number | null;
  depositAmount: number;
  paidTotal: number;
  commission: number;
  paymentStatus: string;
  payPolicy: 'NONE' | 'DEPOSIT' | 'FULL';
  payDepositType?: 'PERCENT' | 'FIXED' | null;
  payDepositValue?: number | null;
  paySource?: 'ARTIST_DEFAULT' | 'SERVICE_OVERRIDE' | string | null;
  refundMode?: 'FULL_REFUND' | 'PARTIAL_50' | 'NON_REFUNDABLE' | string | null;
  cancelFreeHours?: number | null;
  refundPolicy?: string | null;
  holdExpiresAt?: string | null;
  cancelReason?: string | null;
  proposedDate?: string | null;
  proposedTime?: string | null;
  proposedNote?: string | null;
  expiresAt?: string | null;
  createdAt: string;
  approvedAt?: string | null;
  completedAt?: string | null;
  services: BookingServiceLine[];
  payments?: PaymentRecord[];
  artist?: ArtistCard;
  customer?: { id: string; name: string; area: string };
  packageId?: string | null;
  packageName?: string | null;
  groupBookingId?: string | null;
  participantLabel?: string | null;
  groupDiscountPct?: number;
  participants?: number;
}

export interface BookingDetailPayload {
  booking: Booking;
  artist: ArtistCard & { address?: string | null; cancellationPolicy: string; whatsappNumber?: string | null };
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: string;
  refId?: string | null;
  read: boolean;
  createdAt: string;
}

export interface ArtistDashboard {
  artist: ArtistCard;
  stats: {
    todayCount: number;
    newRequests: number;
    pendingApprovals: number;
    awaitingPayments: number;
    confirmed: number;
    completed: number;
    todayEarnings: number;
    monthRevenue: number;
    totalCustomers: number;
    queueWaiting: number;
    queueServing: number;
  };
  today: Booking[];
  upcoming: Booking[];
  requests: Booking[];
}

export interface ArtistCustomer {
  id: string;
  name: string;
  phone: string;
  area: string;
  avatarUrl?: string | null;
  bookingCount: number;
  totalSpent: number;
  lastVisit?: string | null;
  favouriteService?: string | null;
  note?: string | null;
}

export interface EarningsData {
  daily: { date: string; amount: number; count: number }[];
  weeklySeries: { label: string; amount: number; count: number }[];
  serviceMix: { name: string; count: number; amount: number }[];
  weekly: number;
  monthly: number;
  totalBookings: number;
  completed: number;
  cancelled: number;
  paymentHistory: PaymentRecord[];
  pendingPayout: number;
  commissionPaid: number;
  refunds: { id: string; amount: number; reason: string; createdAt: string }[];
}

export interface WhatsAppMsg {
  id: string;
  fromCustomer: boolean;
  text: string;
  imageUrl?: string | null;
  system: boolean;
  refKind?: string | null;
  refId?: string | null;
  createdAt: string;
}

export interface WhatsAppConversation {
  id: string;
  customerName: string;
  customerPhone: string;
  status: string;
  linkedBookingId?: string | null;
  unread: number;
  lastMessageAt: string;
  lastMessage?: string;
}

export interface WhatsAppConnectionInfo {
  status: string;
  phoneNumber?: string | null;
  businessName?: string | null;
  wabaId?: string | null;
  phoneId?: string | null;
  connectedAt?: string | null;
}

export interface CalendarDay {
  date: string;
  bookings: { id: string; ref: string; time: string; durationMin: number; customerName: string; status: string; services: string }[];
  blocks: { id: string; start?: string | null; end?: string | null; reason: string }[];
}

export interface Coupon {
  id: string;
  code: string;
  label: string;
  discountType: string;
  discountValue: number;
  active: boolean;
}

export interface PlatformData {
  categories: Category[];
  featured: ArtistCard[];
  artists: ArtistCard[];
  banners: Banner[];
  coupons: Coupon[];
  reviews: Review[];
  settings: Record<string, string>;
}

export interface MembershipPlanView {
  id: string;
  artistId: string;
  artistName?: string;
  name: string;
  tier: string;
  tagline: string;
  price: number;
  cycle: string;
  discountPct: number;
  freeAddOns: number;
  waiveHomeFee: boolean;
  priorityBooking: boolean;
  maxMembers?: number | null;
  status: string;
  memberCount: number;
  mrr: number;
  createdAt: string;
}

export interface MembershipSubView {
  id: string;
  code: string;
  planId: string;
  artistId: string;
  artistName?: string;
  artistAvatarUrl?: string | null;
  planName: string;
  planTier: string;
  planTagline: string;
  discountPct: number;
  freeAddOns: number;
  waiveHomeFee: boolean;
  priorityBooking: boolean;
  customerId: string;
  customerName: string;
  customerPhone: string;
  status: string;
  pricePaid: number;
  planPrice: number;
  cycle: string;
  startedAt: string;
  renewsAt: string;
  visitsUsed: number;
  savings: number;
  cancelReason?: string | null;
  paymentRef?: string | null;
}

export interface ReferralCampaignView {
  id: string;
  name: string;
  description: string;
  rewardNote: string;
  rewardReferrer: number;
  rewardInvitee: number;
}

export interface ReferralActivityRow {
  id: string;
  kind: 'SHARE' | 'CLICK';
  channel: string;
  targetKind: string;
  contextNote: string | null;
  createdAt: string;
}

export interface ReferralRecordRow {
  id: string;
  inviteeName: string;
  inviteeRole: string;
  status: string;
  source: string;
  contextNote: string | null;
  createdAt: string;
  convertedAt: string | null;
}

export interface ReferralView {
  code: string;
  disabled?: boolean;
  stats: { shares: number; clicks: number; signups: number; completed: number };
  campaign: ReferralCampaignView | null;
  activity: ReferralActivityRow[];
  records: ReferralRecordRow[];
  role: string;
}

export interface SharePlan {
  code: string;
  link: string;
  messages: { whatsapp: string; sms: string; native: string };
}

export interface DeletionSnapshotView {
  upcoming?: number;
  completed?: number;
  cancelled?: number;
  disputed?: number;
  outstanding?: number;
  refundable?: number;
  currency?: string;
  refundLines?: { bookingRef: string; amount: number; status: string; policy: string }[];
}

export interface DeletionEventRow {
  id: string;
  action: string;
  detail: string | null;
  createdAt: string;
}

export interface DeletionRequestView {
  id: string;
  ref: string;
  role: string;
  status: string;
  reason: string;
  reasonNote: string | null;
  adminNote?: string | null;
  snapshot?: DeletionSnapshotView;
  refundTotal?: number;
  country?: string;
  createdAt: string;
  decidedAt?: string | null;
  processedAt?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  events: DeletionEventRow[];
}

export interface DeletionPreview {
  upcoming: number;
  completed: number;
  cancelled: number;
  disputed: number;
  outstanding: number;
  refundable: number;
  currency: string;
  refundLines: { bookingRef: string; amount: number; status: string; policy: string }[];
}

export interface DeletionMyData {
  requests: DeletionRequestView[];
  preview: DeletionPreview;
  hasActive: boolean;
}

export interface WorkHourView {
  id: string;
  dayOfWeek: number;
  open: string;
  close: string;
  closed: boolean;
  breakStart: string | null;
  breakEnd: string | null;
}

export interface ConsultationMessageView {
  id: string;
  fromCustomer: boolean;
  text: string;
  imageUrl?: string | null;
  system: boolean;
  createdAt: string;
}

export interface ConsultationView {
  id: string;
  ref: string;
  customerId: string;
  artistId: string;
  type: string;
  consultationType: 'FREE' | 'PAID';
  fee: number;
  feePaid: boolean;
  status: string;
  requirements: string;
  refImages: string[];
  preferredDate?: string | null;
  preferredTime?: string | null;
  meetingMode: string;
  durationMin: number;
  scheduledDate?: string | null;
  scheduledTime?: string | null;
  outcome?: string | null;
  recommendedServiceIds: string[];
  convertedBookingId?: string | null;
  convertedBookingRef?: string | null;
  declineReason?: string | null;
  createdAt: string;
  updatedAt: string;
  artist?: { id: string; businessName: string; name: string; avatarUrl?: string | null; area?: string; consultationFee?: number };
  customer?: { id: string; name: string; phone?: string; avatarUrl?: string | null };
  messages?: ConsultationMessageView[];
}

export interface PackageServiceLine {
  serviceId?: string | null;
  name: string;
  price: number;
  durationMin: number;
}
export interface PackageProductLine {
  productId?: string | null;
  name: string;
  qty: number;
}
export interface PackageAddOn {
  label: string;
  price: number;
}

export interface PackageView {
  id: string;
  artistId: string;
  name: string;
  description: string;
  category: string;
  services: PackageServiceLine[];
  products: PackageProductLine[];
  addOns: PackageAddOn[];
  price: number;
  durationMin: number;
  minParticipants: number;
  maxParticipants: number;
  imageUrl?: string | null;
  depositType: 'INHERIT' | 'NONE' | 'FIXED' | 'PERCENT';
  depositValue?: number | null;
  cancelFreeHours?: number | null;
  active: boolean;
  createdAt: string;
  artist?: { id: string; businessName: string; name: string; avatarUrl?: string | null; area?: string; rating?: number };
  lineSum?: number;
}

export interface GroupChildView {
  id: string;
  ref: string;
  participantLabel?: string | null;
  status: string;
  paymentStatus: string;
  date: string;
  time: string;
  durationMin: number;
  staffId?: string | null;
  staffName?: string | null;
  quotedTotal?: number | null;
  paidTotal: number;
  depositAmount: number;
  services: { name: string; price: number }[];
}

export interface GroupBookingView {
  id: string;
  ref: string;
  customerId: string;
  artistId: string;
  occasion: string;
  date: string;
  time: string;
  participants: number;
  paymentMode: string;
  groupDiscountPct: number;
  notes?: string | null;
  status: string;
  createdAt: string;
  children: GroupChildView[];
  artist?: { id: string; businessName: string; name: string; avatarUrl?: string | null; area?: string };
  customer?: { id: string; name: string; phone?: string };
  totalQuoted?: number;
  totalPaid?: number;
}

export interface LoyaltyTxView {
  id: string;
  direction: 'CREDIT' | 'DEBIT';
  source: string;
  points: number;
  balanceAfter: number;
  description: string;
  expiresAt?: string | null;
  createdAt: string;
  bookingRef?: string | null;
  orderRef?: string | null;
  rewardName?: string | null;
  adjustedByName?: string | null;
}

export interface LoyaltyTierView {
  id: string;
  name: string;
  thresholdPoints: number;
  discountPct: number;
  earnMultiplierPct: number;
  perks: string[];
  sortOrder: number;
}

export interface LoyaltyRewardView {
  id: string;
  kind: string;
  name: string;
  description: string;
  cost: number;
  value: number;
  imageUrl?: string | null;
  terms?: string | null;
  active: boolean;
  stock?: number | null;
  redeemedCount: number;
  maxPerCustomer?: number | null;
  validityDays?: number | null;
  eligible?: boolean;
  ineligibleReason?: string | null;
  myRedemptionCount?: number;
}

export interface LoyaltyCampaignView {
  id: string;
  kind: string;
  name: string;
  description: string;
  multiplierPct: number;
  bonusPoints: number;
  startsAt: string;
  endsAt: string;
  active: boolean;
}

export interface LoyaltyProgramView {
  artistId: string;
  businessName?: string;
  name: string;
  active: boolean;
  pointsPer100: number;
  redeemValuePer100: number;
  minRedeemPoints: number;
  maxRedeemPercent: number;
  pointsExpiryDays?: number | null;
  signupBonus: number;
  reviewReward: number;
  referralReward: number;
  tiers: LoyaltyTierView[];
}

export interface LoyaltyAccountView {
  id: string;
  artistId: string;
  programName: string;
  businessName?: string;
  businessAvatarUrl?: string | null;
  area?: string;
  balance: number;
  lifetimeEarned: number;
  lifetimeRedeemed: number;
  lifetimeExpired: number;
  status: string;
  tier?: { id: string; name: string; discountPct: number; earnMultiplierPct: number; perks: string[] } | null;
  nextTier?: { id: string; name: string; thresholdPoints: number; pointsToGo: number } | null;
  expiringSoon?: { points: number; expiresAt: string } | null;
}

export interface LoyaltyMemberView {
  customerId: string;
  customerName: string;
  customerPhone: string;
  accountId: string;
  balance: number;
  lifetimeEarned: number;
  lifetimeRedeemed: number;
  tierName?: string | null;
  joinedAt: string;
  lastEarnAt?: string | null;
}

export interface LoyaltyDetailPayload {
  account: LoyaltyAccountView;
  program: LoyaltyProgramView;
  rewards: LoyaltyRewardView[];
  campaigns: LoyaltyCampaignView[];
  transactions: LoyaltyTxView[];
  redemptions?: { id: string; rewardName: string; kind: string; points: number; status: string; couponCode?: string | null; createdAt: string }[];
}

export interface LoyaltyQuote {
  enabled: boolean;
  artistId: string;
  balance: number;
  pointsToEarn: number;
  basePoints: number;
  tierMultiplierPct: number;
  campaign: { id: string; name: string; multiplierPct: number } | null;
  tierName?: string | null;
  redeemValuePer100: number;
  minRedeemPoints: number;
  maxRedeemPercent: number;
  maxRedeemValue: number;
  maxRedeemPoints: number;
  rewards: LoyaltyRewardView[];
}

// ---- Shop Marketplace types ----
export interface ShopProductCard {
  id: string;
  name: string;
  imageUrl: string | null;
  price: number;
  mrp: number | null;
  discountPct: number;
  rating: number;
  reviewCount: number;
  soldCount: number;
  inStock: boolean;
  sellerId: string;
  sellerName: string;
  categoryKey: string;
  categoryName: string;
  brandName?: string | null;
}

export interface ShopCategory {
  id: string;
  key: string;
  name: string;
  icon?: string | null;
  imageUrl?: string | null;
  children: { id: string; key: string; name: string; icon?: string | null; imageUrl?: string | null }[];
}

export interface ShopBanner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string | null;
  bg: string;
  deeplink: string | null;
}

export interface ShopCouponView {
  id: string;
  code: string;
  label: string;
  description?: string;
  discountType: string;
  discountValue: number;
  minAmount?: number | null;
  maxDiscount?: number | null;
  expiresAt?: string | null;
}

export interface ShopSellerCard {
  id: string;
  name: string;
  bio?: string | null;
  avatarUrl?: string | null;
  coverUrl?: string | null;
  city: string;
  area: string;
  rating: number;
  reviewCount: number;
}

export interface ShopBoot {
  categories: ShopCategory[];
  banners: ShopBanner[];
  coupons: ShopCouponView[];
  featured: ShopProductCard[];
  trending: ShopProductCard[];
  newArrivals: ShopProductCard[];
  topSellers: ShopSellerCard[];
  recentlyViewed: ShopProductCard[];
  recommended: ShopProductCard[];
  popularSearches: string[];
}

export interface ShopProductVariantDetail {
  id: string;
  name: string;
  sku: string | null;
  options: { group: string; label: string }[];
  price: number;
  mrp: number | null;
  stock: number;
  imageUrl: string | null;
}

export interface ShopProductDetail {
  product: {
    id: string;
    name: string;
    description: string;
    howToUse?: string | null;
    ingredients?: string | null;
    images: string[];
    price: number;
    mrp: number | null;
    discountPct: number;
    taxRatePct?: number | null;
    status: string;
    featured: boolean;
    rating: number;
    reviewCount: number;
    soldCount: number;
    stockTotal: number;
    brandName?: string | null;
    categoryKey: string;
    categoryName: string;
  };
  variants: ShopProductVariantDetail[];
  seller: { id: string; name: string; bio?: string | null; avatarUrl?: string | null; coverUrl?: string | null; city: string; area: string; country: string; rating: number; reviewCount: number; productCount?: number };
  reviews: { id: string; rating: number; title?: string | null; comment: string; images: string[]; helpful: number; sellerReply?: string | null; createdAt: string; customerName: string; verified: boolean }[];
  reviewHistogram: { star: number; count: number }[];
  related: ShopProductCard[];
  wishlisted: boolean;
}

export interface ShopCartLine {
  id: string;
  productId: string;
  variantId: string;
  name: string;
  variantName: string;
  imageUrl: string | null;
  unitPrice: number;
  mrp: number | null;
  qty: number;
  stock: number;
  lineTotal: number;
  taxPct: number;
  sellerId: string;
  sellerName: string;
  sellerStoreName: string;
  sellerAvatarUrl: string | null;
  slugKey: string;
}

export interface ShopCartGroup {
  sellerId: string;
  sellerName: string;
  itemsTotal: number;
  shippingFee: number;
  freeShipping: boolean;
  lineCount: number;
}

export interface ShopCartSnapshot {
  lines: ShopCartLine[];
  groups: ShopCartGroup[];
  itemsTotal: number;
  itemCount: number;
  taxLabel: string;
  taxRatePct: number;
  taxTotal: number;
  shippingTotal: number;
  grandTotal: number;
  issues: { variantId: string; reason: string }[];
}

export interface ShopOrderItemRow {
  id: string;
  productId: string;
  variantId: string;
  sellerId: string;
  sellerName?: string;
  name: string;
  variantName: string;
  imageUrl: string | null;
  unitPrice: number;
  mrp: number | null;
  qty: number;
  lineTotal: number;
  status: string;
  reviewed?: boolean;
}

export interface ShopOrderRow {
  id: string;
  ref: string;
  status: string;
  payStatus: string;
  paymentMethod: string;
  itemsTotal: number;
  discountTotal: number;
  taxTotal: number;
  taxLabel: string;
  taxRatePct: number;
  shippingTotal: number;
  grandTotal: number;
  currency: string;
  countryCode: string;
  couponCode: string | null;
  paidTotal: number;
  refundedTotal: number;
  placedAt: string;
  updatedAt: string;
  cancelledAt: string | null;
  cancelReason: string | null;
  packageCount: number;
  itemCount: number;
  shipTo?: { recipientName?: string; line1?: string; area?: string; city?: string; postcode?: string };
  items: ShopOrderItemRow[];
}

export interface ShopShipmentRow {
  id: string;
  sellerId: string;
  sellerName: string;
  courier: string | null;
  trackingNo: string | null;
  status: string;
  shippedAt: string | null;
  etaDays: number | null;
  deliveredAt: string | null;
  itemIds: string[];
}

export interface ShopOrderDetail extends Omit<ShopOrderRow, 'packageCount' | 'itemCount'> {
  shipAddress: Record<string, string | null>;
  shipments: ShopShipmentRow[];
  returns: { id: string; orderItemId: string; reason: string; comment: string | null; status: string; refundAmount: number; createdAt: string; resolvedAt: string | null }[];
  payments: { id: string; code: string | null; amount: number; method: string; status: string; kind: string; receiptNo: string | null; currency: string; createdAt: string }[];
  cancellable: boolean;
}

export interface SellerProductVariant {
  id: string;
  name: string;
  sku: string | null;
  options: { group: string; label: string }[];
  price: number;
  mrp: number | null;
  stock: number;
  lowStockAt: number;
  imageUrl: string | null;
  active: boolean;
}

export interface SellerProduct {
  id: string;
  name: string;
  description: string;
  howToUse?: string | null;
  ingredients?: string | null;
  images: string[];
  price: number;
  mrp: number | null;
  taxRatePct: number | null;
  status: string;
  featured: boolean;
  rating: number;
  reviewCount: number;
  soldCount: number;
  stockTotal: number;
  categoryId: string;
  categoryName: string;
  brandId: string | null;
  brandName: string | null;
  variants: SellerProductVariant[];
  updatedAt: string;
}

export interface SellerOverview {
  seller: {
    id: string;
    businessName: string;
    storeName: string | null;
    storeBio: string | null;
    storeCoverUrl: string | null;
    avatarUrl: string | null;
    coverUrl: string | null;
    sellerStatus: string | null;
    rating: number;
    reviewCount: number;
    country: string;
    city: string;
    area: string;
    flatShipFee: number | null;
    freeShipAbove: number | null;
  } | null;
  stats: {
    productCount: number;
    activeProducts: number;
    outOfStock: number;
    lowStock: number;
    ordersTotal: number;
    unitsSold: number;
    revenue: number;
    pipeline: { placed: number; confirmed: number; packed: number; shipped: number; delivered: number };
    returnsOpen: number;
    rating: number;
    reviewCount: number;
  };
  recentOrders: {
    id: string;
    ref: string;
    status: string;
    payStatus: string;
    paymentMethod: string;
    currency: string;
    placedAt: string;
    itemsTotal: number;
    shipTo: { recipientName?: string; city?: string; area?: string };
    items: { id: string; name: string; variantName: string; imageUrl: string | null; qty: number; unitPrice: number; lineTotal: number; status: string }[];
  }[];
}

export interface SellerOrderItemRow {
  id: string;
  orderId: string;
  orderRef: string;
  orderStatus: string;
  payStatus: string;
  paymentMethod: string;
  currency: string;
  couponCode: string | null;
  placedAt: string;
  productId: string;
  variantId: string;
  name: string;
  variantName: string;
  imageUrl: string | null;
  unitPrice: number;
  qty: number;
  lineTotal: number;
  status: string;
  shipTo: { recipientName?: string; phone?: string; line1?: string; line2?: string; landmark?: string; area?: string; city?: string; state?: string; postcode?: string };
}

export interface SellerReturnRow {
  id: string;
  orderRef: string;
  currency: string;
  payStatus: string;
  paymentMethod: string;
  customerName: string;
  itemName: string;
  variantName: string;
  imageUrl: string | null;
  qty: number;
  lineTotal: number;
  reason: string;
  comment: string | null;
  status: string;
  refundAmount: number;
  createdAt: string;
  resolvedAt: string | null;
}

export interface ShopCategoryRow {
  id: string;
  key: string;
  name: string;
  parentId: string | null;
}
export interface ShopBrandRow {
  id: string;
  name: string;
}
