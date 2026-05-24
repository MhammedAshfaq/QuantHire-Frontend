# Admin Panel — Low-Level Design (LLD)

## 1. Architecture Overview

```
                    ┌─────────────────────────────┐
                    │      Next.js 15 App Router   │
                    │       (Server + Client)      │
                    └──────────┬──────────────────┘
                               │
          ┌────────────────────┼────────────────────┐
          │                    │                    │
          ▼                    ▼                    ▼
   ┌────────────┐    ┌──────────────┐    ┌──────────────┐
   │  Zustand   │    │  React Query │    │  Theme Ctx   │
   │ (Auth)     │    │  (Server     │    │  (Light/Dark)│
   │            │    │   State)     │    │              │
   └────────────┘    └──────┬───────┘    └──────────────┘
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
| `/login` | `(auth)/login/page.tsx` | Root only | Public | Admin login with credentials |
| `/dashboard` | `(dashboard)/dashboard/page.tsx` | Dashboard | Protected | Platform metrics & insights |
| `/tenants` | `(dashboard)/tenants/page.tsx` | Dashboard | Protected | Tenant CRUD management |
| `/users` | `(dashboard)/users/page.tsx` | Dashboard | Protected | Cross-tenant user management |
| `/interviews` | `(dashboard)/interviews/page.tsx` | Dashboard | Protected | Interview test drive |
| `/notifications` | `(dashboard)/notifications/page.tsx` | Dashboard | Protected | System notifications |
| `/settings` | `(dashboard)/settings/page.tsx` | Dashboard | Protected | Platform-wide settings |

## 3. Route Group Architecture

```
app/
├── (auth)/                  # No dashboard layout — public routes
│   └── login/
├── (dashboard)/             # Shared dashboard layout — protected routes
│   ├── layout.tsx           # Sidebar + header + breadcrumbs
│   ├── dashboard/
│   ├── tenants/
│   ├── users/
│   ├── interviews/
│   ├── notifications/
│   └── settings/
├── layout.tsx               # Root layout (theme, providers, fonts)
├── globals.css
└── middleware.ts            # Auth guard — checks coe_access_token cookie
```

## 4. Data Flow

### Authentication Flow
```
Login Form → useAuthStore.login() → authApi.login() → POST /auth/login
    ↓
Store: user, isAuthenticated ← LoginResponse
    ↓
Middleware checks coe_access_token cookie on every protected route
    ↓
Logout → authApi.logout() → clear tokens → redirect /login
```

### CRUD Flow (e.g., Tenants)
```
Page Component (useState)
    ↓
Local state: tenants[], form, filters
    ↓
No backend calls yet — uses SAMPLE_TENANTS static data
    ↓
Ready for: React Query hook → interviewApi.list() → GET /tenants
```

## 5. State Management

### Zustand Store — `features/auth/auth.store.ts`
```typescript
interface AuthState {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  // Actions
  login(email: string, password: string): Promise<void>;
  logout(): Promise<void>;
  fetchUser(): Promise<void>;
  setUser(user: UserProfile): void;
}
```

### React Query — `services/query-client.ts`
```typescript
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 5 * 60 * 1000, gcTime: 30 * 60 * 1000, retry: 3 },
    mutations: { retry: 1 },
  },
});
```

### Theme Context — `components/theme-provider.tsx`
- Persists to `localStorage('admin-theme')`
- Toggles `.dark` class on `<html>`

## 6. Middleware — `app/middleware.ts`

```typescript
// Protects all routes except /login, /_next, /api, /favicon.ico
// Reads coe_access_token cookie
// No token + protected → redirect /login
// Has token + on /login → redirect /dashboard
```

## 7. Error Handling

- **Global**: `ErrorBoundary` from `@coe/ui` wraps the entire app
- **API**: `try/catch` in store actions with user-facing toast messages
- **Forms**: Client-side validation before submission
- **Async**: Loading states tracked per-action (isLoading in store, saving in settings)

## 8. Auth Strategy

| Aspect | Implementation |
|---|---|
| Token Storage | `localStorage` + HTTP cookie (`coe_access_token`) |
| Session | JWT with refresh token rotation |
| Edge Protection | Next.js middleware at edge |
| Client Guard | Zustand store `isAuthenticated` check |
| Login Persistence | Cookie on auth success, cleared on logout |

## 9. Mock Data Strategy

All CRUD pages currently use static sample data stored in `useState`:
- **Tenants**: `SAMPLE_TENANTS` — 5 entries with varied statuses
- **Users**: `SAMPLE_USERS` — 5 entries with varied roles
- **Notifications**: `SAMPLE_NOTIFICATIONS` — 8 entries with 4 types
- **Interviews**: Inline question bank + mock answers with AI scoring simulation
- **Settings**: Pre-populated form defaults with simulated save (800ms timeout)

## 10. Key Design Decisions

1. **No separate feature folder for most pages**: CRUD pages are self-contained in `page.tsx` — extract to features/ when API integration begins
2. **Auth is the only feature module**: `features/auth/` follows the layer pattern (types → api → store → components)
3. **Theme uses Context (not Zustand)**: Keeps auth store focused on auth concerns
4. **Settings use local useState**: Each tab manages its own form state independently
5. **Interview Test Drive is a page-level feature**: Not extracted to a feature module since it's a simulation tool
