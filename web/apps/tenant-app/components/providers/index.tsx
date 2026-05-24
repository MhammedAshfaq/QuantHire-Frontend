"use client";

import React, { useEffect, useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { TenantProvider } from "@coe/ui/TenantProvider";
import { ErrorBoundary } from "@coe/ui/ErrorBoundary";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "@/components/theme-provider";
import { getQueryClient } from "@/services/query-client";

function TenantHydrator({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-neutral-300 border-t-blue-600" />
      </div>
    );
  }

  return <>{children}</>;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();

  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TenantProvider>
          <TenantHydrator>
            <ErrorBoundary>
              {children}
              <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  fontSize: "14px",
                  borderRadius: "12px",
                },
              }}
            />
          </ErrorBoundary>
        </TenantHydrator>
      </TenantProvider>
    </QueryClientProvider>
    </ThemeProvider>
  );
}