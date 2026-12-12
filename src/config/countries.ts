// VELORIA — Country-Based Application Configuration (ported from project-web)

export interface CountryPaymentMethod {
  key: string;
  label: string;
  hint: string;
}

export interface CountryAddressField {
  key: 'line1' | 'line2' | 'area' | 'postcode';
  label: string;
  placeholder: string;
}

export interface CountryCity {
  label: string;
  lat: number;
  lng: number;
}

export interface CountryConfig {
  code: string;
  name: string;
  flag: string;
  currency: { code: string; symbol: string; locale: string };
  indianGrouping: boolean;
  phone: { dialCode: string; digits: number; example: string };
  timezone: string;
  locale: string;
  language?: string;
  timeFormat: '12h' | '24h';
  distanceUnit: 'km' | 'mi';
  address: { fields: CountryAddressField[]; postcodeRegex?: string; postcodeHint?: string; showPostcode: boolean };
  payments: CountryPaymentMethod[];
  gateways: string[];
  banks: string[];
  wallets: string[];
  tax: { label: string; rate: number };
  taxInclusive?: boolean;
  commissionRate?: number;
  minBookingAmount?: number;
  depositPct: number;
  cancellationPolicy?: string;
  refundPolicy?: string;
  invoicePrefix?: string;
  payoutCycle?: 'WEEKLY' | 'BIWEEKLY' | 'MONTHLY';
  registrationRules?: string[];
  serviceCategories?: string[];
  features?: Record<string, boolean>;
  notifyConfig?: Record<string, boolean>;
  cities: CountryCity[];
  defaultCity: string;
  active?: boolean;
  isDefault?: boolean;
  settlementCurrency?: string;
}

const IN: CountryConfig = {
  code: 'IN',
  name: 'India',
  flag: '🇮🇳',
  currency: { code: 'INR', symbol: '₹', locale: 'en-IN' },
  indianGrouping: true,
  phone: { dialCode: '+91', digits: 10, example: '98123 45001' },
  timezone: 'Asia/Kolkata',
  locale: 'en-IN',
  timeFormat: '12h',
  distanceUnit: 'km',
  address: {
    fields: [
      { key: 'line1', label: 'Flat / House no.', placeholder: 'B-1204, Versova Beach Residency' },
      { key: 'area', label: 'Area / Locality', placeholder: 'Andheri West' },
      { key: 'postcode', label: 'PIN code', placeholder: '400053' },
    ],
    postcodeRegex: '^[1-9][0-9]{5}$',
    postcodeHint: '6-digit PIN code',
    showPostcode: true,
  },
  payments: [
    { key: 'upi', label: 'UPI', hint: 'GPay · PhonePe · Paytm' },
    { key: 'card', label: 'Card', hint: 'Debit & credit cards' },
    { key: 'netbanking', label: 'NetBanking', hint: 'All major banks' },
    { key: 'wallet', label: 'Wallets', hint: 'Paytm · Amazon Pay' },
  ],
  gateways: ['Razorpay · simulated', 'UPI · simulated', 'WhatsApp Cloud · simulated', 'FCM push · simulated'],
  banks: ['HDFC Bank', 'ICICI Bank', 'State Bank of India', 'Axis Bank'],
  wallets: ['Paytm Wallet', 'Amazon Pay', 'PhonePe Wallet'],
  tax: { label: 'GST', rate: 0.18 },
  depositPct: 20,
  cities: [
    { label: 'Bandra West, Mumbai', lat: 19.0596, lng: 72.8295 },
    { label: 'Andheri West, Mumbai', lat: 19.1364, lng: 72.8296 },
    { label: 'Powai, Mumbai', lat: 19.1176, lng: 72.906 },
    { label: 'Lower Parel, Mumbai', lat: 18.996, lng: 72.8258 },
    { label: 'Colaba, Mumbai', lat: 18.9073, lng: 72.8176 },
    { label: 'Juhu, Mumbai', lat: 19.0983, lng: 72.8267 },
    { label: 'Mumbai', lat: 19.076, lng: 72.8777 },
    { label: 'New Delhi', lat: 28.6139, lng: 77.209 },
    { label: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
    { label: 'Hyderabad', lat: 17.385, lng: 78.4867 },
    { label: 'Pune', lat: 18.5204, lng: 73.8567 },
  ],
  defaultCity: 'Bandra West, Mumbai',
};

const AE: CountryConfig = {
  code: 'AE',
  name: 'United Arab Emirates',
  flag: '🇦🇪',
  currency: { code: 'AED', symbol: 'AED', locale: 'en-AE' },
  indianGrouping: false,
  phone: { dialCode: '+971', digits: 9, example: '50 123 4567' },
  timezone: 'Asia/Dubai',
  locale: 'en-AE',
  timeFormat: '12h',
  distanceUnit: 'km',
  address: {
    fields: [
      { key: 'line1', label: 'Building / Villa', placeholder: 'Marina Plaza, Tower 2' },
      { key: 'area', label: 'Area', placeholder: 'Dubai Marina' },
      { key: 'postcode', label: 'Makani No.', placeholder: 'Optional' },
    ],
    showPostcode: false,
  },
  payments: [
    { key: 'card', label: 'Card', hint: 'Visa · Mastercard · Amex' },
    { key: 'netbanking', label: 'Bank transfer', hint: 'Local bank transfer' },
    { key: 'wallet', label: 'Digital wallet', hint: 'Apple Pay · Google Pay' },
    { key: 'cash', label: 'Cash', hint: 'Pay at appointment' },
  ],
  gateways: ['Stripe · simulated', 'Apple Pay · simulated', 'Tabby · simulated'],
  banks: ['Emirates NBD', 'Abu Dhabi Commercial Bank', 'Mashreq Bank', 'First Abu Dhabi Bank'],
  wallets: ['Apple Pay', 'Google Pay', 'Tabby'],
  tax: { label: 'VAT', rate: 0.05 },
  depositPct: 25,
  cities: [
    { label: 'Dubai Marina, Dubai', lat: 25.0805, lng: 55.1403 },
    { label: 'Downtown Dubai', lat: 25.1972, lng: 55.2744 },
    { label: 'Jumeirah, Dubai', lat: 25.2285, lng: 55.253 },
    { label: 'Business Bay, Dubai', lat: 25.1857, lng: 55.2765 },
    { label: 'Al Barsha, Dubai', lat: 25.1064, lng: 55.2079 },
    { label: 'Abu Dhabi', lat: 24.4539, lng: 54.3773 },
    { label: 'Sharjah', lat: 25.3463, lng: 55.4209 },
  ],
  defaultCity: 'Downtown Dubai',
};

const GB: CountryConfig = {
  code: 'GB',
  name: 'United Kingdom',
  flag: '🇬🇧',
  currency: { code: 'GBP', symbol: '£', locale: 'en-GB' },
  indianGrouping: false,
  phone: { dialCode: '+44', digits: 10, example: '7400 123456' },
  timezone: 'Europe/London',
  locale: 'en-GB',
  timeFormat: '12h',
  distanceUnit: 'mi',
  address: {
    fields: [
      { key: 'line1', label: 'Address line 1', placeholder: '12 Charlotte Road' },
      { key: 'area', label: 'Town / City', placeholder: 'London' },
      { key: 'postcode', label: 'Postcode', placeholder: 'EC2A 3PT' },
    ],
    postcodeRegex: '^[A-Z]{1,2}[0-9][0-9A-Z]?\\s*[0-9][A-Z]{2}$',
    postcodeHint: 'UK postcode, e.g. EC2A 3PT',
    showPostcode: true,
  },
  payments: [
    { key: 'card', label: 'Card', hint: 'Visa · Mastercard · Amex' },
    { key: 'wallet', label: 'Digital wallet', hint: 'Apple Pay · Google Pay' },
    { key: 'netbanking', label: 'Bank transfer', hint: 'Faster Payments' },
    { key: 'cash', label: 'Cash', hint: 'Pay at appointment' },
  ],
  gateways: ['Stripe · simulated', 'Apple Pay · simulated', 'Clearpay · simulated'],
  banks: ['Barclays', 'HSBC', 'Lloyds Bank', 'Monzo'],
  wallets: ['Apple Pay', 'Google Pay', 'PayPal'],
  tax: { label: 'VAT', rate: 0.2 },
  depositPct: 20,
  cities: [
    { label: 'Shoreditch, London', lat: 51.5253, lng: -0.0782 },
    { label: 'Mayfair, London', lat: 51.5104, lng: -0.1487 },
    { label: 'Chelsea, London', lat: 51.4817, lng: -0.1809 },
    { label: 'Camden, London', lat: 51.549, lng: -0.1437 },
    { label: 'Manchester', lat: 53.4808, lng: -2.2426 },
    { label: 'Birmingham', lat: 52.4862, lng: -1.8904 },
  ],
  defaultCity: 'Shoreditch, London',
};

const STATIC_COUNTRIES: Record<string, CountryConfig> = { IN, AE, GB };
const REGISTRY: Record<string, CountryConfig> = { ...STATIC_COUNTRIES };

export const COUNTRIES: Record<string, CountryConfig> = REGISTRY;
export const DEFAULT_COUNTRY_CODE = 'IN';

function mergeConfig(base: CountryConfig, patch: Partial<CountryConfig> & { code: string }): CountryConfig {
  const out: CountryConfig = { ...base };
  for (const [k, v] of Object.entries(patch) as [keyof CountryConfig, unknown][]) {
    if (v === undefined || v === null) continue;
    (out as unknown as Record<string, unknown>)[k] = v;
  }
  out.code = patch.code.toUpperCase();
  return out;
}

export function hydrateCountries(list: Array<Partial<CountryConfig> & { code: string }>): CountryConfig[] {
  for (const c of list) {
    const code = c.code.toUpperCase();
    const base = REGISTRY[code] ?? STATIC_COUNTRIES[code];
    REGISTRY[code] = base ? mergeConfig(base, { ...c, code }) : ({ ...c, code } as CountryConfig);
  }
  return listActiveCountries();
}

export function defaultCountryCode(): string {
  const flagged = Object.values(REGISTRY).find((c) => c.isDefault && c.active !== false);
  if (flagged) return flagged.code;
  return DEFAULT_COUNTRY_CODE;
}

export function getCountry(code: string | null | undefined): CountryConfig {
  const c = REGISTRY[(code ?? '').toUpperCase()] ?? REGISTRY[DEFAULT_COUNTRY_CODE];
  return c ?? Object.values(REGISTRY)[0];
}

export function isSupportedCountry(code: string | null | undefined): boolean {
  return (code ?? '').toUpperCase() in REGISTRY;
}

export function isActiveCountry(code: string | null | undefined): boolean {
  const cfg = REGISTRY[(code ?? '').toUpperCase()];
  return !!cfg && cfg.active !== false;
}

export function listCountries(): CountryConfig[] {
  return Object.values(REGISTRY);
}

export function listActiveCountries(): CountryConfig[] {
  const all = Object.values(REGISTRY).filter((c) => c.active !== false);
  const def = defaultCountryCode();
  return [...all].sort((a, b) => {
    if (a.code === def) return -1;
    if (b.code === def) return 1;
    return a.code.localeCompare(b.code);
  });
}

const TZ_COUNTRY: Record<string, string> = {
  'Asia/Kolkata': 'IN',
  'Asia/Calcutta': 'IN',
  'Asia/Dubai': 'AE',
  'Asia/Muscat': 'AE',
  'Europe/London': 'GB',
  'Europe/Belfast': 'GB',
};

export function countryForTimezone(tz: string | null | undefined): string | null {
  if (!tz) return null;
  return TZ_COUNTRY[tz] ?? null;
}

export function nearestCountry(lat: number, lng: number): { code: string; city: CountryCity; distanceKm: number } | null {
  let best: { code: string; city: CountryCity; distanceKm: number } | null = null;
  for (const code of Object.keys(REGISTRY)) {
    for (const city of REGISTRY[code].cities) {
      const dLat = ((city.lat - lat) * Math.PI) / 180;
      const dLng = ((city.lng - lng) * Math.PI) / 180;
      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos((lat * Math.PI) / 180) * Math.cos((city.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
      const distanceKm = 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(a)));
      if (!best || distanceKm < best.distanceKm) best = { code, city, distanceKm };
    }
  }
  return best;
}

export function defaultOrigin(code: string | null | undefined): CountryCity {
  const cfg = getCountry(code);
  return cfg.cities.find((c) => c.label === cfg.defaultCity) ?? cfg.cities[0];
}

export function isValidNationalPhone(digits: string, cfg: CountryConfig): boolean {
  return new RegExp(`^[1-9][0-9]{${cfg.phone.digits - 1}}$`).test(digits);
}

export function isValidPostcode(value: string, cfg: CountryConfig): boolean {
  if (!cfg.address.showPostcode) return true;
  if (!cfg.address.postcodeRegex) return value.trim().length > 0;
  return new RegExp(cfg.address.postcodeRegex).test(value.trim().toUpperCase());
}

export function normalizePostcode(value: string, cfg: CountryConfig): string {
  return cfg.code === 'GB' ? value.trim().toUpperCase() : value.trim();
}

export function countryForPhone(e164: string | null | undefined): string | null {
  const p = String(e164 ?? '');
  const entries = Object.values(REGISTRY).sort((a, b) => b.phone.dialCode.length - a.phone.dialCode.length);
  for (const cfg of entries) {
    if (p.startsWith(cfg.phone.dialCode)) return cfg.code;
  }
  return null;
}
