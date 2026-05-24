"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";

export interface TenantBranding {
  primaryColor?: string;
  logo?: string;
  name?: string;
}

interface TenantContextValue {
  tenantId: string | null;
  tenantBranding: TenantBranding | null;
  setTenant: (id: string, branding: TenantBranding) => void;
}

const TenantContext = createContext<TenantContextValue | null>(null);

const STORAGE_KEYS = {
  tenantId: "coe_tenant_id",
  tenantBranding: "coe_tenant_branding",
} as const;

export function TenantProvider({ children }: { children: ReactNode }) {
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [tenantBranding, setTenantBranding] = useState<TenantBranding | null>(null);

  useEffect(() => {
    try {
      const storedId = localStorage.getItem(STORAGE_KEYS.tenantId);
      const storedBranding = localStorage.getItem(STORAGE_KEYS.tenantBranding);

      if (storedId) setTenantId(storedId);
      if (storedBranding) setTenantBranding(JSON.parse(storedBranding));
    } catch {
      // Ignore localStorage errors (e.g. SSR or blocked storage)
    }
  }, []);

  const setTenant = useCallback((id: string, branding: TenantBranding) => {
    setTenantId(id);
    setTenantBranding(branding);
    try {
      localStorage.setItem(STORAGE_KEYS.tenantId, id);
      localStorage.setItem(STORAGE_KEYS.tenantBranding, JSON.stringify(branding));
    } catch {
      // Ignore write errors
    }
  }, []);

  return (
    <TenantContext.Provider value={{ tenantId, tenantBranding, setTenant }}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant(): TenantContextValue {
  const ctx = useContext(TenantContext);
  if (!ctx) {
    throw new Error("useTenant must be used within TenantProvider");
  }
  return ctx;
}