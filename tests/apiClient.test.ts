import { afterEach, describe, expect, test } from 'bun:test';
import {
  api,
  ApiError,
  buildApiUrl,
  getAuthToken,
  onUnauthorized,
  resolveMediaUrl,
  setAuthToken,
} from '../src/services/apiClient';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  setAuthToken(null);
});

describe('apiClient helpers', () => {
  test('buildApiUrl normalizes base URL and API path', () => {
    expect(buildApiUrl('/auth', 'http://localhost:3000/')).toBe('http://localhost:3000/api/veloria/auth');
    expect(buildApiUrl('bookings', 'https://veloria.app')).toBe('https://veloria.app/api/veloria/bookings');
  });

  test('resolveMediaUrl prepends API host only for relative paths', () => {
    expect(resolveMediaUrl(null, 'http://localhost:3000')).toBeNull();
    expect(resolveMediaUrl('/uploads/look.webp', 'http://localhost:3000')).toBe('http://localhost:3000/uploads/look.webp');
    expect(resolveMediaUrl('https://cdn.veloria.app/a.png', 'http://localhost:3000')).toBe('https://cdn.veloria.app/a.png');
    expect(resolveMediaUrl('file:///tmp/photo.jpg', 'http://localhost:3000')).toBe('file:///tmp/photo.jpg');
  });

  test('setAuthToken rejects short tokens and injects Authorization Bearer header', async () => {
    setAuthToken('too-short');
    expect(getAuthToken()).toBeNull();

    const validToken = 'a'.repeat(40);
    setAuthToken(validToken);
    expect(getAuthToken()).toBe(validToken);

    let capturedAuth: string | undefined;
    globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
      capturedAuth = (init?.headers as Record<string, string>)?.Authorization;
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }) as unknown as typeof fetch;

    const res = await api.get<{ ok: boolean }>('/bootstrap');
    expect(res.ok).toBe(true);
    expect(capturedAuth).toBe(`Bearer ${validToken}`);
  });

  test('401 responses notify unauthorized listeners and throw ApiError', async () => {
    let notified = 0;
    const unsub = onUnauthorized(() => {
      notified += 1;
    });
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ error: 'Please sign in' }), { status: 401 })) as unknown as typeof fetch;

    let caught: unknown;
    try {
      await api.get('/me');
    } catch (err) {
      caught = err;
    } finally {
      unsub();
    }
    expect(caught).toBeInstanceOf(ApiError);
    expect((caught as ApiError).status).toBe(401);
    expect(notified).toBe(1);
  });
});
