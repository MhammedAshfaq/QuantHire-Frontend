import { APP_CONFIG, API_CONFIG, AUTH_CONFIG, PAGINATION, QUERY_KEYS, ROUTES, ROLES } from '@coe/config/constants';

// ─── Re-exports from shared config ────────────────────────────────────────
export { APP_CONFIG, API_CONFIG, AUTH_CONFIG, PAGINATION, QUERY_KEYS, ROUTES, ROLES };
export type { Role } from '@coe/config/constants';

// ─── Admin-specific configuration ─────────────────────────────────────────
export const ADMIN_CONFIG = {
  APP_NAME: 'QuantHire — Admin',
  DEFAULT_REDIRECT: '/dashboard',
  SIDEBAR_COLLAPSIBLE: true,
  /** How often (in ms) to poll for platform stats on the dashboard */
  STATS_POLL_INTERVAL: 30_000,
} as const;

export const config = {
  app: APP_CONFIG,
  api: API_CONFIG,
  auth: AUTH_CONFIG,
  pagination: PAGINATION,
  queryKeys: QUERY_KEYS,
  routes: ROUTES,
  roles: ROLES,
  admin: ADMIN_CONFIG,
} as const;