# 6. API Integration Layer

---

## HTTP Client Setup (Axios)

```typescript
// services/http.ts
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/features/auth/store/authStore';
import { useTenantStore } from '@/features/tenants/store/tenantStore';
import { env } from '@/config/env';

export const http = axios.create({
  baseURL: env.NEXT_PUBLIC_API_URL,
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
});

// Track refresh state to prevent multiple simultaneous refresh calls
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: Error) => void;
}> = [];

function processQueue(error: Error | null, token: string | null) {
  failedQueue.forEach((promise) => {
    if (error) promise.reject(error);
    else if (token) promise.resolve(token);
  });
  failedQueue = [];
}
```

---

## Request Interceptor

```typescript
http.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const { accessToken } = useAuthStore.getState();
    const { currentTenant } = useTenantStore.getState();

    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }

    // Inject tenant context — never trust the component to send this
    if (currentTenant) {
      config.headers['X-Tenant-ID'] = currentTenant.id;
    }

    // Add idempotency key for mutation requests
    if (['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase() ?? '')) {
      if (!config.headers['Idempotency-Key']) {
        config.headers['Idempotency-Key'] = crypto.randomUUID();
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);
```

---

## Response Interceptor

```typescript
http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Don't retry auth endpoints (prevents infinite loop)
    if (originalRequest.url?.includes('/auth/')) {
      return Promise.reject(error);
    }

    // Handle 401: Token expired → attempt refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // Queue this request until refresh completes
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve: (token: string) => {
              originalRequest.headers.Authorization = `Bearer ${token}`;
              resolve(http(originalRequest));
            },
            reject,
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { refreshToken } = useAuthStore.getState();
        const { data } = await axios.post(`${env.NEXT_PUBLIC_API_URL}/v1/auth/refresh`, {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } = data.data;
        useAuthStore.getState().setAuth(
          useAuthStore.getState().user!,
          accessToken,
          newRefreshToken
        );

        processQueue(null, accessToken);
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return http(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError as Error, null);
        useAuthStore.getState().clearAuth();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Handle 403: Insufficient permissions — don't retry, show error
    if (error.response?.status === 403) {
      return Promise.reject(normalizeError(error));
    }

    // Handle 429: Rate limited — retry after Retry-After header
    if (error.response?.status === 429) {
      const retryAfter = parseInt(error.response.headers['retry-after'] || '5', 10);
      await new Promise((resolve) => setTimeout(resolve, retryAfter * 1000));
      return http(originalRequest);
    }

    // Handle 5xx: Server error — exponential backoff retry (max 2)
    if (error.response?.status && error.response.status >= 500) {
      const retryCount = (originalRequest as any)._retryCount ?? 0;
      if (retryCount < 2) {
        (originalRequest as any)._retryCount = retryCount + 1;
        const delay = 1000 * 2 ** retryCount;
        await new Promise((resolve) => setTimeout(resolve, delay));
        return http(originalRequest);
      }
    }

    return Promise.reject(normalizeError(error));
  }
);
```

---

## Error Normalization

```typescript
// All errors are normalized to this shape so consumers can handle uniformly
interface NormalizedApiError {
  code: string;
  message: string;
  status: number;
  details?: Array<{ field: string; reason: string }>;
  requestId?: string;
}

function normalizeError(error: AxiosError): NormalizedApiError {
  if (error.response?.data) {
    const body = error.response.data as any;
    return {
      code: body.error?.code ?? 'UNKNOWN_ERROR',
      message: body.error?.message ?? 'An unexpected error occurred.',
      status: error.response.status,
      details: body.error?.details,
      requestId: body.requestId,
    };
  }

  if (error.code === 'ECONNABORTED') {
    return { code: 'TIMEOUT', message: 'Request timed out. Please try again.', status: 0 };
  }

  if (!error.response) {
    return { code: 'NETWORK_ERROR', message: 'Network error. Check your connection.', status: 0 };
  }

  return { code: 'UNKNOWN_ERROR', message: 'An unexpected error occurred.', status: 0 };
}
```

---

## Service-Based API Structure

### Feature Service Template
Every feature follows this exact service pattern:

```typescript
// features/<feature>/services/<feature>Service.ts

import { http } from '@/services/http';
import type { Entity, EntityFilters, CreateEntityInput, UpdateEntityInput } from '../types';

export const entityService = {
  list: async (filters: EntityFilters): Promise<PaginatedResponse<Entity>> => {
    const { data } = await http.get('/v1/entities', { params: filters });
    return data;
  },

  getById: async (id: string): Promise<Entity> => {
    const { data } = await http.get(`/v1/entities/${id}`);
    return data.data;
  },

  create: async (input: CreateEntityInput): Promise<Entity> => {
    const { data } = await http.post('/v1/entities', input);
    return data.data;
  },

  update: async (id: string, input: UpdateEntityInput): Promise<Entity> => {
    const { data } = await http.patch(`/v1/entities/${id}`, input);
    return data.data;
  },

  delete: async (id: string): Promise<void> => {
    await http.delete(`/v1/entities/${id}`);
  },
};
```

### API Response Envelope Types
```typescript
// types/api.ts
interface ApiResponse<T> {
  success: boolean;
  data: T;
  requestId: string;
}

interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    cursor: string | null;
    hasMore: boolean;
    total: number;
  };
  requestId: string;
}

interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Array<{ field: string; reason: string }>;
  };
  requestId: string;
}
```

---

## Public API (API Key Auth)

The public API uses a different auth mechanism (API keys, not JWT). We use a separate Axios instance:

```typescript
// services/publicHttp.ts
import axios from 'axios';

export const publicHttp = axios.create({
  baseURL: env.NEXT_PUBLIC_API_URL,
  timeout: 30_000,
  headers: { 'Content-Type': 'application/json' },
});

publicHttp.interceptors.request.use((config) => {
  // API key injected by the consuming application, not by our app
  // This instance is used in API docs playground and SDK examples
  return config;
});
```

This is used in the API documentation playground and SDK examples embedded in the dashboard.
