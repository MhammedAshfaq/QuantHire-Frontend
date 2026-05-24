import { AUTH_CONFIG } from '@coe/config/constants';

// ---------------------------------------------------------------------------
// SSR-safe guard
// ---------------------------------------------------------------------------

const isBrowser = (): boolean => typeof window !== 'undefined';

// ---------------------------------------------------------------------------
// Tenant branding type
// ---------------------------------------------------------------------------

export interface TenantBranding {
  primaryColor: string;
  logo?: string;
  name?: string;
}

const DEFAULT_BRANDING: TenantBranding = {
  primaryColor: '#2563eb',
  logo: undefined,
  name: undefined,
};

// ---------------------------------------------------------------------------
// Tenant ID
// ---------------------------------------------------------------------------

export function getTenantId(): string | null {
  if (!isBrowser()) return null;
  try {
    return localStorage.getItem(AUTH_CONFIG.TENANT_ID_KEY);
  } catch {
    return null;
  }
}

export function setTenantId(id: string): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(AUTH_CONFIG.TENANT_ID_KEY, id);
  } catch {
    // noop
  }
}

export function clearTenantId(): void {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(AUTH_CONFIG.TENANT_ID_KEY);
  } catch {
    // noop
  }
}

// ---------------------------------------------------------------------------
// Tenant branding (stored as a JSON blob)
// ---------------------------------------------------------------------------

const BRANDING_KEY = `${AUTH_CONFIG.TENANT_ID_KEY}_branding`;

export function getTenantBranding(): TenantBranding {
  if (!isBrowser()) return { ...DEFAULT_BRANDING };
  try {
    const raw = localStorage.getItem(BRANDING_KEY);
    if (!raw) return { ...DEFAULT_BRANDING };
    const parsed = JSON.parse(raw) as Partial<TenantBranding>;
    return {
      primaryColor: parsed.primaryColor ?? DEFAULT_BRANDING.primaryColor,
      logo: parsed.logo,
      name: parsed.name,
    };
  } catch {
    return { ...DEFAULT_BRANDING };
  }
}

export function setTenantBranding(branding: TenantBranding): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(
      BRANDING_KEY,
      JSON.stringify({
        primaryColor: branding.primaryColor,
        logo: branding.logo,
        name: branding.name,
      }),
    );
  } catch {
    // noop
  }
}

export function clearTenantBranding(): void {
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(BRANDING_KEY);
  } catch {
    // noop
  }
}