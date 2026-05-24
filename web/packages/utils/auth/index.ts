import { AUTH_CONFIG, ROLES, type Role } from '@coe/config/constants';

// ---------------------------------------------------------------------------
// SSR-safe guard
// ---------------------------------------------------------------------------

const isBrowser = (): boolean => typeof window !== 'undefined';

// ---------------------------------------------------------------------------
// Token storage
// ---------------------------------------------------------------------------

export function setAuthTokens(accessToken: string, refreshToken: string): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(AUTH_CONFIG.TOKEN_KEY, accessToken);
    localStorage.setItem(AUTH_CONFIG.REFRESH_TOKEN_KEY, refreshToken);
  } catch {
    // localStorage can throw in private browsing / when full
  }
}

export function clearAuthTokens(): void {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(AUTH_CONFIG.TOKEN_KEY);
    localStorage.removeItem(AUTH_CONFIG.REFRESH_TOKEN_KEY);
  } catch {
    // noop
  }
}

export function getAccessToken(): string | null {
  if (!isBrowser()) return null;
  try {
    return localStorage.getItem(AUTH_CONFIG.TOKEN_KEY);
  } catch {
    return null;
  }
}

export function getRefreshToken(): string | null {
  if (!isBrowser()) return null;
  try {
    return localStorage.getItem(AUTH_CONFIG.REFRESH_TOKEN_KEY);
  } catch {
    return null;
  }
}

/**
 * Returns `true` when an access token exists in storage.
 * Does NOT validate expiry — call `isTokenExpired` for that.
 */
export function isAuthenticated(): boolean {
  return getAccessToken() !== null;
}

// ---------------------------------------------------------------------------
// JWT helpers
// ---------------------------------------------------------------------------

interface JwtPayload {
  sub?: string;
  exp?: number;
  iat?: number;
  role?: string;
  tenantId?: string;
  [key: string]: unknown;
}

/**
 * Decode the payload of a JWT **without** verifying the signature.
 * Returns `null` on any parsing / decode failure.
 */
export function parseJwt(token: string): JwtPayload | null {
  try {
    const base64Url = token.split('.')[1];
    if (!base64Url) return null;

    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((ch) => '%' + ('00' + ch.charCodeAt(0).toString(16)).slice(-2))
        .join(''),
    );
    return JSON.parse(jsonPayload) as JwtPayload;
  } catch {
    return null;
  }
}

/**
 * Returns `true` if the token's `exp` claim is in the past (with a buffer).
 * Returns `true` when the token cannot be parsed (treat as expired).
 */
export function isTokenExpired(token: string): boolean {
  const payload = parseJwt(token);
  if (!payload || !payload.exp) return true;

  const nowWithBuffer = Date.now() + AUTH_CONFIG.REFRESH_BUFFER;
  return payload.exp * 1000 < nowWithBuffer;
}

// ---------------------------------------------------------------------------
// Role helpers
// ---------------------------------------------------------------------------

const ROLE_HIERARCHY: Record<string, number> = {
  [ROLES.SUPER_ADMIN]: 100,
  [ROLES.TENANT_ADMIN]: 80,
  [ROLES.RECRUITER]: 60,
  [ROLES.INTERVIEWER]: 50,
  [ROLES.VIEWER]: 30,
  [ROLES.CANDIDATE]: 10,
};

/**
 * Extract the user's role from the stored access-token JWT.
 */
export function getUserRole(): Role | null {
  const token = getAccessToken();
  if (!token) return null;

  const payload = parseJwt(token);
  if (!payload?.role) return null;

  return payload.role as Role;
}

/**
 * Check whether the current user possesses at least the `requiredRole`.
 *
 * SUPER_ADMIN is considered the highest role and always passes every check.
 */
export function hasRole(requiredRole: string): boolean {
  const userRole = getUserRole();
  if (!userRole) return false;

  // SUPER_ADMIN trumps all
  if (userRole === ROLES.SUPER_ADMIN) return true;

  const userLevel = ROLE_HIERARCHY[userRole] ?? 0;
  const requiredLevel = ROLE_HIERARCHY[requiredRole] ?? 0;

  return userLevel >= requiredLevel;
}