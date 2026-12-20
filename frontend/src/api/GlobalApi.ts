// A typed "global API" layer with one shared fetch helper and several domain API classes.
// Everything resolves to a typed ApiResponse<T>. This talks to the real Spring Cloud Gateway
// (proxied at /api by Vite in dev) — the gateway authenticates, routes and rewrites the request
// to the downstream handlers.

import type { ApiResponse, Order, Account, UserDetails } from '../models/domain';

// In a real app this comes from the sign-in flow / token store. For the sample the gateway
// accepts a known dev token (see the backend's application-dev.yml).
const DEV_TOKEN = 'dev-token-123';

/**
 * The one place every request passes through — your `internalFetch<T>`. It adds the bearer token
 * and logs the call. The Angular replica puts this same cross-cutting logic in HttpClient
 * interceptors instead.
 */
async function internalFetch<T>(path: string, init?: RequestInit): Promise<ApiResponse<T>> {
  console.debug('[API]', init?.method ?? 'GET', path);
  const res = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${DEV_TOKEN}`,
      ...(init?.headers ?? {}),
    },
  });
  // The gateway always returns the ApiResponse envelope, even for errors (401/400/503).
  const body = (await res.json()) as ApiResponse<T>;
  if (!res.ok && body.success === undefined) {
    return { success: false, data: undefined as unknown as T, error: `HTTP ${res.status}` };
  }
  return body;
}

// ---- one class per domain (idiomatic: many small API classes) ------------------
export class OrdersApi {
  static list(): Promise<ApiResponse<Order[]>> {
    return internalFetch<Order[]>('/api/orders');
  }
  static approve(ids: string[]): Promise<ApiResponse<number>> {
    return internalFetch<number>('/api/orders/approve', {
      method: 'POST',
      body: JSON.stringify({ ids }),
    });
  }
}

export class AccountsApi {
  static list(): Promise<ApiResponse<Account[]>> {
    return internalFetch<Account[]>('/api/accounts');
  }
}

export class UserApi {
  static current(): Promise<ApiResponse<UserDetails>> {
    return internalFetch<UserDetails>('/api/user');
  }
}

/** Optional one-time init (the React `BaseApi.init()` called conditionally in main.tsx). */
export const BaseApi = {
  initialised: false,
  init() {
    if (this.initialised) return;
    this.initialised = true;
    console.debug('[API] BaseApi initialised');
  },
};
