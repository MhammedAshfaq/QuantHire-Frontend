# 11. Error Handling Strategy

---

## Layered Error Handling

```
Layer 1: Global Error Boundary (app/error.tsx, app/global-error.tsx)
  - Catches unhandled render errors
  - Shows fallback UI with retry
  - Logs to monitoring (Sentry/Datadog)

Layer 2: Route-Level Error Boundaries (per-route error.tsx)
  - Catches errors in specific sections
  - Allows rest of app to keep functioning

Layer 3: React Query Error State
  - Every useQuery returns { error }
  - Per-component error UI with retry buttons

Layer 4: Mutation Error Handling
  - Toast notifications for failed actions
  - Inline form errors for field-level validation
  - Optimistic rollback on mutation failure
```

---

## Global Error Boundary

```typescript
// app/global-error.tsx
'use client';

export default function GlobalError({ error, reset }: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Global error:', error);
  }, [error]);

  return (
    <html>
      <body>
        <div className="flex min-h-screen items-center justify-center">
          <div className="text-center max-w-md">
            <h1 className="text-2xl font-bold">Something went wrong</h1>
            <p className="mt-2 text-muted-foreground">
              An unexpected error occurred. Our team has been notified.
            </p>
            <div className="mt-6 flex gap-3 justify-center">
              <Button onClick={reset}>Try Again</Button>
              <Button variant="outline" onClick={() => window.location.href = '/'}>
                Go Home
              </Button>
            </div>
            {error.digest && (
              <p className="mt-4 text-xs text-muted-foreground">
                Error ID: {error.digest}
              </p>
            )}
          </div>
        </div>
      </body>
    </html>
  );
}
```

### Route-Level Error Boundary
```typescript
// app/(candidate)/error.tsx
'use client';

export default function CandidateError({ error, reset }: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center max-w-md">
        <h1 className="text-xl font-semibold">Interview session error</h1>
        <p className="mt-2 text-muted-foreground">
          Your responses have been saved. Please try refreshing the page.
        </p>
        <Button className="mt-4" onClick={reset}>Resume Interview</Button>
      </div>
    </div>
  );
}
```

---

## API Error States (Per-Component)

Every data-fetching component handles all four states:

```typescript
function InterviewDetail({ id }: { id: string }) {
  const { data, isLoading, isError, error, refetch } = useInterview(id);

  if (isLoading) return <InterviewDetailSkeleton />;
  if (isError) return <ErrorDisplay message={error.message} action={<Button onClick={() => refetch()}>Retry</Button>} />;
  if (!data) return <EmptyState title="Interview not found" />;
  return <InterviewDetailView interview={data} />;
}
```

### Shared ErrorDisplay Component
```typescript
// components/feedback/ErrorDisplay.tsx
interface ErrorDisplayProps {
  title?: string;
  message: string;
  code?: string;
  action?: React.ReactNode;
  variant?: 'inline' | 'card' | 'fullpage';
}

export function ErrorDisplay({ title, message, code, action, variant = 'card' }: ErrorDisplayProps) {
  const variants = {
    inline: 'border border-destructive/20 bg-destructive/5 rounded p-4',
    card: 'border rounded-lg p-8 text-center max-w-md mx-auto',
    fullpage: 'flex min-h-[400px] items-center justify-center',
  };

  return (
    <div className={variants[variant]}>
      <AlertTriangle className="mx-auto h-8 w-8 text-destructive mb-3" />
      {title && <h3 className="font-semibold mb-1">{title}</h3>}
      <p className="text-sm text-muted-foreground">{message}</p>
      {code && <p className="text-xs text-muted-foreground mt-1">Code: {code}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
```

---

## User-Facing Error Messages

| Error Code | User Message | Recovery Action |
|---|---|---|
| `VALIDATION_ERROR` | "Please check the highlighted fields." | Focus first error field |
| `UNAUTHORIZED` | "Your session has expired. Please log in again." | Redirect to /login |
| `INSUFFICIENT_PERMISSIONS` | "You don't have permission to perform this action." | Back button |
| `NOT_FOUND` | "The requested resource could not be found." | Back button |
| `CONFLICT` | "This action conflicts with the current state. Please refresh." | Refresh button |
| `RATE_LIMITED` | "Too many requests. Please wait a moment." | Auto-retry after Retry-After |
| `INTERNAL_ERROR` | "Something went wrong. Please try again." | Retry button |
| `NETWORK_ERROR` | "Unable to connect. Check your internet connection." | Retry on reconnect |

---

## Interview-Specific Error Handling

In the candidate interview flow, errors must NEVER block the candidate from continuing:

```typescript
function InterviewQuestion({ question }: { question: Question }) {
  // Autosave failures don't block navigation
  // Text is kept in IndexedDB and synced when connection restores

  // Upload failures show a subtle warning, not a blocking error
  if (uploadState === 'failed') {
    return (
      <div>
        <Banner variant="warning">
          Having trouble uploading. Your response is saved locally and will sync automatically.
        </Banner>
        <Button variant="ghost" onClick={retryUpload}>Retry Upload</Button>
      </div>
    );
  }
}
```