import { BOOKING_STATUS_HEX, statusLabel, type StatusTone } from '../config/constants';
import { getCountry, type CountryConfig } from '../config/countries';

let ACTIVE: CountryConfig = getCountry(null);

export function setActiveCountry(code: string | null | undefined): void {
  ACTIVE = getCountry(code);
}

export function activeCountry(): CountryConfig {
  return ACTIVE;
}

export const inr = (n: number): string => money(n);

export const money = (n: number, cfg: CountryConfig = ACTIVE): string => {
  const rounded = Math.round(n);
  const str = cfg.indianGrouping
    ? rounded.toLocaleString('en-IN')
    : rounded.toLocaleString(cfg.currency.locale);
  return `${cfg.currency.symbol}${str}`;
};

export const inrShort = (n: number): string => moneyShort(n);

export const moneyShort = (n: number, cfg: CountryConfig = ACTIVE): string => {
  const sym = cfg.currency.symbol;
  const fmt = (v: number, unit: string) => `${sym}${v.toFixed(1).replace(/\.0$/, '')}${unit}`;
  if (cfg.indianGrouping) {
    if (n >= 100000) return fmt(n / 100000, 'L');
    if (n >= 1000) return fmt(n / 1000, 'k');
  } else {
    if (n >= 1000000) return fmt(n / 1000000, 'M');
    if (n >= 1000) return fmt(n / 1000, 'k');
  }
  return `${sym}${Math.round(n)}`;
};

function parseDate(dateStr: string): Date {
  return dateStr.length > 10 || dateStr.includes('T') ? new Date(dateStr) : new Date(dateStr + 'T00:00:00');
}

export function fmtDate(dateStr: string, opts?: { long?: boolean }): string {
  if (!dateStr) return '';
  const d = parseDate(dateStr);
  return d.toLocaleDateString(ACTIVE.locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    ...(opts?.long ? { year: 'numeric' } : {}),
  });
}

export function fmtDateLong(dateStr: string): string {
  if (!dateStr) return '';
  const d = parseDate(dateStr);
  return d.toLocaleDateString(ACTIVE.locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function fmtTime(t: string): string {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  const mm = String(m ?? 0).padStart(2, '0');
  if (ACTIVE.timeFormat === '24h') return `${String(h).padStart(2, '0')}:${mm}`;
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${mm} ${ampm}`;
}

export function timeAgo(iso: string | Date): string {
  const then = typeof iso === 'string' ? new Date(iso).getTime() : iso.getTime();
  const diff = Date.now() - then;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(then).toLocaleDateString(ACTIVE.locale, { day: 'numeric', month: 'short' });
}

export const statusText = (s: string) => statusLabel(s);

export function statusToneHex(s: string): StatusTone {
  return BOOKING_STATUS_HEX[s] ?? { bg: '#F5F5F4', text: '#57534E', dot: '#A8A29E' };
}

function zonedParts(tz: string): { dateStr: string; timeStr: string; minutes: number } {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = Object.fromEntries(fmt.formatToParts(new Date()).map((p) => [p.type, p.value]));
  const dateStr = `${parts.year}-${parts.month}-${parts.day}`;
  const hour = parts.hour === '24' ? '00' : parts.hour;
  const timeStr = `${hour}:${parts.minute}`;
  return { dateStr, timeStr, minutes: Number(hour) * 60 + Number(parts.minute) };
}

export function istClock(): { time: string; dateStr: string } {
  const { timeStr, dateStr } = zonedParts(ACTIVE.timezone);
  return { time: timeStr, dateStr };
}

export function todayStr(): string {
  return zonedParts(ACTIVE.timezone).dateStr;
}

export function addDaysStr(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const sourceLabel = (s: string): string =>
  s === 'MOBILE_APP' ? 'Mobile App' : s === 'WHATSAPP' ? 'WhatsApp' : s === 'ARTIST_MANUAL' ? 'Manual' : s === 'ADMIN_CREATED' ? 'Admin' : s;

export const initials = (name: string): string =>
  (name || 'V')
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export function addressTitle(a: { label: string; customLabel: string | null }): string {
  if (a.label === 'CUSTOM') return a.customLabel?.trim() || 'Other';
  if (a.label === 'HOME') return 'Home';
  if (a.label === 'WORK') return 'Work';
  return 'Other';
}

export function addressShortLine(a: { line1: string; line2?: string | null; area?: string; city?: string }): string {
  const tail = [a.area, a.city].filter((x) => x && x.trim()).join(', ');
  return tail ? `${a.line1} · ${tail}` : a.line1;
}

export function addressFullLine(a: {
  line1: string;
  line2?: string | null;
  landmark?: string | null;
  area?: string;
  city?: string;
  postcode?: string | null;
}): string {
  return [a.line1, a.line2, a.landmark, a.area, a.city, a.postcode].filter((x) => x && String(x).trim()).join(', ');
}
