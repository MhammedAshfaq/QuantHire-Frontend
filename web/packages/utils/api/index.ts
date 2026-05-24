import { API_CONFIG, AUTH_CONFIG } from '@coe/config/constants';

// ---------------------------------------------------------------------------
// Error types
// ---------------------------------------------------------------------------

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;

    // Maintain proper prototype chain when targeting ES5+
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

export class NetworkError extends Error {
  public readonly originalError: Error;

  constructor(message: string, originalError: Error) {
    super(message);
    this.name = 'NetworkError';
    this.originalError = originalError;

    Object.setPrototypeOf(this, NetworkError.prototype);
  }
}

// ---------------------------------------------------------------------------
// Interceptor types & storage
// ---------------------------------------------------------------------------

export type RequestInterceptor = (
  endpoint: string,
  init: RequestInit,
) => { endpoint: string; init: RequestInit } | Promise<{ endpoint: string; init: RequestInit }>;

export type ResponseInterceptor = (
  response: Response,
  endpoint: string,
  init: RequestInit,
) => Response | Promise<Response>;

const requestInterceptors: RequestInterceptor[] = [];
const responseInterceptors: ResponseInterceptor[] = [];

export function addRequestInterceptor(interceptor: RequestInterceptor): void {
  requestInterceptors.push(interceptor);
}

export function addResponseInterceptor(interceptor: ResponseInterceptor): void {
  responseInterceptors.push(interceptor);
}

// ---------------------------------------------------------------------------
// SSR-safe storage helpers
// ---------------------------------------------------------------------------

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getStoredTenantId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(AUTH_CONFIG.TENANT_ID_KEY);
  } catch {
    return null;
  }
}

function getStoredRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(AUTH_CONFIG.REFRESH_TOKEN_KEY);
  } catch {
    return null;
  }
}

function setStoredToken(accessToken: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(AUTH_CONFIG.TOKEN_KEY, accessToken);
  } catch {
    /* noop */
  }
}

function setStoredRefreshToken(refreshToken: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(AUTH_CONFIG.REFRESH_TOKEN_KEY, refreshToken);
  } catch {
    /* noop */
  }
}

function clearStoredTokens(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(AUTH_CONFIG.TOKEN_KEY);
    localStorage.removeItem(AUTH_CONFIG.REFRESH_TOKEN_KEY);
  } catch {
    /* noop */
  }
}

// ---------------------------------------------------------------------------
// API client options
// ---------------------------------------------------------------------------

export interface ApiClientOptions extends Omit<RequestInit, 'body'> {
  /** Request body — serialized as JSON by default */
  body?: unknown;
  /** Override the default timeout (ms). Default comes from API_CONFIG.TIMEOUT */
  timeout?: number;
  /** Additional headers merged with defaults */
  headers?: Record<string, string>;
  /** Skips attaching the Bearer token when true */
  skipAuth?: boolean;
  /** Skips attaching the X-Tenant-Id header when true */
  skipTenant?: boolean;
}

interface TokenRefreshResponse {
  accessToken: string;
  refreshToken: string;
}

// Track in-flight refresh to avoid concurrent refresh calls
let refreshPromise: Promise<boolean> | null = null;

/**
 * Attempt to refresh the access token using the stored refresh token.
 * Returns `true` when the refresh succeeded, or `false` otherwise.
 */
async function attemptTokenRefresh(): Promise<boolean> {
  const refreshToken = getStoredRefreshToken();
  if (!refreshToken) return false;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT);

    const response = await fetch(`${API_CONFIG.BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      clearStoredTokens();
      return false;
    }

    const data: TokenRefreshResponse = await response.json();
    setStoredToken(data.accessToken);
    setStoredRefreshToken(data.refreshToken);
    return true;
  } catch {
    clearStoredTokens();
    return false;
  }
}

/**
 * Ensures we only run ONE refresh at a time by returning the shared promise.
 */
function refreshTokenOnce(): Promise<boolean> {
  if (!refreshPromise) {
    refreshPromise = attemptTokenRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

// ---------------------------------------------------------------------------
// Core API client
// ---------------------------------------------------------------------------

/**
 * Central API client for all COE applications.
 *
 * Features:
 * - Auto-attaches `Authorization: Bearer ...` and `X-Tenant-Id` headers
 * - Request / response interceptor pipelines
 * - AbortController-based timeout
 * - 401 → refresh-token → retry flow (one attempt)
 * - Structured error parsing into `ApiError` / `NetworkError`
 *
 * @example
 * ```ts
 * const data = await apiClient<User>('/users/me');
 * ```
 */
export async function apiClient<T = unknown>(
  endpoint: string,
  options: ApiClientOptions = {},
): Promise<T> {
  const {
    body,
    timeout = API_CONFIG.TIMEOUT,
    headers: extraHeaders = {},
    skipAuth = false,
    skipTenant = false,
    ...restInit
  } = options;

  // --------------- Build init object ------------------

  const initHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...extraHeaders,
  };

  const token = getStoredToken();
  if (!skipAuth && token) {
    initHeaders['Authorization'] = `Bearer ${token}`;
  }

  const tenantId = getStoredTenantId();
  if (!skipTenant && tenantId) {
    initHeaders['X-Tenant-Id'] = tenantId;
  }

  const init: RequestInit = {
    ...restInit,
    method: restInit.method ?? 'GET',
    headers: initHeaders,
  };

  if (body !== undefined) {
    init.body = JSON.stringify(body);
  }

  // --------------- Run request interceptors -----------

  let resolvedEndpoint = endpoint;
  let resolvedInit = init;

  for (const interceptor of requestInterceptors) {
    const result = await interceptor(resolvedEndpoint, resolvedInit);
    resolvedEndpoint = result.endpoint;
    resolvedInit = result.init;
  }

  // --------------- Perform request (with retry on 401) -

  const url = `${API_CONFIG.BASE_URL}${resolvedEndpoint}`;

  const performRequest = (_retryAttempted: boolean): Promise<Response> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    return fetch(url, { ...resolvedInit, signal: controller.signal }).finally(() =>
      clearTimeout(timeoutId),
    );
  };

  let response: Response;
  try {
    response = await performRequest(false);
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new ApiError(0, 'TIMEOUT', `Request to ${endpoint} timed out after ${timeout}ms`);
    }
    throw new NetworkError(
      err instanceof Error ? err.message : String(err),
      err instanceof Error ? err : new Error(String(err)),
    );
  }

  // --------------- 401 → token refresh → retry -----------

  if (response.status === 401) {
    const refreshed = await refreshTokenOnce();
    if (refreshed) {
      const newToken = getStoredToken();
      if (newToken) {
        resolvedInit.headers = {
          ...(resolvedInit.headers as Record<string, string>),
          Authorization: `Bearer ${newToken}`,
        };
      }
      try {
        response = await performRequest(true);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          throw new ApiError(0, 'TIMEOUT', `Request to ${endpoint} timed out after ${timeout}ms`);
        }
        throw new NetworkError(
          err instanceof Error ? err.message : String(err),
          err instanceof Error ? err : new Error(String(err)),
        );
      }
    }
  }

  // --------------- Run response interceptors --------------

  for (const interceptor of responseInterceptors) {
    response = await interceptor(response, endpoint, init);
  }

  // --------------- Parse response --------------------------

  if (!response.ok) {
    let errorBody: { code?: string; message?: string; details?: unknown } = {};
    try {
      errorBody = await response.json();
    } catch {
      // Body is not JSON — fall through to generic status-based error
    }

    throw new ApiError(
      response.status,
      errorBody.code ?? `HTTP_${response.status}`,
      errorBody.message ?? `Request failed with status ${response.status}`,
      errorBody.details,
    );
  }

  // 204 No Content
  if (response.status === 204) {
    return undefined as unknown as T;
  }

  return response.json() as Promise<T>;
}