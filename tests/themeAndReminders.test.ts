import { describe, expect, test } from 'bun:test';
import { getPalette, PALETTES, PALETTE_IDS } from '../src/config/theme';
import { tFor } from '../src/services/i18n';
import { buildCustomerReminders } from '../src/services/reminders';
import type { Booking } from '../src/types/veloria';

describe('theme palettes, i18n, and reminders', () => {
  test('all 8 theme palettes have complete light and dark tokens', () => {
    expect(PALETTE_IDS).toHaveLength(8);
    expect(PALETTES).toHaveLength(8);
    for (const id of PALETTE_IDS) {
      const p = getPalette(id);
      expect(p.light.bg).toBeTruthy();
      expect(p.dark.bg).toBeTruthy();
      expect(p.light.primary).toBeTruthy();
      expect(p.dark.primary).toBeTruthy();
    }
  });

  test('i18n translates Hindi and Marathi keys and falls back to English', () => {
    const tHi = tFor('hi');
    const tMr = tFor('mr');
    expect(tHi('Home')).toBe('होम');
    expect(tMr('Bookings')).toBe('बुकिंग');
    expect(tHi('Unmapped String')).toBe('Unmapped String');
  });

  test('buildCustomerReminders derives deposit-due reminders when flag enabled', () => {
    const futureExpiry = new Date(Date.now() + 45 * 60000).toISOString();
    const mockBooking: Booking = {
      id: 'bk1',
      ref: 'VLR-101',
      customerId: 'c1',
      artistId: 'a1',
      status: 'APPROVED_AWAITING_PAYMENT',
      source: 'MOBILE_APP',
      mode: 'SALON',
      homeCharge: 0,
      date: '2099-01-01',
      time: '14:00',
      durationMin: 60,
      customerName: 'Ananya',
      customerPhone: '+919812345001',
      subtotal: 1200,
      currency: 'INR',
      taxLabel: 'GST',
      taxAmount: 216,
      depositAmount: 400,
      paidTotal: 0,
      commission: 120,
      paymentStatus: 'UNPAID',
      payPolicy: 'DEPOSIT',
      expiresAt: futureExpiry,
      createdAt: new Date().toISOString(),
      services: [{ name: 'Gel Manicure', price: 1200, durationMin: 60 }],
      artist: {
        id: 'a1',
        businessName: 'Luxe Studio',
        name: 'Meera',
        bio: '',
        area: 'Bandra West',
        city: 'Mumbai',
        rating: 4.9,
        reviewCount: 40,
        startingPrice: 799,
        popularService: 'Gel Manicure',
        experienceYears: 5,
        isStudio: true,
        homeService: false,
        salonService: true,
        homeServiceCharge: 0,
        featured: true,
        status: 'APPROVED',
        categoryKeys: ['gel_manicure'],
      },
    };
    const enabled = buildCustomerReminders([mockBooking], { payment: true }, 120);
    expect(enabled.some((r) => r.type === 'PAY_DUE' && r.refId === 'bk1')).toBe(true);

    const muted = buildCustomerReminders([mockBooking], { master: false }, 120);
    expect(muted).toHaveLength(0);
  });
});
