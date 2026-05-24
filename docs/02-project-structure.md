# 2. Project Structure (Next.js App Router)

---

## Full Directory Structure

```
ai-interview-frontend/
├── public/
│   ├── favicon.ico
│   └── static/
│       ├── branding/                    # Default branding assets (fallback)
│       │   ├── logo-default.svg
│       │   └── og-image.png
│       └── icons/                       # App icons, not tenant-specific
│           ├── microphone.svg
│           └── play.svg
│
├── src/
│   ├── app/                             # Next.js App Router (routes + layouts)
│   │   ├── layout.tsx                   # Root layout: providers, fonts, metadata
│   │   ├── not-found.tsx                # 404 page
│   │   ├── error.tsx                    # Global error boundary
│   │   ├── global-error.tsx             # Root-level error (no layout)
│   │   │
│   │   ├── (auth)/                      # Route group — public auth pages
│   │   │   ├── layout.tsx              # Centered card layout
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── signup/
│   │   │   │   └── page.tsx
│   │   │   ├── forgot-password/
│   │   │   │   └── page.tsx
│   │   │   └── verify-email/
│   │   │       └── page.tsx
│   │   │
│   │   ├── (dashboard)/                 # Route group — authenticated dashboard
│   │   │   ├── layout.tsx              # Shell: sidebar + header + content
│   │   │   ├── loading.tsx             # Dashboard shell skeleton
│   │   │   ├── page.tsx                # Dashboard home / overview
│   │   │   │
│   │   │   ├── interviews/
│   │   │   │   ├── page.tsx            # Interview list
│   │   │   │   ├── loading.tsx
│   │   │   │   ├── [id]/
│   │   │   │   │   ├── page.tsx        # Interview detail
│   │   │   │   │   ├── scores/
│   │   │   │   │   │   └── page.tsx    # Scoring results
│   │   │   │   │   └── recordings/
│   │   │   │   │       └── page.tsx    # Playback viewer
│   │   │   │   └── create/
│   │   │   │       └── page.tsx        # Interview builder
│   │   │   │
│   │   │   ├── questions/
│   │   │   │   ├── page.tsx            # Question library
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   ├── templates/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   ├── candidates/
│   │   │   │   └── page.tsx            # Candidate search + history
│   │   │   │
│   │   │   ├── analytics/
│   │   │   │   └── page.tsx
│   │   │   │
│   │   │   ├── settings/
│   │   │   │   ├── page.tsx
│   │   │   │   ├── billing/
│   │   │   │   │   └── page.tsx
│   │   │   │   ├── team/
│   │   │   │   │   └── page.tsx
│   │   │   │   └── api-keys/
│   │   │   │       └── page.tsx
│   │   │   │
│   │   │   └── admin/                  # Platform-admin-only routes
│   │   │       ├── tenants/
│   │   │       │   └── page.tsx
│   │   │       └── overview/
│   │   │           └── page.tsx
│   │   │
│   │   ├── (candidate)/                # Route group — candidate interview flow
│   │   │   ├── layout.tsx             # Minimal layout (no sidebar, tenant branding)
│   │   │   ├── [interviewId]/
│   │   │   │   ├── page.tsx           # Pre-flight checks + consent
│   │   │   │   ├── interview/
│   │   │   │   │   ├── page.tsx       # Interview in-progress
│   │   │   │   │   └── loading.tsx
│   │   │   │   └── complete/
│   │   │   │       └── page.tsx       # Thank you + ETA
│   │   │   └── error.tsx              # Candidate-specific error page
│   │   │
│   │   └── api/                        # Next.js API routes (minimal — proxy only)
│   │       └── health/
│   │           └── route.ts
│   │
│   ├── features/                       # Feature modules (vertical slices)
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   │   ├── LoginForm.tsx
│   │   │   │   ├── SignupForm.tsx
│   │   │   │   ├── ForgotPasswordForm.tsx
│   │   │   │   └── MfaVerification.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useAuth.ts          # Login, logout, refresh, session
│   │   │   │   └── useMfa.ts
│   │   │   ├── services/
│   │   │   │   └── authService.ts      # POST /auth/login, /auth/refresh, etc.
│   │   │   ├── store/
│   │   │   │   └── authStore.ts        # Zustand: user, tokens, isAuthenticated
│   │   │   ├── types/
│   │   │   │   └── index.ts
│   │   │   └── utils/
│   │   │       └── token.ts            # Parse JWT, check expiry, refresh logic
│   │   │
│   │   ├── interviews/
│   │   │   ├── components/
│   │   │   │   ├── InterviewList.tsx
│   │   │   │   ├── InterviewCard.tsx
│   │   │   │   ├── InterviewBuilder.tsx
│   │   │   │   ├── InterviewStatusBadge.tsx
│   │   │   │   ├── CandidateInviteModal.tsx
│   │   │   │   └── InterviewRecorder.tsx  # Candidate-side recording widget
│   │   │   ├── hooks/
│   │   │   │   ├── useInterviews.ts
│   │   │   │   ├── useInterview.ts
│   │   │   │   ├── useInterviewTimer.ts
│   │   │   │   └── useMediaRecorder.ts
│   │   │   ├── services/
│   │   │   │   ├── interviewService.ts
│   │   │   │   └── mediaService.ts
│   │   │   ├── types/
│   │   │   │   └── index.ts
│   │   │   └── utils/
│   │   │       └── interviewStateMachine.ts
│   │   │
│   │   ├── questions/
│   │   │   ├── components/
│   │   │   │   ├── QuestionList.tsx
│   │   │   │   ├── QuestionEditor.tsx
│   │   │   │   ├── QuestionCard.tsx
│   │   │   │   ├── AiQuestionGenerator.tsx
│   │   │   │   └── CategoryTree.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useQuestions.ts
│   │   │   │   └── useAiQuestionGen.ts
│   │   │   ├── services/
│   │   │   │   └── questionService.ts
│   │   │   └── types/
│   │   │       └── index.ts
│   │   │
│   │   ├── scoring/
│   │   │   ├── components/
│   │   │   │   ├── ScoreCard.tsx
│   │   │   │   ├── ScoreBreakdown.tsx
│   │   │   │   ├── DimensionRadar.tsx
│   │   │   │   ├── EvidenceHighlighter.tsx
│   │   │   │   └── CandidateComparison.tsx
│   │   │   ├── hooks/
│   │   │   │   └── useScores.ts
│   │   │   ├── services/
│   │   │   │   └── scoringService.ts
│   │   │   └── types/
│   │   │       └── index.ts
│   │   │
│   │   ├── analytics/
│   │   │   ├── components/
│   │   │   │   ├── DashboardMetrics.tsx
│   │   │   │   ├── FunnelChart.tsx
│   │   │   │   └── PipelineMetrics.tsx
│   │   │   ├── hooks/
│   │   │   │   └── useAnalytics.ts
│   │   │   └── services/
│   │   │       └── analyticsService.ts
│   │   │
│   │   ├── tenants/
│   │   │   ├── components/
│   │   │   │   ├── TenantList.tsx
│   │   │   │   ├── TenantCreateForm.tsx
│   │   │   │   └── TenantUsageCard.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useTenant.ts         # Current tenant context
│   │   │   │   └── useTenants.ts        # Admin: all tenant list
│   │   │   ├── services/
│   │   │   │   └── tenantService.ts
│   │   │   ├── store/
│   │   │   │   └── tenantStore.ts       # Current tenant + branding config
│   │   │   └── types/
│   │   │       └── index.ts
│   │   │
│   │   ├── media/
│   │   │   ├── components/
│   │   │   │   ├── VideoPlayer.tsx
│   │   │   │   ├── AudioPlayer.tsx
│   │   │   │   ├── TranscriptViewer.tsx
│   │   │   │   └── RecordingIndicator.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useVideoRecorder.ts
│   │   │   │   ├── useAudioRecorder.ts
│   │   │   │   └── useMediaUpload.ts
│   │   │   ├── services/
│   │   │   │   └── mediaService.ts
│   │   │   └── utils/
│   │   │       ├── chunkedUpload.ts
│   │   │       └── mediaConstraints.ts
│   │   │
│   │   └── billing/
│   │       ├── components/
│   │       │   ├── PlanCard.tsx
│   │       │   ├── BillingHistory.tsx
│   │       │   ├── UsageMeter.tsx
│   │       │   └── PaymentMethodForm.tsx
│   │       ├── hooks/
│   │       │   └── useBilling.ts
│   │       └── services/
│   │           └── billingService.ts
│   │
│   ├── components/                     # Shared components (not feature-specific)
│   │   ├── ui/                         # shadcn/ui generated primitives
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── table.tsx
│   │   │   ├── card.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── tabs.tsx
│   │   │   └── ...                     # ~30-40 primitives
│   │   │
│   │   ├── layout/
│   │   │   ├── DashboardShell.tsx       # Sidebar + header + main
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── Breadcrumbs.tsx
│   │   │   ├── PageContainer.tsx
│   │   │   └── EmptyState.tsx
│   │   │
│   │   ├── data-display/
│   │   │   ├── DataTable.tsx           # Generic table with sort, filter, pagination
│   │   │   ├── StatCard.tsx
│   │   │   ├── StatusBadge.tsx
│   │   │   └── Timeline.tsx
│   │   │
│   │   ├── feedback/
│   │   │   ├── ErrorDisplay.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   └── PageLoading.tsx
│   │   │
│   │   └── branding/
│   │       ├── TenantLogo.tsx
│   │       └── TenantThemeProvider.tsx
│   │
│   ├── hooks/                          # Shared hooks (not feature-specific)
│   │   ├── useDebounce.ts
│   │   ├── useMediaQuery.ts
│   │   ├── usePagination.ts
│   │   ├── useLocalStorage.ts
│   │   └── useIntersectionObserver.ts
│   │
│   ├── services/                       # Shared API infrastructure
│   │   ├── http.ts                     # Axios instance, interceptors, base config
│   │   ├── types.ts                    # API envelope types, pagination types
│   │   └── queryKeys.ts               # Centralized React Query key factory
│   │
│   ├── store/                          # Global Zustand stores (only cross-feature state)
│   │   ├── uiStore.ts                 # Sidebar state, theme, layout prefs
│   │   └── index.ts
│   │
│   ├── lib/                            # Pure utility functions
│   │   ├── utils.ts                    # cn(), formatDate(), etc.
│   │   ├── constants.ts
│   │   ├── validators.ts              # Zod schemas
│   │   └── tenant.ts                  # Tenant context resolution helpers
│   │
│   ├── config/                         # App configuration
│   │   ├── env.ts                      # Type-safe env vars
│   │   ├── routes.ts                   # Route path constants
│   │   └── site.ts                     # App metadata
│   │
│   └── types/                          # Shared TypeScript types
│       ├── api.ts                      # API response envelope
│       ├── auth.ts                     # User, Role, JWT claims
│       ├── tenant.ts                   # Tenant, TenantConfig
│       └── common.ts                   # Pagination, sorting, filters
│
├── tests/
│   ├── unit/                           # Jest unit tests
│   ├── integration/                    # RTL component tests
│   └── e2e/                            # Playwright E2E tests
│
├── .env.example
├── .eslintrc.js
├── .prettierrc
├── components.json                     # shadcn/ui config
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── vitest.config.ts
└── package.json
```

---

## Folder Responsibilities

| Directory | Purpose | Can Import From | Notes |
|---|---|---|---|
| `app/` | Routes, layouts, page entry points | `features/`, `components/`, `hooks/`, `services/`, `store/`, `lib/` | Pages should be thin; delegate to feature components |
| `features/` | Self-contained vertical slices | `components/`, `hooks/`, `services/`, `store/`, `lib/` | Features should NOT import from other features |
| `components/` | Shared UI and layout components | `hooks/`, `lib/` | No business logic; no API calls |
| `hooks/` | Shared hooks | `services/`, `store/`, `lib/` | No JSX |
| `services/` | API client, query keys | `lib/` | No React imports |
| `store/` | Zustand stores | `lib/` | Only cross-feature state |
| `lib/` | Pure utilities | Nothing except npm packages | No side effects |

### Import Rule Summary
```
app/page.tsx          → can import from features/, components/, hooks/
features/x/hooks/     → can import from services/, store/
features/x/services/  → can import from services/http.ts, lib/
components/ui/        → can import from lib/ only
lib/                  → can import from npm packages only
```

---

## Naming Conventions

| Element | Convention | Example |
|---|---|---|
| Files (components) | PascalCase | `InterviewBuilder.tsx` |
| Files (hooks) | camelCase, `use` prefix | `useInterviews.ts` |
| Files (services) | camelCase, `Service` suffix | `interviewService.ts` |
| Files (stores) | camelCase, `Store` suffix | `authStore.ts` |
| Files (types) | camelCase | `index.ts` (barrel export) |
| Files (utils) | camelCase | `chunkedUpload.ts` |
| Directories | kebab-case | `ai-question-generator/` |
| Components | PascalCase, descriptive | `<InterviewStatusBadge />` |
| Hooks | camelCase, `use` prefix | `useInterview(id)` |
| Functions | camelCase, verb-led | `createInterview()`, `fetchTenants()` |
| Types/Interfaces | PascalCase, no prefix | `Interview`, `ScoreBreakdown` |
| React Query keys | array, feature:action:params | `['interviews', 'list', { status }]` |
| Route params | camelCase | `[interviewId]`, `[tenantId]` |
| CSS classes | Tailwind utility classes | No custom CSS unless necessary |
| ENV variables | `NEXT_PUBLIC_` prefix for client | `NEXT_PUBLIC_API_URL` |