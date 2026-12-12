// Typed HTTP & Multipart client for project-web (/api/veloria/*)
import { mobileEnv } from '../config/env';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

let authToken: string | null = null;
const unauthorizedListeners = new Set<() => void>();

export function setAuthToken(token: string | null): void {
  authToken = token && token.length >= 32 ? token : null;
}

export function getAuthToken(): string | null {
  return authToken;
}

export function onUnauthorized(listener: () => void): () => void {
  unauthorizedListeners.add(listener);
  return () => {
    unauthorizedListeners.delete(listener);
  };
}

function notifyUnauthorized(): void {
  for (const fn of unauthorizedListeners) {
    try {
      fn();
    } catch {
      /* listener isolation */
    }
  }
}

export function buildApiUrl(path: string, baseUrl: string = mobileEnv.apiUrl): string {
  const base = baseUrl.replace(/\/+$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}/api/veloria${cleanPath}`;
}

export function resolveMediaUrl(url: string | null | undefined, baseUrl: string = mobileEnv.apiUrl): string | null {
  if (!url) return null;
  if (/^https?:\/\//i.test(url) || url.startsWith('data:') || url.startsWith('file:')) {
    return url;
  }
  const base = baseUrl.replace(/\/+$/, '');
  const clean = url.startsWith('/') ? url : `/${url}`;
  return `${base}${clean}`;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (authToken) headers.Authorization = `Bearer ${authToken}`;
  const res = await fetch(buildApiUrl(path), {
    ...init,
    headers: { ...headers, ...(init?.headers as Record<string, string> | undefined) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) notifyUnauthorized();
    throw new ApiError((data as { error?: string }).error || 'Something went wrong', res.status);
  }
  return data as T;
}

export interface UploadResult {
  url: string;
  kind: string;
  width: number | null;
  height: number | null;
  bytes: number;
}

export async function uploadImage(
  fileUri: string,
  kind: 'avatar' | 'cover' | 'portfolio' | 'service' | 'product' | 'chat' | 'consultation' = 'portfolio',
): Promise<UploadResult> {
  const filename = fileUri.split('/').pop()?.split('?')[0] || `upload-${Date.now()}.jpg`;
  const ext = filename.split('.').pop()?.toLowerCase();
  const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';

  const formData = new FormData();
  formData.append('file', {
    uri: fileUri,
    name: filename,
    type: mime,
  } as unknown as Blob);

  const headers: Record<string, string> = {};
  if (authToken) headers.Authorization = `Bearer ${authToken}`;

  const res = await fetch(buildApiUrl(`/uploads?kind=${encodeURIComponent(kind)}`), {
    method: 'POST',
    headers,
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) notifyUnauthorized();
    throw new ApiError((data as { error?: string }).error || 'Upload failed — please retry', res.status);
  }
  return data as UploadResult;
}

export const api = {
  get: <T,>(path: string) => request<T>(path),
  post: <T,>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body !== undefined ? JSON.stringify(body) : undefined }),
  patch: <T,>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: body !== undefined ? JSON.stringify(body) : undefined }),
  put: <T,>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PUT', body: body !== undefined ? JSON.stringify(body) : undefined }),
  del: <T,>(path: string) => request<T>(path, { method: 'DELETE' }),
  uploadImage,
};
