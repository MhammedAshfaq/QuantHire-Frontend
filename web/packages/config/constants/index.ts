/** COE-standard application constants — shared across all apps */

export const APP_CONFIG = {
  APP_NAME: 'QuantHire',
  APP_VERSION: '1.0.0',
  ENV: (process.env.NEXT_PUBLIC_APP_ENV ?? 'development') as
    | 'development'
    | 'staging'
    | 'production',
  IS_PRODUCTION: process.env.NEXT_PUBLIC_APP_ENV === 'production',
  IS_DEVELOPMENT: process.env.NODE_ENV === 'development',
} as const;

export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api/v1',
  TIMEOUT: 30_000,
  RETRY_COUNT: 3,
  RETRY_DELAY: 1_000,
} as const;

export const AUTH_CONFIG = {
  TOKEN_KEY: 'coe_access_token',
  REFRESH_TOKEN_KEY: 'coe_refresh_token',
  TENANT_ID_KEY: 'coe_tenant_id',
  USER_KEY: 'coe_user',
  SESSION_TIMEOUT: 60 * 60 * 1000,
  REFRESH_BUFFER: 5 * 60 * 1000,
} as const;

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
} as const;

export const QUERY_KEYS = {
  AUTH: { ME: ['auth', 'me'] as const },
  TENANT: { CURRENT: ['tenant', 'current'] as const, LIST: ['tenants'] as const },
  INTERVIEWS: {
    LIST: ['interviews'] as const,
    DETAIL: (id: string) => ['interviews', id] as const,
  },
  CANDIDATES: {
    LIST: ['candidates'] as const,
    DETAIL: (id: string) => ['candidates', id] as const,
  },
  USERS: { LIST: ['users'] as const },
  SUBSCRIPTIONS: { LIST: ['subscriptions'] as const },
} as const;

export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  TENANTS: '/tenants',
  USERS: '/users',
  INTERVIEWS: '/interviews',
  CANDIDATES: '/candidates',
  SETTINGS: '/settings',
  SUBSCRIPTIONS: '/subscriptions',
} as const;

export const ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  TENANT_ADMIN: 'TENANT_ADMIN',
  RECRUITER: 'RECRUITER',
  INTERVIEWER: 'INTERVIEWER',
  CANDIDATE: 'CANDIDATE',
  VIEWER: 'VIEWER',
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];