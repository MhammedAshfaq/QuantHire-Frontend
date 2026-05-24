# 4. State Management Strategy

---

## State Categories

We classify all frontend state into four categories and use the right tool for each:

| Category | Tool | Lifetime | Example |
|---|---|---|---|
| **Server State** | TanStack Query (React Query) | Cache-managed | Interview list, scores, questions |
| **Auth/App State** | Zustand | Session lifetime | Current user, JWT tokens, tenant context |
| **UI State** | Zustand (UI store) or `useState` | Component or session | Sidebar open, active tab, modal open |
| **Form State** | React Hook Form + Zod | Form lifetime | Login form, interview builder, question editor |
| **URL State** | Next.js `useSearchParams` | URL lifetime | Pagination, filters, search query, sorting |

---

## Zustand Usage

### Rule: Only for Truly Global State
Zustand stores are NOT for feature-specific state. They are for state that crosses feature boundaries.

```typescript
// store/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;

  setAuth: (user: User, accessToken: string, refreshToken: string) => void;
  clearAuth: () => void;
  updateUser: (user: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      setAuth: (user, accessToken, refreshToken) =>
        set({ user, accessToken, refreshToken, isAuthenticated: true }),

      clearAuth: () =>
        set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false }),

      updateUser: (updates) =>
        set((state) => ({ user: state.user ? { ...state.user, ...updates } : null })),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        refreshToken: state.refreshToken,   // Only persist refresh token
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
```

```typescript
// store/tenantStore.ts
interface TenantState {
  currentTenant: Tenant | null;
  branding: TenantBranding | null;
  permissions: string[];

  setTenant: (tenant: Tenant) => void;
  clearTenant: () => void;
}

export const useTenantStore = create<TenantState>()((set) => ({
  currentTenant: null,
  branding: null,
  permissions: [],

  setTenant: (tenant) =>
    set({
      currentTenant: tenant,
      branding: tenant.settings?.branding ?? null,
      permissions: tenant.permissions ?? [],
    }),

  clearTenant: () => set({ currentTenant: null, branding: null, permissions: [] }),
}));
```

```typescript
// store/uiStore.ts
interface UIState {
  sidebarCollapsed: boolean;
  commandPaletteOpen: boolean;
  toggleSidebar: () => void;
  setCommandPalette: (open: boolean) => void;
}

export const useUIStore = create<UIState>()((set) => ({
  sidebarCollapsed: false,
  commandPaletteOpen: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setCommandPalette: (open) => set({ commandPaletteOpen: open }),
}));
```

---

## React Query (Server State)

### Why React Query for Everything Server-Side
- Automatic caching and background refetching
- Deduplication of in-flight requests
- Optimistic updates for mutations
- Stale-while-revalidate pattern out of the box
- Cache invalidation tied to mutation success

### Query Key Factory
```typescript
// services/queryKeys.ts — centralized query keys, never inline strings
export const queryKeys = {
  interviews: {
    all: ['interviews'] as const,
    lists: () => [...queryKeys.interviews.all, 'list'] as const,
    list: (filters: InterviewFilters) => [...queryKeys.interviews.lists(), filters] as const,
    details: () => [...queryKeys.interviews.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.interviews.details(), id] as const,
  },
  questions: {
    all: ['questions'] as const,
    lists: () => [...queryKeys.questions.all, 'list'] as const,
    list: (filters: QuestionFilters) => [...queryKeys.questions.lists(), filters] as const,
    detail: (id: string) => [...queryKeys.questions.all, 'detail', id] as const,
  },
  scores: {
    all: ['scores'] as const,
    byInterview: (interviewId: string) => [...queryKeys.scores.all, 'interview', interviewId] as const,
  },
  tenants: {
    all: ['tenants'] as const,
    current: () => [...queryKeys.tenants.all, 'current'] as const,
    detail: (id: string) => [...queryKeys.tenants.all, 'detail', id] as const,
  },
};
```

### Hook Pattern (Feature-Level)
```typescript
// features/interviews/hooks/useInterviews.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { interviewService } from '../services/interviewService';
import { queryKeys } from '@/services/queryKeys';

export function useInterviews(filters: InterviewFilters) {
  return useQuery({
    queryKey: queryKeys.interviews.list(filters),
    queryFn: () => interviewService.getInterviews(filters),
    staleTime: 30_000,       // 30s — interviews change frequently
    gcTime: 5 * 60_000,      // 5 min — keep in cache
    placeholderData: keepPreviousData,  // Smooth pagination
  });
}

export function useCreateInterview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: interviewService.createInterview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.interviews.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.tenants.current() }); // usage count
    },
  });
}

export function useInterview(id: string) {
  return useQuery({
    queryKey: queryKeys.interviews.detail(id),
    queryFn: () => interviewService.getInterview(id),
    enabled: !!id,
  });
}
```

---

## Best Practices

### 1. Keep State as Local as Possible
Start with `useState` in the component. Lift to a hook when shared by siblings. Only move to Zustand when truly global.

### 2. Don't Sync Server State into Zustand
Server-fetched data lives in React Query cache. Never do:
```typescript
// BAD: Syncing server state into Zustand
const { data } = useQuery(...);
const setInterviews = useInterviewStore((s) => s.setInterviews);
useEffect(() => { if (data) setInterviews(data); }, [data]);

// GOOD: Use React Query directly
const { data } = useInterviews(filters);
```

### 3. Optimistic Updates for Snappy UX
```typescript
useMutation({
  mutationFn: interviewService.cancelInterview,
  onMutate: async (interviewId) => {
    await queryClient.cancelQueries({ queryKey: queryKeys.interviews.lists() });
    const previous = queryClient.getQueryData(queryKeys.interviews.lists());
    queryClient.setQueryData(queryKeys.interviews.lists(), (old) =>
      old?.map((iv) => iv.id === interviewId ? { ...iv, status: 'cancelled' } : iv)
    );
    return { previous };
  },
  onError: (err, vars, context) => {
    queryClient.setQueryData(queryKeys.interviews.lists(), context?.previous);
    toast.error('Failed to cancel interview');
  },
  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.interviews.lists() });
  },
});
```

### 4. Selectors to Prevent Unnecessary Re-renders
```typescript
// Component only re-renders when user.name changes
const userName = useAuthStore((s) => s.user?.name);

// NOT this — re-renders on any auth change
const { user } = useAuthStore();
```

### 5. Form State is Ephemeral, Don't Put It in Global Store
```typescript
// Use React Hook Form + Zod for form state
const form = useForm<CreateInterviewInput>({
  resolver: zodResolver(createInterviewSchema),
  defaultValues: { questionIds: [], timeLimitMinutes: 30 },
});
```

---

## State Flow Diagram

```
┌─────────────────────────────────────────────────┐
│                   STATE FLOW                     │
│                                                 │
│  ┌──────────┐    ┌──────────────┐               │
│  │  Server   │    │  Zustand     │               │
│  │  (RQ)     │    │  (App/UI)    │               │
│  │           │    │              │               │
│  │ Interviews│    │ Auth Store   │               │
│  │ Questions │    │ Tenant Store │               │
│  │ Scores    │    │ UI Store     │               │
│  │ Analytics │    │              │               │
│  └─────┬─────┘    └──────┬───────┘               │
│        │                 │                       │
│        └────────┬────────┘                       │
│                 ▼                                │
│          ┌─────────────┐                         │
│          │   Hooks      │                         │
│          │ (orchestrate)│                         │
│          └──────┬──────┘                         │
│                 ▼                                │
│          ┌─────────────┐                         │
│          │  Components  │                         │
│          │  (render)    │                         │
│          └─────────────┘                         │
│                                                 │
│  URL State (searchParams)                       │
│  - Filters, pagination, search                  │
│  - Bookmarkable, shareable                      │
│  - Server Components can read directly          │
└─────────────────────────────────────────────────┘
```
