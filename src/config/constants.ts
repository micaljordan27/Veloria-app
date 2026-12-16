// Canonical constants for the VELORIA platform (synced with project-web)

export const ROLES = {
  CUSTOMER: 'CUSTOMER',
  ARTIST: 'ARTIST',
  STAFF: 'STAFF',
  MANAGER: 'MANAGER',
  ADMIN: 'ADMIN',
  DELETED: 'DELETED',
} as const;

export const ARTIST_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  SUSPENDED: 'SUSPENDED',
} as const;

export const BOOKING_STATUS = {
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  APPROVED_AWAITING_PAYMENT: 'APPROVED_AWAITING_PAYMENT',
  CONFIRMED: 'CONFIRMED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  REJECTED: 'REJECTED',
  RESCHEDULE_REQUESTED: 'RESCHEDULE_REQUESTED',
  CANCELLED: 'CANCELLED',
  PAYMENT_EXPIRED: 'PAYMENT_EXPIRED',
  NO_SHOW: 'NO_SHOW',
} as const;
export type BookingStatus = keyof typeof BOOKING_STATUS;

export const SLOT_HOLDING_STATUSES = [
  'PENDING_APPROVAL',
  'APPROVED_AWAITING_PAYMENT',
  'CONFIRMED',
  'IN_PROGRESS',
];

export const PAYMENT_STATUS = {
  UNPAID: 'UNPAID',
  PENDING: 'PENDING',
  PROCESSING: 'PROCESSING',
  PAID: 'PAID',
  FAILED: 'FAILED',
  PARTIALLY_PAID: 'PARTIALLY_PAID',
  REFUND_PENDING: 'REFUND_PENDING',
  REFUNDED: 'REFUNDED',
  PARTIALLY_REFUNDED: 'PARTIALLY_REFUNDED',
} as const;

export const PAY_POLICY = { NONE: 'NONE', DEPOSIT: 'DEPOSIT', FULL: 'FULL' } as const;
export type PayPolicy = keyof typeof PAY_POLICY;

export const DEPOSIT_CALC = { PERCENT: 'PERCENT', FIXED: 'FIXED' } as const;
export const PAY_POLICY_SOURCE = { ARTIST_DEFAULT: 'ARTIST_DEFAULT', SERVICE_OVERRIDE: 'SERVICE_OVERRIDE' } as const;

export const REFUND_MODE = { FULL_REFUND: 'FULL_REFUND', PARTIAL_50: 'PARTIAL_50', NON_REFUNDABLE: 'NON_REFUNDABLE' } as const;
export const REFUND_MODE_LABEL: Record<string, string> = {
  FULL_REFUND: 'Deposit fully refundable',
  PARTIAL_50: '50% of deposit refundable',
  NON_REFUNDABLE: 'Deposit non-refundable',
};

export const PAY_KIND = { GATEWAY: 'GATEWAY', MANUAL: 'MANUAL', WALLET: 'WALLET' } as const;
export const WALLET_METHOD = 'veloria_wallet' as const;

export const ONSITE_METHODS = [
  { key: 'cash', label: 'Cash', hint: 'Collected in person' },
  { key: 'upi', label: 'UPI', hint: 'GPay · PhonePe · Paytm' },
  { key: 'card', label: 'Card', hint: 'Tap / swipe machine' },
  { key: 'netbanking', label: 'NetBanking', hint: 'Transfer confirmation' },
  { key: 'wallet', label: 'Wallet', hint: 'Paytm · Amazon Pay' },
] as const;

export interface StatusTone {
  bg: string;
  text: string;
  dot: string;
}

export const BOOKING_STATUS_HEX: Record<string, StatusTone> = {
  PENDING_APPROVAL: { bg: '#FFF1E6', text: '#9A3412', dot: '#F59E0B' },
  APPROVED_AWAITING_PAYMENT: { bg: '#EEE5FF', text: '#6A0DAD', dot: '#6A0DAD' },
  CONFIRMED: { bg: '#DCFCE7', text: '#166534', dot: '#22C55E' },
  IN_PROGRESS: { bg: '#FFE8F1', text: '#EC1E79', dot: '#EC1E79' },
  COMPLETED: { bg: '#EEE5FF', text: '#4D087F', dot: '#8B5CF6' },
  REJECTED: { bg: '#FEE2E2', text: '#EF4444', dot: '#EF4444' },
  RESCHEDULE_REQUESTED: { bg: '#FFF1E6', text: '#9A3412', dot: '#F97316' },
  CANCELLED: { bg: '#FFE8F1', text: '#BE123C', dot: '#EC1E79' },
  PAYMENT_EXPIRED: { bg: '#E5E7EB', text: '#6B7280', dot: '#6B7280' },
  NO_SHOW: { bg: '#E5E7EB', text: '#1F1F2E', dot: '#6B7280' },
};

export const PAYMENT_STATUS_HEX: Record<string, { bg: string; text: string }> = {
  UNPAID: { bg: '#F5F5F4', text: '#57534E' },
  PENDING: { bg: '#FEF3C7', text: '#92400E' },
  PROCESSING: { bg: '#E0F2FE', text: '#075985' },
  PAID: { bg: '#DCFCE7', text: '#166534' },
  FAILED: { bg: '#FEE2E2', text: '#B91C1C' },
  PARTIALLY_PAID: { bg: '#FEF9C3', text: '#854D0E' },
  REFUND_PENDING: { bg: '#FFEDD5', text: '#9A3412' },
  REFUNDED: { bg: '#F3E8FF', text: '#6B21A8' },
  PARTIALLY_REFUNDED: { bg: '#FAF5FF', text: '#7E22CE' },
};

export const PAY_POLICY_LABEL: Record<string, string> = {
  NONE: 'No advance payment',
  DEPOSIT: 'Deposit required',
  FULL: 'Full prepayment',
};

export const BOOKING_SOURCE = {
  MOBILE_APP: 'MOBILE_APP',
  WHATSAPP: 'WHATSAPP',
  ARTIST_MANUAL: 'ARTIST_MANUAL',
  ADMIN_CREATED: 'ADMIN_CREATED',
} as const;

export const DEPOSIT_TYPE = { FULL: 'FULL', FIXED: 'FIXED', PERCENT: 'PERCENT', NONE: 'NONE' } as const;
export const SERVICE_PAY_POLICY = { INHERIT: 'INHERIT', NONE: 'NONE', DEPOSIT: 'DEPOSIT', FULL: 'FULL' } as const;

export const CUSTOMER_TABS = ['PENDING_APPROVAL', 'AWAITING_PAYMENT', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'REJECTED'] as const;
export const ARTIST_TABS = ['NEW_REQUESTS', 'AWAITING_PAYMENT', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'REJECTED'] as const;

export const SERVICE_MODE = { SALON: 'SALON', HOME: 'HOME' } as const;
export type ServiceMode = keyof typeof SERVICE_MODE;

export const MODE_LABEL: Record<string, string> = { SALON: 'At salon', HOME: 'Home visit' };
export const MODE_ICON: Record<string, string> = { SALON: 'Store', HOME: 'Home' };

export const BUSINESS_TYPES = {
  LADIES_SALON: 'LADIES_SALON',
  GENTS_BARBER: 'GENTS_BARBER',
  UNISEX_SALON: 'UNISEX_SALON',
  HAIR_SALON: 'HAIR_SALON',
  BEAUTY_SALON: 'BEAUTY_SALON',
  NAIL_STUDIO: 'NAIL_STUDIO',
} as const;
export type BusinessType = keyof typeof BUSINESS_TYPES;

export const BUSINESS_TYPE_META: Record<string, { label: string; short: string; icon: string; blurb: string }> = {
  LADIES_SALON: { label: 'Ladies Salon', short: 'Ladies', icon: 'Flower2', blurb: 'Full-service salon for women' },
  GENTS_BARBER: { label: 'Gents Barbershop', short: 'Barbershop', icon: 'Scissors', blurb: 'Haircuts, fades & beard care for men' },
  UNISEX_SALON: { label: 'Unisex Salon', short: 'Unisex', icon: 'Store', blurb: 'Hair, beauty & grooming for everyone' },
  HAIR_SALON: { label: 'Hair Salon', short: 'Hair', icon: 'Waves', blurb: 'Cuts, colour & styling specialists' },
  BEAUTY_SALON: { label: 'Beauty Salon', short: 'Beauty', icon: 'Sparkles', blurb: 'Skin, brows & glam services' },
  NAIL_STUDIO: { label: 'Nail Studio', short: 'Nails', icon: 'Hand', blurb: 'Manicures, extensions & nail art' },
};

export const BOOKING_MODE = { APPOINTMENT: 'APPOINTMENT', WALK_IN: 'WALK_IN', BOTH: 'BOTH' } as const;
export type BookingMode = keyof typeof BOOKING_MODE;

export const BOOKING_MODE_META: Record<string, { label: string; hint: string }> = {
  APPOINTMENT: { label: 'Appointments only', hint: 'Customers pre-book slots — no walk-in queue' },
  WALK_IN: { label: 'Walk-in queue only', hint: 'Live token queue — customers join on arrival' },
  BOTH: { label: 'Appointments + walk-in', hint: 'Pre-booked slots and a live token queue side by side' },
};

export const queueEnabled = (mode: string): boolean => mode === BOOKING_MODE.WALK_IN || mode === BOOKING_MODE.BOTH;
export const appointmentsEnabled = (mode: string): boolean => mode === BOOKING_MODE.APPOINTMENT || mode === BOOKING_MODE.BOTH;

export const STAFF_ROLES = {
  STYLIST: 'STYLIST',
  BARBER: 'BARBER',
  BEAUTICIAN: 'BEAUTICIAN',
  TECHNICIAN: 'TECHNICIAN',
  MANAGER: 'MANAGER',
} as const;
export const STAFF_ROLE_LABEL: Record<string, string> = {
  STYLIST: 'Stylist',
  BARBER: 'Barber',
  BEAUTICIAN: 'Beautician',
  TECHNICIAN: 'Nail Technician',
  MANAGER: 'Manager',
};

export const QUEUE_STATUS = {
  WAITING: 'WAITING',
  CALLED: 'CALLED',
  SERVING: 'SERVING',
  COMPLETED: 'COMPLETED',
  SKIPPED: 'SKIPPED',
  CANCELLED: 'CANCELLED',
  NO_SHOW: 'NO_SHOW',
} as const;
export type QueueStatus = keyof typeof QUEUE_STATUS;

export const QUEUE_ACTIVE_STATUSES: string[] = [QUEUE_STATUS.WAITING, QUEUE_STATUS.CALLED, QUEUE_STATUS.SERVING];

export const QUEUE_STATUS_HEX: Record<string, StatusTone> = {
  WAITING: { bg: '#FFF1E6', text: '#9A3412', dot: '#F59E0B' },
  CALLED: { bg: '#EEE5FF', text: '#6A0DAD', dot: '#EC1E79' },
  SERVING: { bg: '#FFE8F1', text: '#EC1E79', dot: '#EC1E79' },
  COMPLETED: { bg: '#DCFCE7', text: '#166534', dot: '#22C55E' },
  SKIPPED: { bg: '#E5E7EB', text: '#6B7280', dot: '#6B7280' },
  CANCELLED: { bg: '#FFE8F1', text: '#BE123C', dot: '#EF4444' },
  NO_SHOW: { bg: '#E5E7EB', text: '#1F1F2E', dot: '#6B7280' },
};

export const QUEUE_STATUS_LABEL: Record<string, string> = {
  WAITING: 'Waiting',
  CALLED: 'Called',
  SERVING: 'In service',
  COMPLETED: 'Done',
  SKIPPED: 'Skipped',
  CANCELLED: 'Cancelled',
  NO_SHOW: 'No-show',
};

export const CATEGORIES = [
  { key: 'manicure', label: 'Basic Manicure', icon: 'Hand', blurb: 'Clean, shaped & polished', group: 'nails' },
  { key: 'gel_manicure', label: 'Gel Manicure', icon: 'Sparkles', blurb: 'Chip-free shine for weeks', group: 'nails' },
  { key: 'gel_polish', label: 'Gel Polish', icon: 'Droplet', blurb: 'Quick glossy colour', group: 'nails' },
  { key: 'acrylic', label: 'Acrylic Nails', icon: 'Layers', blurb: 'Sculpted strength & length', group: 'nails' },
  { key: 'biab', label: 'Builder Gel / BIAB', icon: 'Shield', blurb: 'Strong, natural overlay', group: 'nails' },
  { key: 'extensions', label: 'Nail Extensions', icon: 'Ruler', blurb: 'Custom length & shape', group: 'nails' },
  { key: 'french', label: 'French Nails', icon: 'Smile', blurb: 'The timeless classic', group: 'nails' },
  { key: 'nail_art', label: 'Nail Art', icon: 'Palette', blurb: 'Hand-painted designs', group: 'nails' },
  { key: 'bridal', label: 'Bridal Nail Art', icon: 'Gem', blurb: 'Your wedding-day set', group: 'nails' },
  { key: 'pedicure', label: 'Pedicure', icon: 'Footprints', blurb: 'Soft, cared-for feet', group: 'nails' },
  { key: 'removal', label: 'Nail Removal', icon: 'Eraser', blurb: 'Safe soak-off', group: 'nails' },
  { key: 'refill', label: 'Nail Refill', icon: 'RefreshCw', blurb: 'Refresh grown-out sets', group: 'nails' },
  { key: 'repair', label: 'Nail Repair', icon: 'Wrench', blurb: 'Fix a broken nail', group: 'nails' },
  { key: 'custom', label: 'Custom Nail Designs', icon: 'Wand2', blurb: 'Bring your inspiration', group: 'nails' },
  { key: 'kids_nails', label: 'Kids Nail Care', icon: 'Baby', blurb: 'Gentle, playful mini-manis', group: 'nails' },
  { key: 'haircut', label: 'Haircut & Styling', icon: 'Scissors', blurb: 'Cuts, blow-dry & curls', group: 'hair' },
  { key: 'hair_spa', label: 'Hair Spa & Treatments', icon: 'Waves', blurb: 'Repair, gloss & scalp care', group: 'hair' },
  { key: 'hair_colour', label: 'Colour & Highlights', icon: 'Droplets', blurb: 'Global colour & balayage', group: 'hair' },
  { key: 'keratin', label: 'Keratin & Smoothening', icon: 'Wind', blurb: 'Frizz-free, glass-smooth hair', group: 'hair' },
  { key: 'mens_haircut', label: "Men's Haircut", icon: 'Scissors', blurb: 'Classic cuts & modern fades', group: 'barber' },
  { key: 'beard_trim', label: 'Beard Trim & Shape', icon: 'Zap', blurb: 'Line-ups & beard sculpting', group: 'barber' },
  { key: 'shave', label: 'Royal Shave', icon: 'Feather', blurb: 'Hot-towel razor shaves', group: 'barber' },
  { key: 'mens_colour', label: 'Grey Coverage & Colour', icon: 'Droplet', blurb: 'Natural-looking colour for men', group: 'barber' },
  { key: 'kids_cut', label: 'Kids Haircut', icon: 'Baby', blurb: 'Patient, playful trims', group: 'barber' },
  { key: 'head_massage', label: 'Head Massage', icon: 'HeartHandshake', blurb: 'Champi ritual before the cut', group: 'barber' },
  { key: 'facial', label: 'Facials & Clean-up', icon: 'Flower2', blurb: 'Glow-boosting skin rituals', group: 'beauty' },
  { key: 'skin_treatment', label: 'Advanced Skin Care', icon: 'Leaf', blurb: 'De-tan, glow & acne care', group: 'beauty' },
  { key: 'bleach_dtan', label: 'Bleach & De-Tan', icon: 'Sun', blurb: 'Instant brightening rituals', group: 'beauty' },
  { key: 'hair_removal', label: 'Waxing & Hair Removal', icon: 'Feather', blurb: 'Smooth, hair-free skin', group: 'beauty' },
  { key: 'threading', label: 'Threading & Brows', icon: 'Eye', blurb: 'Sharp brows, zero fuss', group: 'beauty' },
  { key: 'piercing', label: 'Ear & Nose Piercing', icon: 'CircleDot', blurb: 'Safe, sterile piercing', group: 'beauty' },
  { key: 'mehendi', label: 'Mehendi & Henna', icon: 'Flower', blurb: 'Bridal & festive henna art', group: 'beauty' },
  { key: 'makeup', label: 'Party Makeup', icon: 'Brush', blurb: 'HD & airbrush glam looks', group: 'beauty' },
  { key: 'bridal_beauty', label: 'Bridal Beauty', icon: 'Crown', blurb: 'Makeup, hair & skin packages', group: 'beauty' },
  { key: 'massage', label: 'Massage & Body Care', icon: 'HeartHandshake', blurb: 'Relax & rejuvenate', group: 'spa' },
  { key: 'body_polishing', label: 'Body Polishing', icon: 'Sparkle', blurb: 'Head-to-toe glow exfoliation', group: 'spa' },
  { key: 'foot_reflexology', label: 'Foot Reflexology', icon: 'Activity', blurb: 'Pressure-point relaxation', group: 'spa' },
] as const;

export const CATEGORY_GROUPS = [
  { key: 'all', label: 'All' },
  { key: 'nails', label: 'Nails' },
  { key: 'hair', label: 'Hair' },
  { key: 'barber', label: 'Barber' },
  { key: 'beauty', label: 'Beauty' },
  { key: 'spa', label: 'Spa' },
] as const;

export const DEFAULT_HOME_CHARGE = 199;

export const statusLabel = (s: string): string =>
  s.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

export const WALLET_DIRECTION = { CREDIT: 'CREDIT', DEBIT: 'DEBIT' } as const;
export const WALLET_TX_META: Record<string, { label: string; sign: '+' | '−'; bg: string; text: string }> = {
  TOPUP: { label: 'Wallet top-up', sign: '+', bg: '#DCFCE7', text: '#166534' },
  BOOKING_PAYMENT: { label: 'Booking payment', sign: '−', bg: '#F3F4F6', text: '#1E2538' },
  ORDER_PAYMENT: { label: 'Order payment', sign: '−', bg: '#F3F4F6', text: '#1E2538' },
  CONSULTATION_PAYMENT: { label: 'Consultation fee', sign: '−', bg: '#F3F4F6', text: '#1E2538' },
  LOYALTY_REWARD: { label: 'Loyalty reward', sign: '+', bg: '#FEF3C7', text: '#854D0E' },
  REFUND: { label: 'Refund', sign: '+', bg: '#F3E8FF', text: '#6B21A8' },
  PROMO_CREDIT: { label: 'Promotional credit', sign: '+', bg: '#FEF3C7', text: '#854D0E' },
  REFERRAL_REWARD: { label: 'Referral reward', sign: '+', bg: '#F5E8C8', text: '#7C5D18' },
  ADJUSTMENT: { label: 'Adjustment', sign: '+', bg: '#FEF3C7', text: '#92400E' },
};

export const SHOP_ORDER_STATUS = {
  PLACED: 'PLACED',
  CONFIRMED: 'CONFIRMED',
  PACKED: 'PACKED',
  SHIPPED: 'SHIPPED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;
export const SHOP_CANCELLABLE = ['PLACED', 'CONFIRMED', 'PACKED'];
export const SHOP_RETURNABLE = ['SHIPPED', 'DELIVERED'];
export const SHOP_RETURN_WINDOW_DAYS = 7;

export const SHOP_ITEM_STATUS_LABEL: Record<string, string> = {
  PLACED: 'Placed',
  CONFIRMED: 'Confirmed',
  PACKED: 'Packed',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  RETURN_REQUESTED: 'Return requested',
  RETURN_APPROVED: 'Return approved',
  RETURN_REJECTED: 'Return rejected',
  RETURNED: 'Returned',
  REFUNDED: 'Refunded',
};

export const SHOP_ORDER_STATUS_HEX: Record<string, { bg: string; text: string }> = {
  PLACED: { bg: '#FEF3C7', text: '#92400E' },
  CONFIRMED: { bg: '#DCFCE7', text: '#166534' },
  PACKED: { bg: '#DCFCE7', text: '#166534' },
  SHIPPED: { bg: '#CCFBF1', text: '#115E59' },
  DELIVERED: { bg: '#DCFCE7', text: '#166534' },
  CANCELLED: { bg: '#E7E5E4', text: '#57534E' },
};

export const SHOP_SHIPMENT_STATUS_LABEL: Record<string, string> = {
  PREPARING: 'Preparing',
  DISPATCHED: 'Dispatched',
  IN_TRANSIT: 'In transit',
  DELIVERED: 'Delivered',
};

export const SHOP_RETURN_STATUS_LABEL: Record<string, string> = {
  REQUESTED: 'Requested',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  RECEIVED: 'Item received',
  REFUNDED: 'Refunded',
};

export const MEMBERSHIP_TIER = { SILVER: 'SILVER', GOLD: 'GOLD', PLATINUM: 'PLATINUM', SIGNATURE: 'SIGNATURE' } as const;
export const PLAN_CYCLE = { MONTHLY: 'MONTHLY', QUARTERLY: 'QUARTERLY', YEARLY: 'YEARLY' } as const;
export const CYCLE_LABEL: Record<string, string> = { MONTHLY: 'month', QUARTERLY: '3 months', YEARLY: 'year' };
export const TIER_HEX: Record<string, { bg: string; text: string; grad: [string, string] }> = {
  SILVER: { bg: '#EEE5FF', text: '#6A0DAD', grad: ['#6A0DAD', '#8B5CF6'] },
  GOLD: { bg: '#FFF1E6', text: '#946810', grad: ['#E6B454', '#C08A1E'] },
  PLATINUM: { bg: '#FFE8F1', text: '#EC1E79', grad: ['#6A0DAD', '#EC1E79'] },
  SIGNATURE: { bg: '#1F1F2E', text: '#E6B454', grad: ['#4A0875', '#EC1E79'] },
};

export const REFERRAL_TARGET = { CUSTOMER: 'CUSTOMER', ARTIST: 'ARTIST' } as const;
export const REFERRAL_CHANNEL = { WHATSAPP: 'WHATSAPP', SMS: 'SMS', NATIVE: 'NATIVE', LINK: 'LINK', COPY: 'COPY' } as const;

export const DELETION_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
  PROCESSING: 'PROCESSING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export const DELETION_REASONS = [
  { key: 'NOT_USEFUL', label: 'I no longer use VELORIA' },
  { key: 'PRIVACY', label: 'Privacy / data concerns' },
  { key: 'POOR_EXPERIENCE', label: 'Poor experience with the app or a pro' },
  { key: 'ANOTHER_ACCOUNT', label: 'I have another account' },
  { key: 'ARTIST_LEFT', label: 'Artist left the platform (artist accounts)' },
  { key: 'OTHER', label: 'Other reason' },
] as const;

export const CONSULTATION_TYPE = {
  HAIR_TREATMENT: 'HAIR_TREATMENT',
  HAIR_COLORING: 'HAIR_COLORING',
  BRIDAL_MAKEUP: 'BRIDAL_MAKEUP',
  SKINCARE: 'SKINCARE',
  NAIL_DESIGN: 'NAIL_DESIGN',
  CUSTOM: 'CUSTOM',
} as const;

export const CONSULTATION_TYPE_META: Record<string, { label: string; icon: string; blurb: string }> = {
  HAIR_TREATMENT: { label: 'Hair Treatment', icon: 'Waves', blurb: 'Repair, gloss & scalp rituals' },
  HAIR_COLORING: { label: 'Hair Colouring', icon: 'Droplets', blurb: 'Global colour, balayage & tones' },
  BRIDAL_MAKEUP: { label: 'Bridal Makeup', icon: 'Crown', blurb: 'Wedding-day glam planning' },
  SKINCARE: { label: 'Skincare', icon: 'Leaf', blurb: 'Facials, glow & acne care' },
  NAIL_DESIGN: { label: 'Nail Design', icon: 'Palette', blurb: 'Custom sets & nail art' },
  CUSTOM: { label: 'Custom Request', icon: 'Wand2', blurb: 'Bring your own inspiration' },
};

export const CONSULTATION_STATUS = {
  REQUESTED: 'REQUESTED',
  SCHEDULED: 'SCHEDULED',
  IN_REVIEW: 'IN_REVIEW',
  COMPLETED: 'COMPLETED',
  DECLINED: 'DECLINED',
  CANCELLED: 'CANCELLED',
  CONVERTED: 'CONVERTED',
} as const;

export const CONSULTATION_STATUS_LABEL: Record<string, string> = {
  REQUESTED: 'Requested',
  SCHEDULED: 'Scheduled',
  IN_REVIEW: 'In review',
  COMPLETED: 'Completed',
  DECLINED: 'Declined',
  CANCELLED: 'Cancelled',
  CONVERTED: 'Converted to booking',
};

export const CONSULTATION_STATUS_HEX: Record<string, StatusTone> = {
  REQUESTED: { bg: '#FEF3C7', text: '#92400E', dot: '#F59E0B' },
  SCHEDULED: { bg: '#FEF9C3', text: '#854D0E', dot: '#EAB308' },
  IN_REVIEW: { bg: '#FEF3C7', text: '#92400E', dot: '#CA8A04' },
  COMPLETED: { bg: '#E7E5E4', text: '#44403C', dot: '#78716C' },
  DECLINED: { bg: '#FEE2E2', text: '#B91C1C', dot: '#EF4444' },
  CANCELLED: { bg: '#FFE4E6', text: '#BE123C', dot: '#FB7185' },
  CONVERTED: { bg: '#DCFCE7', text: '#166534', dot: '#22C55E' },
};

export const MEETING_MODE = { IN_SALON: 'IN_SALON', VIDEO: 'VIDEO', PHONE: 'PHONE' } as const;
export const MEETING_MODE_META: Record<string, { label: string; icon: string }> = {
  IN_SALON: { label: 'At the salon', icon: 'Store' },
  VIDEO: { label: 'Video call', icon: 'Video' },
  PHONE: { label: 'Phone call', icon: 'Phone' },
};

export const PACKAGE_CATEGORY = {
  BRIDAL: 'BRIDAL',
  WEDDING: 'WEDDING',
  ENGAGEMENT: 'ENGAGEMENT',
  PARTY_MAKEUP: 'PARTY_MAKEUP',
  PRE_WEDDING: 'PRE_WEDDING',
  BIRTHDAY: 'BIRTHDAY',
  GROUP: 'GROUP',
} as const;

export const PACKAGE_CATEGORY_META: Record<string, { label: string; icon: string; blurb: string }> = {
  BRIDAL: { label: 'Bridal', icon: 'Crown', blurb: 'Complete wedding-day glam' },
  WEDDING: { label: 'Wedding', icon: 'Gem', blurb: 'Ceremony & reception looks' },
  ENGAGEMENT: { label: 'Engagement', icon: 'Heart', blurb: 'Ring-ceremony ready' },
  PARTY_MAKEUP: { label: 'Party Makeup', icon: 'Brush', blurb: 'HD & airbrush glam' },
  PRE_WEDDING: { label: 'Pre-Wedding', icon: 'Camera', blurb: 'Shoot-ready styling' },
  BIRTHDAY: { label: 'Birthday', icon: 'Cake', blurb: 'Party-perfect bundles' },
  GROUP: { label: 'Group', icon: 'Users', blurb: 'Friends & family bundles' },
};

export const PACKAGE_DEPOSIT_TYPE = { INHERIT: 'INHERIT', NONE: 'NONE', FIXED: 'FIXED', PERCENT: 'PERCENT' } as const;

export const GROUP_OCCASION = {
  FRIENDS: 'FRIENDS',
  FAMILY: 'FAMILY',
  WEDDING_PARTY: 'WEDDING_PARTY',
  CORPORATE: 'CORPORATE',
  OTHER: 'OTHER',
} as const;

export const GROUP_OCCASION_META: Record<string, { label: string; icon: string }> = {
  FRIENDS: { label: 'Friends outing', icon: 'Users' },
  FAMILY: { label: 'Family occasion', icon: 'Heart' },
  WEDDING_PARTY: { label: 'Wedding party', icon: 'Crown' },
  CORPORATE: { label: 'Corporate event', icon: 'Briefcase' },
  OTHER: { label: 'Other', icon: 'Sparkles' },
};

export const GROUP_STATUS_LABEL: Record<string, string> = {
  PLANNED: 'Planned',
  CONFIRMED: 'Confirmed',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export const GROUP_STATUS_HEX: Record<string, StatusTone> = {
  PLANNED: { bg: '#FEF3C7', text: '#92400E', dot: '#F59E0B' },
  CONFIRMED: { bg: '#DCFCE7', text: '#166534', dot: '#22C55E' },
  COMPLETED: { bg: '#E7E5E4', text: '#44403C', dot: '#78716C' },
  CANCELLED: { bg: '#FFE4E6', text: '#BE123C', dot: '#FB7185' },
};

export const GROUP_PAYMENT_MODE = { ORGANIZER: 'ORGANIZER', SPLIT: 'SPLIT' } as const;
export const GROUP_PAYMENT_MODE_META: Record<string, { label: string; hint: string }> = {
  ORGANIZER: { label: 'Organizer pays', hint: 'One person settles every participant booking' },
  SPLIT: { label: 'Split by booking', hint: 'Each participant booking is paid separately' },
};

export const GROUP_MAX_PARTICIPANTS = 30;
export const GROUP_MAX_DISCOUNT_PCT = 30;
export const GROUP_MAX_CHILDREN = 12;

export const LOYALTY_DIRECTION = { CREDIT: 'CREDIT', DEBIT: 'DEBIT' } as const;
export const LOYALTY_SOURCE_META: Record<string, { label: string; icon: string }> = {
  BOOKING: { label: 'Appointment completed', icon: 'Scissors' },
  ORDER: { label: 'Shop order', icon: 'ShoppingBag' },
  REFERRAL: { label: 'Referral converted', icon: 'Users' },
  REVIEW: { label: 'Review posted', icon: 'Star' },
  CAMPAIGN: { label: 'Campaign bonus', icon: 'PartyPopper' },
  SIGNUP: { label: 'Welcome bonus', icon: 'Gift' },
  REDEMPTION: { label: 'Reward redeemed', icon: 'Gift' },
  EXPIRY: { label: 'Points expired', icon: 'Clock' },
  REVERSAL: { label: 'Redemption reversed', icon: 'RotateCcw' },
  ADJUST: { label: 'Adjustment', icon: 'SlidersHorizontal' },
  REVOKE: { label: 'Refund clawback', icon: 'Undo2' },
};

export const LOYALTY_REWARD_KIND = {
  DISCOUNT_FLAT: 'DISCOUNT_FLAT',
  DISCOUNT_PERCENT: 'DISCOUNT_PERCENT',
  WALLET_CREDIT: 'WALLET_CREDIT',
  FREE_ITEM: 'FREE_ITEM',
} as const;

export const LOYALTY_REWARD_KIND_META: Record<string, { label: string; icon: string; blurb: string }> = {
  DISCOUNT_FLAT: { label: 'Money-off voucher', icon: 'Ticket', blurb: 'Single-use flat discount at checkout' },
  DISCOUNT_PERCENT: { label: 'Percent voucher', icon: 'BadgePercent', blurb: 'Single-use % off at checkout' },
  WALLET_CREDIT: { label: 'Wallet credit', icon: 'Wallet', blurb: 'Instant credit to the VELORIA wallet' },
  FREE_ITEM: { label: 'Free treat', icon: 'Gift', blurb: 'Claimed in-salon — fulfilled by the business' },
};
