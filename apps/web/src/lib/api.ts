import { API_PREFIX } from '@studentos/shared';

const apiBase = import.meta.env.VITE_API_BASE_URL ?? `http://localhost:4000${API_PREFIX}`;

/** Must match `DEMO_ACCESS_TOKEN` in demo/sampleAuth.ts (inline to avoid import cycles). */
const DEMO_ACCESS_TOKEN = 'demo-frontend-sample-token';

export type AuthUser = {
  id: string;
  email: string;
  displayName: string | null;
  emailVerified: boolean;
  timezone: string;
};

type ApiError = { error?: { code?: string; message?: string } };

function getCsrfFromDocument(): string | null {
  const match = document.cookie.match(/(?:^|; )csrf_token=([^;]*)/);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

function isDemoAccessToken(token: string | null | undefined): boolean {
  return token === DEMO_ACCESS_TOKEN;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { accessToken?: string | null; csrf?: boolean } = {},
): Promise<T> {
  // Sample viewer login: serve local stubs — never call the real API.
  if (isDemoAccessToken(options.accessToken)) {
    const { demoApiStub } = await import('../demo/demoApiStub');
    return demoApiStub(path, options) as T;
  }

  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (options.accessToken) {
    headers.set('Authorization', `Bearer ${options.accessToken}`);
  }
  if (options.csrf) {
    const csrf = getCsrfFromDocument();
    if (csrf) headers.set('X-CSRF-Token', csrf);
  }

  const res = await fetch(`${apiBase}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (!res.ok) {
    let body: ApiError = {};
    try {
      body = (await res.json()) as ApiError;
    } catch {
      /* ignore */
    }
    throw new Error(body.error?.message ?? `Request failed (${res.status})`);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}

export { apiBase };
