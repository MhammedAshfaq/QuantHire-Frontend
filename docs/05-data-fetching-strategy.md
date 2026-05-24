# 5. Data Fetching Strategy

---

## TanStack Query Configuration

### Global Provider Setup
```typescript
// app/providers.tsx
'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState } from 'react';

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,           // 30s default — data considered fresh for 30s
        gcTime: 5 * 60_000,          // 5min — unused cache entries garbage collected
        retry: 2,                    // Retry failed queries twice
        retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10000),
        refetchOnWindowFocus: true,  // Refetch when user returns to tab
        refetchOnReconnect: true,    // Refetch when internet restores
      },
      mutations: {
        retry: 1,                   // Retry mutations once (only for idempotent ops)
      },
    },
  });
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => makeQueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
```

---

## Caching Strategy by Data Type

| Data Type | staleTime | gcTime | Refetch Triggers | Rationale |
|---|---|---|---|---|
| **Tenant config** | `Infinity` | `Infinity` | Only on login/tenant switch | Never changes within session |
| **Question library** | `5 * 60_000` (5 min) | `30 * 60_000` (30 min) | Mutation invalidates list | Changes infrequently |
| **Interview list** | `30_000` (30s) | `5 * 60_000` | Window focus, mutation, interval | Need near-real-time status |
| **Interview detail** | `60_000` (1 min) | `5 * 60_000` | Mutation, manual refetch | Static after completion |
| **Scores** | `Infinity` | `30 * 60_000` | Re-score invalidates | Once scored, never changes |
| **Analytics dashboard** | `5 * 60_000` (5 min) | `10 * 60_000` | Manual refresh button | Computed data; acceptable delay |
| **Candidate interview** | `0` | `0` | Every response saves | Must always be fresh |

### Prefetching Strategy
```typescript
// Prefetch interview detail on hover over interview card
function InterviewCard({ interview }: { interview: InterviewSummary }) {
  const queryClient = useQueryClient();

  const prefetchDetail = () => {
    queryClient.prefetchQuery({
      queryKey: queryKeys.interviews.detail(interview.id),
      queryFn: () => interviewService.getInterview(interview.id),
      staleTime: 60_000,
    });
  };

  return (
    <Card onMouseEnter={prefetchDetail}>
      {/* card content */}
    </Card>
  );
}
```

---

## Error Handling & Retries

### Per-Query Error Configuration
```typescript
// Different retry profiles for different query characteristics
const RETRY_PROFILES = {
  critical: { retry: 3, retryDelay: (a: number) => Math.min(1000 * 2 ** a, 15000) },
  standard: { retry: 2, retryDelay: (a: number) => 1000 * 2 ** a },
  ephemeral: { retry: 0 },  // Candidate responses — save failures handled by autosave
} as const;
```

### Global Error Handler
```typescript
// In QueryClient config
defaultOptions: {
  queries: {
    onError: (error: ApiError) => {
      if (error.status === 401) {
        useAuthStore.getState().clearAuth();
        window.location.href = '/login';
      }
    },
  },
  mutations: {
    onError: (error: ApiError) => {
      toast.error(getUserFacingMessage(error));
    },
  },
}
```

---

## API Abstraction Layer

### Service Pattern — Typed, Testable, Pure
```typescript
// features/interviews/services/interviewService.ts
import { http } from '@/services/http';
import type { Interview, InterviewFilters, CreateInterviewInput } from '../types';

export const interviewService = {
  getInterviews: async (filters: InterviewFilters): Promise<PaginatedResponse<Interview>> => {
    const { data } = await http.get('/v1/interviews', { params: filters });
    return data;
  },

  getInterview: async (id: string): Promise<Interview> => {
    const { data } = await http.get(`/v1/interviews/${id}`);
    return data.data;
  },

  createInterview: async (input: CreateInterviewInput): Promise<Interview> => {
    const { data } = await http.post('/v1/interviews', input, {
      headers: { 'Idempotency-Key': crypto.randomUUID() },
    });
    return data.data;
  },

  cancelInterview: async (id: string): Promise<void> => {
    await http.patch(`/v1/interviews/${id}`, { status: 'cancelled' });
  },

  resendInvitation: async (id: string): Promise<void> => {
    await http.post(`/v1/interviews/${id}/resend`);
  },
};
```

---

## Streaming & Suspense

### Server Components for Initial Data Load
```typescript
// app/(dashboard)/interviews/page.tsx — Server Component
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { interviewService } from '@/features/interviews/services/interviewService';
import { queryKeys } from '@/services/queryKeys';
import { InterviewList } from '@/features/interviews/components/InterviewList';

export default async function InterviewsPage() {
  const queryClient = new QueryClient();

  await queryClient.prefetchQuery({
    queryKey: queryKeys.interviews.list({ status: 'active' }),
    queryFn: () => interviewService.getInterviews({ status: 'active' }),
  });

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <InterviewList />
    </HydrationBoundary>
  );
}
```

### Streaming with Suspense Boundaries
```typescript
// Dashboard page — load fast shell, stream slow widgets
export default function DashboardPage() {
  return (
    <PageContainer title="Dashboard">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Suspense fallback={<StatCardSkeleton />}>
          <TotalInterviewsWidget />
        </Suspense>
        <Suspense fallback={<StatCardSkeleton />}>
          <AvgScoreWidget />
        </Suspense>
        <Suspense fallback={<StatCardSkeleton />}>
          <TimeToHireWidget />
        </Suspense>
        <Suspense fallback={<StatCardSkeleton />}>
          <ActiveCandidatesWidget />
        </Suspense>
      </div>
      <Suspense fallback={<ChartSkeleton />}>
        <FunnelChart />
      </Suspense>
    </PageContainer>
  );
}
```

---

## Offline Resilience

### Autosave for Candidate Responses
```typescript
// Autosave every 30s + on blur + on navigation
function useAutosaveResponse(interviewId: string, questionId: string, text: string) {
  const queryClient = useQueryClient();
  const lastSaved = useRef<string>('');
  const saveInterval = useRef<NodeJS.Timeout>();

  const saveMutation = useMutation({
    mutationFn: (text: string) =>
      interviewService.saveResponse(interviewId, questionId, { text }),
    onSuccess: () => {
      lastSaved.current = text;
    },
  });

  useEffect(() => {
    if (text === lastSaved.current) return;

    saveInterval.current = setInterval(() => {
      if (text !== lastSaved.current) {
        saveMutation.mutate(text);
      }
    }, 30_000);

    return () => clearInterval(saveInterval.current);
  }, [text]);

  // Save on tab blur
  useEffect(() => {
    const handleBlur = () => {
      if (text !== lastSaved.current) saveMutation.mutate(text);
    };
    window.addEventListener('blur', handleBlur);
    return () => window.removeEventListener('blur', handleBlur);
  }, [text]);

  return { isSaving: saveMutation.isPending, lastSavedAt: lastSaved.current };
}
```
