import type { Booking } from '../types/veloria';
import { fmtDate, fmtTime, inr } from './format';

export type ReminderScope = 'customer' | 'artist';
export type ReminderUrgency = 'now' | 'soon' | 'info';

export interface ReminderDef {
  key: string;
  label: string;
  sub: string;
}

export const LEAD_OPTIONS: { mins: number; label: string }[] = [
  { mins: 30, label: '30 min' },
  { mins: 60, label: '1 hour' },
  { mins: 120, label: '2 hours' },
  { mins: 1440, label: '1 day' },
];

export const CUSTOMER_FLAGS: ReminderDef[] = [
  { key: 'appointment', label: 'Appointment reminders', sub: 'Heads-up before your slot starts' },
  { key: 'payment', label: 'Payment reminders', sub: 'Deposits waiting to be paid' },
  { key: 'homeVisit', label: 'Home visit prep', sub: 'Doorstep service checklist & timing' },
  { key: 'reschedule', label: 'Reschedule offers', sub: 'When your artist proposes a new time' },
  { key: 'review', label: 'Review prompts', sub: 'Rate a visit after it wraps up' },
  { key: 'perks', label: 'Perks & offers', sub: 'Tier progress and salon nudges' },
];

export const ARTIST_FLAGS: ReminderDef[] = [
  { key: 'newRequests', label: 'New booking requests', sub: 'Pings when a customer requests a slot' },
  { key: 'expiry', label: 'Expiring requests', sub: 'Urgent nudge before a request lapses' },
  { key: 'payments', label: 'Payment follow-ups', sub: 'Approved bookings waiting on deposits' },
  { key: 'appointment', label: 'Upcoming appointments', sub: 'Starts-soon pings for your schedule' },
  { key: 'agenda', label: 'Daily agenda', sub: "Summary of today's bookings" },
  { key: 'homeVisit', label: 'Home visit travel', sub: 'Leave-on-time nudges for doorstep jobs' },
  { key: 'balance', label: 'Balance collection', sub: 'Collect dues on completed visits' },
  { key: 'payout', label: 'Payout summary', sub: 'Weekly earnings building up for payout' },
  { key: 'messages', label: 'Message alerts', sub: 'WhatsApp enquiries & webhook pings' },
];

export function reminderDefs(scope: ReminderScope): ReminderDef[] {
  return scope === 'customer' ? CUSTOMER_FLAGS : ARTIST_FLAGS;
}

export interface ReminderAction {
  label: string;
  kind: string;
}

export interface Reminder {
  id: string;
  scope: ReminderScope;
  type: string;
  flag: string;
  title: string;
  body: string;
  urgency: ReminderUrgency;
  dueLabel?: string;
  refId?: string | null;
  action: ReminderAction | null;
  sortAt: number;
}

function istNow(): { date: string; mins: number } {
  const n = new Date(Date.now() + 5.5 * 3600 * 1000);
  return {
    date: n.toISOString().slice(0, 10),
    mins: n.getUTCHours() * 60 + n.getUTCMinutes() + n.getUTCSeconds() / 60,
  };
}

function dayDiffFromToday(dateStr: string): number {
  const { date } = istNow();
  const a = Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10));
  const b = Date.UTC(+dateStr.slice(0, 4), +dateStr.slice(5, 7) - 1, +dateStr.slice(8, 10));
  return Math.round((b - a) / 86400000);
}

export function minsUntilIST(dateStr: string, timeStr: string): number {
  if (!dateStr || !timeStr) return Number.POSITIVE_INFINITY;
  const [h, m] = timeStr.split(':').map(Number);
  return dayDiffFromToday(dateStr) * 1440 + (h * 60 + (m || 0)) - istNow().mins;
}

export function minsUntilISO(iso?: string | null): number | null {
  if (!iso) return null;
  const ms = new Date(iso).getTime() - Date.now();
  return ms / 60000;
}

export function fmtIn(mins: number): string {
  const abs = Math.abs(Math.round(mins));
  if (abs < 1) return 'now';
  if (abs < 60) return `${abs} min`;
  if (abs < 1440) {
    const h = Math.floor(abs / 60);
    const m = abs % 60;
    return m ? `${h}h ${m}m` : `${h}h`;
  }
  const d = Math.round(abs / 1440);
  return `${d} day${d > 1 ? 's' : ''}`;
}

function dueIn(mins: number): string {
  return mins >= 0 ? `in ${fmtIn(mins)}` : `${fmtIn(mins)} ago`;
}

const balanceOf = (b: Booking) => Math.max(0, (b.quotedTotal ?? b.subtotal) - b.paidTotal);
const firstService = (b: Booking) => b.services[0]?.name ?? 'Appointment';
const placeOf = (b: Booking) =>
  b.mode === 'HOME' ? `home visit${b.addressNote ? ` — ${b.addressNote}` : ''}` : 'at the salon';

const PERK_TIERS = [
  { min: 3, name: 'Blush', perk: 'a free cuticle care upgrade' },
  { min: 6, name: 'Gold', perk: '10% off every 5th visit' },
  { min: 10, name: 'Platinum', perk: 'priority slots + free refills' },
] as const;

export function buildCustomerReminders(bookings: Booking[], flags: Record<string, boolean>, lead: number): Reminder[] {
  if (flags.master === false) return [];
  const on = (k: string) => flags[k] !== false;
  const out: Reminder[] = [];
  const artist = (b: Booking) => b.artist?.businessName ?? 'your artist';

  for (const b of bookings) {
    if (on('payment') && b.status === 'APPROVED_AWAITING_PAYMENT') {
      const due = Math.max(0, b.depositAmount - b.paidTotal);
      if (due > 0) {
        const left = minsUntilISO(b.expiresAt);
        if (left === null || left > 0) {
          const apptIn = minsUntilIST(b.date, b.time);
          out.push({
            id: `c:PAY_DUE:${b.id}`,
            scope: 'customer',
            type: 'PAY_DUE',
            flag: 'payment',
            title: `Deposit due — ${artist(b)}`,
            body: `Pay ${inr(due)} to confirm ${firstService(b)} on ${fmtDate(b.date)} at ${fmtTime(b.time)} (${placeOf(b)}). Your slot stays reserved until payment.`,
            urgency: (left !== null && left <= 90) || apptIn <= 1440 ? 'now' : 'soon',
            dueLabel: left !== null ? `slot held for ${fmtIn(left)}` : 'slot on hold',
            refId: b.id,
            action: { label: `Pay ${inr(due)}`, kind: 'pay' },
            sortAt: left ?? 60,
          });
        }
      }
    }

    if (on('appointment') && (b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS')) {
      const mins = minsUntilIST(b.date, b.time);
      if (mins >= -b.durationMin && mins <= lead) {
        out.push({
          id: `c:APPT:${b.id}`,
          scope: 'customer',
          type: 'APPT',
          flag: 'appointment',
          title: `Up next — ${artist(b)}`,
          body: `${firstService(b)} ${placeOf(b)}. ${mins <= 0 ? 'Your appointment is underway — enjoy!' : `Get comfy, it starts ${dueIn(mins)}.`}`,
          urgency: mins <= 60 ? 'now' : 'soon',
          dueLabel: mins <= 0 ? 'in progress' : `starts ${dueIn(mins)}`,
          refId: b.id,
          action: { label: 'View booking', kind: 'bookings' },
          sortAt: Math.max(0, mins),
        });
      } else if (mins > lead && mins <= 720 && b.status === 'CONFIRMED') {
        out.push({
          id: `c:APPT:${b.id}`,
          scope: 'customer',
          type: 'APPT',
          flag: 'appointment',
          title: `Later today — ${artist(b)}`,
          body: `${firstService(b)} ${placeOf(b)} at ${fmtTime(b.time)}.`,
          urgency: 'info',
          dueLabel: `today · ${fmtTime(b.time)}`,
          refId: b.id,
          action: { label: 'View booking', kind: 'bookings' },
          sortAt: mins,
        });
      } else if (mins > 1320 && mins <= 1680 && b.status === 'CONFIRMED') {
        out.push({
          id: `c:APPT:${b.id}`,
          scope: 'customer',
          type: 'APPT',
          flag: 'appointment',
          title: `Tomorrow — ${artist(b)}`,
          body: `${firstService(b)} ${placeOf(b)} tomorrow at ${fmtTime(b.time)}.`,
          urgency: 'info',
          dueLabel: `tomorrow · ${fmtTime(b.time)}`,
          refId: b.id,
          action: { label: 'View booking', kind: 'bookings' },
          sortAt: mins,
        });
      }
    }

    if (on('homeVisit') && b.mode === 'HOME' && (b.status === 'CONFIRMED' || b.status === 'APPROVED_AWAITING_PAYMENT')) {
      const mins = minsUntilIST(b.date, b.time);
      if (mins > -b.durationMin && mins <= 2880) {
        out.push({
          id: `c:HOME_PREP:${b.id}`,
          scope: 'customer',
          type: 'HOME_PREP',
          flag: 'homeVisit',
          title: `Home visit prep — ${artist(b)}`,
          body: `${mins <= 720 ? 'Today' : fmtDate(b.date)} at ${fmtTime(b.time)}: keep ${inr(balanceOf(b))} balance ready.`,
          urgency: mins <= 720 ? 'soon' : 'info',
          dueLabel: mins <= 720 ? `today · ${fmtTime(b.time)}` : dueIn(mins),
          refId: b.id,
          action: { label: 'Visit details', kind: 'bookings' },
          sortAt: Math.max(0, mins),
        });
      }
    }

    if (on('reschedule') && b.status === 'PENDING_APPROVAL' && b.proposedDate && b.proposedTime) {
      out.push({
        id: `c:RESCHEDULE:${b.id}`,
        scope: 'customer',
        type: 'RESCHEDULE',
        flag: 'reschedule',
        title: `New time proposed — ${artist(b)}`,
        body: `Your artist suggested ${fmtDate(b.proposedDate)} · ${fmtTime(b.proposedTime)} instead of ${fmtTime(b.time)}.`,
        urgency: 'now',
        dueLabel: 'needs your OK',
        refId: b.id,
        action: { label: 'Review time', kind: 'bookings' },
        sortAt: 0,
      });
    }

    if (on('review') && b.status === 'COMPLETED' && b.completedAt) {
      const since = -minsUntilISO(b.completedAt)!;
      if (since >= 0 && since <= 5760) {
        out.push({
          id: `c:REVIEW:${b.id}`,
          scope: 'customer',
          type: 'REVIEW',
          flag: 'review',
          title: `How was ${artist(b)}?`,
          body: `Rate your ${firstService(b)}.`,
          urgency: 'info',
          dueLabel: dueIn(-since),
          refId: b.id,
          action: { label: 'Rate now', kind: 'bookings' },
          sortAt: since,
        });
      }
    }
  }

  if (on('perks')) {
    const completed = bookings.filter((b) => b.status === 'COMPLETED').length;
    const next = PERK_TIERS.find((t) => completed < t.min);
    if (next) {
      const left = next.min - completed;
      out.push({
        id: 'c:PERKS',
        scope: 'customer',
        type: 'PERKS',
        flag: 'perks',
        title: `${left} visit${left > 1 ? 's' : ''} from ${next.name} tier`,
        body: `${next.name} unlocks ${next.perk}.`,
        urgency: 'info',
        action: { label: 'Explore artists', kind: 'discover' },
        sortAt: 1e9,
      });
    }
  }

  return sortReminders(out);
}

export function buildArtistReminders(bookings: Booking[], flags: Record<string, boolean>, lead: number): Reminder[] {
  if (flags.master === false) return [];
  const on = (k: string) => flags[k] !== false;
  const out: Reminder[] = [];
  const today = istNow().date;

  for (const b of bookings) {
    if (on('newRequests') && b.status === 'PENDING_APPROVAL') {
      const left = minsUntilISO(b.expiresAt);
      const expiring = on('expiry') && left !== null && left > 0 && left <= 120;
      out.push({
        id: expiring ? `a:REQ_EXP:${b.id}` : `a:REQ:${b.id}`,
        scope: 'artist',
        type: expiring ? 'REQ_EXPIRY' : 'REQ',
        flag: expiring ? 'expiry' : 'newRequests',
        title: expiring ? `Request expires ${dueIn(left!)} — ${b.customerName}` : `New request — ${b.customerName}`,
        body: `${firstService(b)} · ${fmtDate(b.date)} at ${fmtTime(b.time)} · ${placeOf(b)}.`,
        urgency: expiring ? 'now' : 'soon',
        dueLabel: left !== null ? `expires ${dueIn(left)}` : undefined,
        refId: b.id,
        action: { label: 'Review request', kind: 'requests' },
        sortAt: left ?? minsUntilIST(b.date, b.time),
      });
    }

    if (on('payments') && b.status === 'APPROVED_AWAITING_PAYMENT') {
      const left = minsUntilISO(b.expiresAt);
      if (left === null || left > 0) {
        out.push({
          id: `a:PAY_WAIT:${b.id}`,
          scope: 'artist',
          type: 'PAY_WAIT',
          flag: 'payments',
          title: `Awaiting deposit — ${b.customerName}`,
          body: `${inr(Math.max(0, b.depositAmount - b.paidTotal))} deposit pending for ${fmtDate(b.date)} at ${fmtTime(b.time)}.`,
          urgency: left !== null && left <= 120 ? 'now' : 'soon',
          dueLabel: left !== null ? `hold ends ${dueIn(left)}` : 'on hold',
          refId: b.id,
          action: { label: 'Follow up', kind: 'payments' },
          sortAt: left ?? 120,
        });
      }
    }

    if (on('appointment') && (b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS')) {
      const mins = minsUntilIST(b.date, b.time);
      if (mins >= -b.durationMin && mins <= lead) {
        out.push({
          id: `a:NEXT_UP:${b.id}`,
          scope: 'artist',
          type: 'NEXT_UP',
          flag: 'appointment',
          title: mins <= 0 ? `In chair now — ${b.customerName}` : `Starts ${dueIn(mins)} — ${b.customerName}`,
          body: `${firstService(b)} (${placeOf(b)}).`,
          urgency: mins <= 60 ? 'now' : 'soon',
          dueLabel: mins <= 0 ? 'in progress' : `starts ${dueIn(mins)}`,
          refId: b.id,
          action: { label: 'Open schedule', kind: 'schedule' },
          sortAt: Math.max(0, mins),
        });
      }
    }

    if (on('homeVisit') && b.mode === 'HOME' && (b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS')) {
      const mins = minsUntilIST(b.date, b.time);
      if (mins > lead && mins <= 300) {
        out.push({
          id: `a:HOME_ROUTE:${b.id}`,
          scope: 'artist',
          type: 'HOME_ROUTE',
          flag: 'homeVisit',
          title: `Home visit ${dueIn(mins)} — ${b.customerName}`,
          body: `Doorstep job at ${fmtTime(b.time)} (${b.addressNote ?? b.customer?.area ?? 'on file'}).`,
          urgency: mins <= 180 ? 'soon' : 'info',
          dueLabel: `${fmtTime(b.time)} · ${b.customer?.area ?? 'home visit'}`,
          refId: b.id,
          action: { label: 'View calendar', kind: 'calendar' },
          sortAt: mins,
        });
      }
    }

    if (on('balance') && b.status === 'COMPLETED' && balanceOf(b) > 0 && b.completedAt) {
      const since = -minsUntilISO(b.completedAt)!;
      if (since >= 0 && since <= 10080) {
        out.push({
          id: `a:BALANCE:${b.id}`,
          scope: 'artist',
          type: 'BALANCE',
          flag: 'balance',
          title: `Collect balance — ${b.customerName}`,
          body: `${inr(balanceOf(b))} still due on ${b.ref} (${firstService(b)}).`,
          urgency: 'info',
          dueLabel: `completed ${dueIn(-since)}`,
          refId: b.id,
          action: { label: 'View visit', kind: 'done' },
          sortAt: since,
        });
      }
    }
  }

  if (on('agenda')) {
    const todays = bookings
      .filter((b) => b.date === today && (b.status === 'CONFIRMED' || b.status === 'IN_PROGRESS'))
      .sort((a, b) => a.time.localeCompare(b.time));
    if (todays.length > 0) {
      const first = todays[0];
      out.push({
        id: 'a:AGENDA',
        scope: 'artist',
        type: 'AGENDA',
        flag: 'agenda',
        title: `Today: ${todays.length} appointment${todays.length > 1 ? 's' : ''}`,
        body: `First up ${fmtTime(first.time)} — ${first.customerName} (${firstService(first)}).`,
        urgency: 'info',
        dueLabel: `first at ${fmtTime(first.time)}`,
        action: { label: 'View calendar', kind: 'calendar' },
        sortAt: 9e8,
      });
    }
  }

  if (on('payout')) {
    const week = bookings.filter((b) => {
      if (b.status !== 'COMPLETED' || !b.completedAt) return false;
      const since = -minsUntilISO(b.completedAt)!;
      return since >= 0 && since <= 10080;
    });
    if (week.length > 0) {
      const net = week.reduce((acc, b) => acc + ((b.quotedTotal ?? b.subtotal) - b.commission), 0);
      out.push({
        id: 'a:PAYOUT',
        scope: 'artist',
        type: 'PAYOUT',
        flag: 'payout',
        title: 'Payout building up',
        body: `${inr(net)} net from ${week.length} completed visit${week.length > 1 ? 's' : ''} this week.`,
        urgency: 'info',
        action: { label: 'See earnings', kind: 'earnings' },
        sortAt: 9.5e8,
      });
    }
  }

  return sortReminders(out);
}

const URGENCY_ORDER: Record<ReminderUrgency, number> = { now: 0, soon: 1, info: 2 };

export function sortReminders(list: Reminder[]): Reminder[] {
  return [...list].sort((a, b) => {
    const u = URGENCY_ORDER[a.urgency] - URGENCY_ORDER[b.urgency];
    if (u !== 0) return u;
    return a.sortAt - b.sortAt;
  });
}

export function groupReminders(list: Reminder[]): { key: ReminderUrgency; label: string; items: Reminder[] }[] {
  const labels: Record<ReminderUrgency, string> = {
    now: 'Needs action',
    soon: 'Coming up',
    info: 'Good to know',
  };
  return (['now', 'soon', 'info'] as ReminderUrgency[])
    .map((key) => ({ key, label: labels[key], items: list.filter((r) => r.urgency === key) }))
    .filter((g) => g.items.length > 0);
}
