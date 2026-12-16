import { afterEach, describe, expect, test } from 'bun:test';
import { useAuthStore, useUiStore } from '../src/store';
import { getAuthToken, setAuthToken } from '../src/services/apiClient';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  setAuthToken(null);
});

describe('Zustand stores and auth state', () => {
  test('uiStore switches theme mode, palette, intro onboarding flag, toasts, and heads-up push gating', () => {
    const ui = useUiStore.getState();
    expect(ui.introSeen).toBe(false);
    ui.setIntroSeen(true);
    expect(useUiStore.getState().introSeen).toBe(true);
    ui.setIntroSeen(false);
    expect(useUiStore.getState().introSeen).toBe(false);

    ui.setThemeMode('dark');
    ui.setPalette('noir');
    expect(useUiStore.getState().themeMode).toBe('dark');
    expect(useUiStore.getState().palette).toBe('noir');

    const muted = ui.pushFire(
      { app: 'customer', title: 'Test', body: 'Body', icon: 'bell-ring', flag: 'payment' },
      { pushEnabled: false },
    );
    expect(muted).toBe(false);

    const fired = ui.pushFire(
      { app: 'customer', dedupeId: 'test-push-1', title: 'Approved', body: 'Pay deposit', icon: 'wallet', flag: 'payment' },
      { pushEnabled: true, reminderFlags: { payment: true } },
    );
    expect(fired).toBe(true);
    expect(useUiStore.getState().pushes.some((p) => p.id === 'test-push-1')).toBe(true);
    ui.pushDismiss('test-push-1');
  });

  test('authStore verify stores bearer token and hydrates customer session', async () => {
    const fakeToken = 'v'.repeat(40);
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          user: { id: 'u1', name: 'Ananya', phone: '+919812345001', email: null, role: 'CUSTOMER', avatarUrl: null },
          customer: { customerId: 'c1', area: 'Bandra West', country: 'IN' },
          artist: null,
          sessionToken: fakeToken,
          isNew: true,
        }),
        { status: 200 },
      )) as unknown as typeof fetch;

    const auth = useAuthStore.getState();
    auth.capturePendingReferral('ref99', 'LINK', 'test');
    expect(useAuthStore.getState().pendingReferral?.code).toBe('REF99');

    const res = await auth.authVerify({
      channel: 'sms',
      phone: '+919812345001',
      otp: '123456',
      role: 'CUSTOMER',
      regCountry: 'IN',
    });

    expect(res.isNew).toBe(true);
    expect(useAuthStore.getState().status).toBe('authed');
    expect(useAuthStore.getState().mode).toBe('customer');
    expect(useAuthStore.getState().customerSession?.customerId).toBe('c1');
    expect(useAuthStore.getState().pendingReferral).toBeNull();
    expect(getAuthToken()).toBe(fakeToken);

    await useAuthStore.getState().logoutAll();
    expect(useAuthStore.getState().status).toBe('anon');
    expect(getAuthToken()).toBeNull();
  });
});
