import { create } from "zustand";
import { setAuthTokens, clearAuthTokens, parseJwt } from "@coe/utils/auth";
import { setTenantId, clearTenantId } from "@coe/utils/tenant";
import { authApi } from "./auth.api";
import type { LoginRequest, AuthUser } from "./auth.types";

interface AuthStore {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  login: (data: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  fetchUser: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  login: async (data: LoginRequest) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.login(data);
      setAuthTokens(response.accessToken, response.refreshToken);

      const payload = parseJwt(response.accessToken);
      if (payload?.tenantId) {
        setTenantId(payload.tenantId);
      }

      set({
        user: response.user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Login failed. Please try again.";
      set({ error: message, isLoading: false, isAuthenticated: false });
      throw err;
    }
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {
      // Proceed with local cleanup even if API call fails
    } finally {
      clearAuthTokens();
      clearTenantId();
      set({ user: null, isAuthenticated: false, isLoading: false, error: null });
    }
  },

  fetchUser: async () => {
    try {
      const user = await authApi.me();
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  clearError: () => set({ error: null }),
}));