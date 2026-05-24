# Tenant Panel — Low-Level Design (LLD)

## 1. Architecture Overview

```
                    ┌─────────────────────────────────┐
                    │     Next.js 15 App Router        │
                    │      (Server + Client)           │
                    └──────────┬──────────────────────┘
                               │
          ┌────────────────────┼────────────────────────┐
          │                    │                        │
          ▼                    ▼                        ▼
   ┌──────────────┐    ┌──────────────┐    ┌──────────────────────┐
   │   Zustand    │    │ React Query  │    │    Theme Context     │
   │ (Auth + UI)  │    │ (Server      │    │  (Light/Dark)        │
   │              │    │  State)      │    │                      │
   │ auth.store   │    │              │    │ localStorage:        │
   │ interview    │    │ interview    │    │ 'tenant-theme'       │
   │ .store       │    │ .hooks.ts    │    │                      │
   └──────────────┘    └──────┬───────┘    └──────────────────────┘
                              │
                              ▼
                     ┌────────────────┐
                     │  @coe/utils/   │
                     │  apiClient     │
                     └───────┬────────┘
                             │
                             ▼
                     ┌────────────────┐
                     │  Backend API   │
                     │  :8080/api/v1  │
                     └────────────────┘
```

## 2. Route Design

| Route | File | Layout | Auth | Description |
|---|---|---|---|---|
| `/` | `layout.tsx` | Root | — | Providers, fonts, globals |
| `/login` | `(auth)/login/page.tsx` | Root only | Public | Tenant login with `redirect` support |
| `/dashboard` | `(dashboard)/dashboard/page.tsx` | Dashboard | Protected | Recruitment overview & metrics |
| `/interviews` | `(dashboard)/interviews/page.tsx` | Dashboard | Protected | Interview list with CRUD |
| `/interviews/[id]` | `(dashboard)/interviews/[id]/page.tsx` | Dashboard | Protected | Interview detail & scoring |
| `/candidates` | `(dashboard)/candidates/page.tsx` | Dashboard | Protected | Candidate list & management |
| `/notifications` | `(dashboard)/notifications/page.tsx` | Dashboard | Protected | Tenant notifications |
| `/settings` | `(dashboard)/settings/page.tsx` | Dashboard | Protected | Workspace configuration |

## 3. Route Group Architecture

```
app/
├── (auth)/
│   └── login/
│       └── page.tsx        # LoginForm component + background
├── (dashboard)/
│   ├── layout.tsx           # Sidebar, header, quick nav pills
│   ├── dashboard/
│   │   └── page.tsx         # Stats, pipeline, velocity, recent interviews
│   ├── interviews/
│   │   ├── page.tsx         # List with Table, filters, CreateInterviewModal
│   │   └── [id]/
│   │       └── page.tsx     # Detail: questions, feedback, status mgmt
│   ├── candidates/
│   │   └── page.tsx         # Searchable/filterable candidate list
│   ├── notifications/
│   │   └── page.tsx         # Notification center with type filters
│   └── settings/
│       └── page.tsx         # 4-tab workspace settings
├── layout.tsx               # Root layout
├── globals.css
└── middleware.ts             # Auth + tenant subdomain detection
```

## 4. Data Flow

### Authentication Flow
```
Login Form → direct fetch() to /auth/login (bypasses auth.api.ts)
    ↓
Stores tokens in localStorage
    ↓
Middleware checks coe_access_token cookie
    ↓
LoginForm also reads redirect param for post-login redirect
```

### Interview CRUD Flow (fully wired)
```
InterviewsPage
    ↓
Zustand store: useInterviewUIStore (filters, search, modal state)
    ↓
React Query hooks: useInterviews(), useCreateInterview(), etc.
    ↓
interview.api.ts → apiClient → GET/POST /interviews
    ↓
Cache invalidation on mutations
```

### Candidate Flow (static)
```
CandidatesPage
    ↓
Local useState for SAMPLE_CANDIDATES
    ↓
Client-side filtering (search + status filter)
    ↓
Ready for: React Query hook → candidates API
```

## 5. State Management

### Zustand Stores

**Auth Store** — `features/auth/auth.store.ts`
```typescript
interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login(email: string, password: string): Promise<void>;
  logout(): Promise<void>;
  fetchUser(): Promise<void>;
  clearError(): void;
}
```

**Interview UI Store** — `features/interview/interview.store.ts`
```typescript
interface InterviewUIState {
  selectedStatus: InterviewStatus | null;
  searchQuery: string;
  isCreateModalOpen: boolean;
  setSelectedStatus(status: InterviewStatus | null): void;
  setSearchQuery(query: string): void;
  toggleCreateModal(): void;
}
```

### React Query — `services/query-client.ts`
```typescript
// Production: staleTime: 60s, retry: 3, refetchOnWindowFocus: true
// Development: staleTime: 60s, retry: false, refetchOnWindowFocus: false
```

### Custom Hooks — `features/interview/interview.hooks.ts`
```typescript
useInterviews(params?: InterviewListParams)      // useQuery
useInterview(id: string)                          // useQuery
useCreateInterview()                              // useMutation → invalidates interviews list
useUpdateInterview()                              // useMutation → invalidates interviews list  
useDeleteInterview()                              // useMutation → invalidates interviews list
```

### State Layer Rules
| Layer | Responsibility | React Imports |
|---|---|---|
| Components | JSX markup, delegating to hooks | Yes |
| Hooks | Data fetching + state orchestration | Only `@tanstack/react-query` |
| API | Pure API functions (fetch/axios) | No |
| Store | UI-only state (filters, modals) | Only zustand |

## 6. Middleware — `app/middleware.ts`

```typescript
// Checks coe_access_token cookie
// No token + protected → redirect /login?redirect={path}
// Has token + on /login → redirect /dashboard
// Extracts X-Tenant-Subdomain from hostname
```

## 7. Error Handling

| Layer | Strategy |
|---|---|
| React Query | onError callbacks → toast.error() |
| Auth Store | try/catch in login/logout → sets error state |
| Forms | Client-side validation before submit |
| UI Store | Default states, no-throw operations |
| Global | ErrorBoundary from @coe/ui |

## 8. Feature Module Architecture

Each feature module follows a strict layered pattern:

```
features/{feature}/
├── types/          # Domain types & interfaces
├── api/            # Pure API functions
├── hooks/          # React Query hooks (orchestration layer)
├── store/          # Zustand UI-only state
└── components/     # React components (pure rendering)
```

### Interview Feature (fully implemented pattern)
```
features/interview/
├── interview.types.ts        # Interview, InterviewStatus, InterviewQuestion, etc.
├── interview.api.ts          # CRUD + submitFeedback API functions
├── interview.hooks.ts        # useInterviews, useInterview, useCreateInterview, etc.
├── interview.store.ts        # Filters, search, modal state
└── components/
    ├── CreateInterviewModal.tsx   # Form modal for scheduling
    ├── InterviewCard.tsx          # Card display (uses Card from @coe/ui)
    └── InterviewStatusBadge.tsx   # Color-coded status indicator
```

### Auth Feature (partial implementation)
```
features/auth/
├── auth.types.ts             # LoginRequest, LoginResponse, AuthUser
├── auth.api.ts               # login, me, logout, refreshToken
├── auth.store.ts             # User & auth state
└── components/
    └── LoginForm.tsx         # Form component (uses direct fetch, not auth.api)
```

## 9. Key Design Decisions

1. **Feature-sliced architecture**: Each domain is self-contained with its own types, API, hooks, store, and components
2. **Zustand for UI state only**: Server data lives in React Query cache — Zustand stores only hold UI concerns (filters, modal visibility, search)
3. **Custom hooks as the orchestration layer**: Components never call API or store directly — they delegate to hooks
4. **Interview is the reference implementation**: It's the only feature with the full types → API → hooks → store → components pipeline
5. **Candidates and other pages are "thin"**: They use inline state and static data, ready to be extracted into feature modules
6. **LoginForm bypasses auth.api.ts**: Currently uses direct `fetch()` instead of the API module — needs alignment
