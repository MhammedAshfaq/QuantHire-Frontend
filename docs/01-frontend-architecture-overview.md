# 1. Frontend Architecture Overview

---

## Architecture Principles

### 1. Separation of Concerns
Every piece of code has exactly one reason to exist. We enforce this through a strict layered architecture:
- **UI Layer** — Components render markup, handle user interactions, delegate to hooks
- **Hook Layer** — Orchestrate state, data fetching, and business logic; return ready-to-consume data
- **Service Layer** — Raw API calls, interceptors, request/response transformations
- **Store Layer** — Global state that truly needs to be global (auth, tenant, UI preferences)

### 2. Feature-Based Modularity
Features are self-contained directories that own their entire vertical slice: components, hooks, services, types, and tests. A feature should be deletable by removing one folder.

### 3. Framework-First Thinking
We leverage Next.js App Router capabilities rather than fighting them:
- Server Components for data fetching where possible
- Streaming and Suspense for progressive rendering
- Route groups for logical organization without affecting URL structure
- Parallel routes for complex layouts (admin sidebar + content)

### 4. Tenant Isolation in the Client
The frontend enforces tenant boundaries at the application layer:
- Every API request includes tenant context (injected by interceptors, never by component code)
- No cross-tenant data in client state — switching tenants clears all cached data
- UI is config-driven: tenant branding, feature flags, and permissions come from a single bootstrap API call

### 5. Performance by Default
- Server Components as the default; Client Components only when interactivity is required
- Bundle splitting at the feature and route level
- Asset optimization (images via Next.js Image, fonts via next/font, CSS via Tailwind purging)

---

## Application Shell Architecture

```
┌────────────────────────────────────────────────────────┐
│                    APPLICATION SHELL                     │
│                                                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │              Next.js App Router                    │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐  │  │
│  │  │ middleware  │  │  layouts   │  │   pages     │  │  │
│  │  │ (auth,      │  │  (shell,   │  │  (routes,   │  │  │
│  │  │  tenant,    │  │   sidebar, │  │   loading,  │  │  │
│  │  │  redirect)  │  │   header)  │  │   error)    │  │  │
│  │  └────────────┘  └────────────┘  └────────────┘  │  │
│  └──────────────────────────────────────────────────┘  │
│                                                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │              Feature Modules                       │  │
│  │                                                    │  │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐           │  │
│  │  │ interviews│ │ questions│ │analytics │  ...      │  │
│  │  │          │ │          │ │          │           │  │
│  │  │ components│ │components│ │components│           │  │
│  │  │ hooks     │ │ hooks    │ │ hooks    │           │  │
│  │  │ services  │ │ services │ │ services │           │  │
│  │  │ types     │ │ types    │ │ types    │           │  │
│  │  └──────────┘ └──────────┘ └──────────┘           │  │
│  └──────────────────────────────────────────────────┘  │
│                                                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │              Shared Infrastructure                 │  │
│  │                                                    │  │
│  │  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐     │  │
│  │  │   UI   │ │ hooks  │ │services│ │ store  │     │  │
│  │  │  kit   │ │        │ │ (api)  │ │(zustand│     │  │
│  │  │sharedcn│ │useAuth │ │http    │ │ stores)│     │  │
│  │  └────────┘ └────────┘ └────────┘ └────────┘     │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────┘
```

---

## Layered Architecture

```
┌─────────────────────────────────────────┐
│  UI LAYER (Components)                   │
│  - Server Components (default)           │
│  - Client Components ('use client')      │
│  - Pages, Layouts, Feature Components    │
│  - Render markup, bind events            │
│  - NO direct API calls                   │
│  - NO business logic                     │
├─────────────────────────────────────────┤
│  HOOK LAYER (Composables)                │
│  - useInterviews(), useQuestions()       │
│  - useAuth(), useTenant()                │
│  - Encapsulate React Query + state       │
│  - Return { data, isLoading, error,      │
│    mutations }                           │
├─────────────────────────────────────────┤
│  SERVICE LAYER (API)                     │
│  - interviewService.getInterviews()      │
│  - Pure functions, no React dependency   │
│  - Request/response type-safe            │
│  - Interceptors handle auth, tenant      │
├─────────────────────────────────────────┤
│  STORE LAYER (Zustand)                   │
│  - Auth store (user, tokens)             │
│  - Tenant store (current tenant, config) │
│  - UI store (sidebar, theme prefs)       │
│  - Only for truly global state           │
└─────────────────────────────────────────┘
```

---

## Two Applications, One Codebase

The platform ships two distinct applications from a single Next.js codebase:

### App 1: Dashboard (`app/(dashboard)/`)
- **Audience:** Platform admins, tenant admins, recruiters
- **Rendering:** Hybrid (Server Components for data-heavy pages, Client Components for interactive widgets)
- **Auth:** JWT-based session with refresh tokens
- **Navigation:** Sidebar + topbar shell layout
- **Performance target:** LCP < 1.5s, TTI < 2s

### App 2: Candidate Interview (`app/(candidate)/`)
- **Audience:** Candidates (unauthenticated, magic-link access)
- **Rendering:** Mostly Client Components (heavy interactivity: WebRTC, timers, media recording)
- **Auth:** Magic-link JWT token in URL
- **Navigation:** Linear, step-by-step; no shell
- **Performance target:** LCP < 1s (minimal JS for first paint), media APIs loaded progressively
