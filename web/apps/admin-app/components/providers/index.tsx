'use client';

import React, { useState } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { ErrorBoundary } from '@coe/ui/ErrorBoundary';
import { TenantProvider } from '@coe/ui/TenantProvider';
import { ThemeProvider } from '@/components/theme-provider';
import { queryClient } from '@/services/query-client';

interface ProvidersProps {
  children: React.ReactNode;
}

function ErrorFallback({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50">
      <div className="mx-auto max-w-md rounded-lg border border-neutral-200 bg-white p-8 shadow-card text-center">
        <h2 className="text-lg font-semibold text-danger-700">Something went wrong</h2>
        <p className="mt-2 text-sm text-neutral-600">{error.message}</p>
        <button
          onClick={resetErrorBoundary}
          className="mt-6 inline-flex items-center rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 transition-colors"
        >
          Try again
        </button>
      </div>
    </div>
  );
}

export function Providers({ children }: ProvidersProps) {
  const [client] = useState(() => queryClient);

  return (
    <ThemeProvider>
      <ErrorBoundary fallbackRender={({ error, resetErrorBoundary }) => (
        <ErrorFallback error={error} resetErrorBoundary={resetErrorBoundary} />
      )}>
        <QueryClientProvider client={client}>
          <TenantProvider>
            {children}
            <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                fontSize: '14px',
                borderRadius: '8px',
              },
            }}
          />
          </TenantProvider>
        </QueryClientProvider>
      </ErrorBoundary>
    </ThemeProvider>
    );
}