import { apiClient } from "@coe/utils/api";
import type { LoginRequest, LoginResponse, AuthUser } from "./auth.types";

export const authApi = {
  login: (data: LoginRequest) =>
    apiClient<LoginResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(data) as unknown as undefined,
    }),

  logout: () => apiClient<void>("/auth/logout", { method: "POST" }),

  me: () => apiClient<AuthUser>("/auth/me"),

  refreshToken: (refreshToken: string) =>
    apiClient<LoginResponse>("/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken }) as unknown as undefined,
    }),
};