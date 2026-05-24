import { QueryClient } from "@tanstack/react-query";
import { APP_CONFIG } from "@coe/config/constants";

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        retry: APP_CONFIG.IS_DEVELOPMENT ? false : 3,
        refetchOnWindowFocus: !APP_CONFIG.IS_DEVELOPMENT,
      },
      mutations: {
        retry: APP_CONFIG.IS_DEVELOPMENT ? false : 2,
      },
    },
  });
}

let _browserQueryClient: QueryClient | undefined;

export function getQueryClient(): QueryClient {
  if (typeof window === "undefined") {
    return createQueryClient();
  }

  if (!_browserQueryClient) {
    _browserQueryClient = createQueryClient();
  }

  return _browserQueryClient;
}