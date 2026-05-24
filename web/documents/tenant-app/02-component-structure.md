# Tenant Panel — Component & Folder Structure

## 1. Complete Directory Tree

```
tenant-app/
├── app/
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx              # Login page with LoginForm + stats display
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   │   └── page.tsx              # Dashboard — stats, pipeline, velocity, recent interviews
│   │   ├── interviews/
│   │   │   ├── [id]/
│   │   │   │   └── page.tsx          # Interview detail — questions, feedback, actions
│   │   │   └── page.tsx              # Interview list — Table + filters + CreateInterviewModal
│   │   ├── candidates/
│   │   │   └── page.tsx              # Candidate list — search, filter, CRUD
│   │   ├── notifications/
│   │   │   └── page.tsx              # Notification center — filterable list
│   │   ├── settings/
│   │   │   └── page.tsx              # Workspace settings — 4-tab layout
│   │   └── layout.tsx                # Dashboard shell — sidebar, header, quick nav pills
│   ├── layout.tsx                    # Root layout — providers, fonts, metadata
│   ├── globals.css                   # Tailwind directives + custom styles
│   └── middleware.ts                 # Auth guard + tenant subdomain
│
├── components/
│   ├── providers/
│   │   └── index.tsx                  # Composition root: ThemeProvider > QueryClient > TenantProvider > TenantHydrator > ErrorBoundary > Toaster
│   └── theme-provider.tsx             # ThemeContext — light/dark, localStorage('tenant-theme')
│
├── features/
│   ├── auth/
│   │   ├── components/
│   │   │   └── LoginForm.tsx           # Login form with validation (uses direct fetch)
│   │   ├── auth.api.ts                 # API functions: login, me, logout, refreshToken
│   │   ├── auth.store.ts               # Zustand store: user, isAuthenticated, isLoading
│   │   └── auth.types.ts               # Types: LoginRequest, LoginResponse, AuthUser
│   │
│   └── interview/
│       ├── components/
│       │   ├── CreateInterviewModal.tsx # Modal form for scheduling interviews
│       │   ├── InterviewCard.tsx        # Single interview card display
│       │   └── InterviewStatusBadge.tsx # Color-coded status pill
│       ├── interview.api.ts            # CRUD + submitFeedback API endpoints
│       ├── interview.hooks.ts          # React Query hooks (useInterviews, useCreateInterview, etc.)
│       ├── interview.store.ts          # UI-only Zustand: filters, search, modal
│       └── interview.types.ts          # Domain types: Interview, InterviewQuestion, InterviewStatus, etc.
│
├── services/
│   └── query-client.ts                 # TanStack QueryClient factory (dev/prod config)
│
├── types/
│   └── index.ts                        # Shared types: ApiResponse, PaginatedResponse, DashboardStats, etc.
│
├── config/
│   └── index.ts                        # Re-exports from @coe/config
│
├── __tests__/
│   └── sample.test.tsx                # Basic test setup
│
├── public/
│   ├── tenant-login.webp              # Login page background
│   └── favicon.jpg                    # Favicon
│
├── .env / .env.example                # Environment variables
├── next.config.ts                     # Next.js config (transpile monorepo packages)
├── tailwind.config.ts                 # Tailwind (extends shared preset)
├── tsconfig.json                      # TypeScript config
├── jest.config.ts / jest.setup.ts     # Jest configuration
└── package.json                       # Dependencies
```

## 2. Component Hierarchy

```
<RootLayout> (app/layout.tsx)
  └── <Providers> (components/providers/index.tsx)
      ├── <ThemeProvider>
      ├── <QueryClientProvider>
      ├── <TenantProvider>
      ├── <TenantHydrator>
      ├── <ErrorBoundary>
      ├── <Toaster>
      │
      ├── [Auth Routes] (app/(auth)/)
      │   └── <LoginPage>
      │       └── <LoginForm> (features/auth/components/LoginForm.tsx)
      │
      └── [Dashboard Routes] (app/(dashboard)/)
          └── <DashboardLayout> (app/(dashboard)/layout.tsx)
              ├── <Sidebar>
              │   ├── Brand (QH logo + QuantHire)
              │   ├── CollapseToggle (desktop only)
              │   ├── NavLink[] (Dashboard, Interviews, Candidates, Notifications, Settings)
              │   └── UserProfile (avatar + name + email)
              ├── <Header>
              │   ├── MobileMenuToggle (hamburger — lg:hidden)
              │   ├── Breadcrumb (hidden on mobile)
              │   ├── QuickNavPills (desktop: Overview | Interviews)
              │   ├── ThemeToggle
              │   ├── NotificationBell (with badge)
              │   └── <UserDropdown>
              │       ├── UserInfo
              │       ├── [Settings]
              │       └── [Sign out]
              └── <main> (page-content)
                  │
                  ├── <DashboardPage>
                  │   ├── StatCard[] (4: Active Interviews, Total Candidates, Completed, Upcoming)
                  │   ├── AI-Powered Insights
                  │   │   ├── CandidatePipeline (4-stage funnel)
                  │   │   └── HiringVelocity (4-stage timing bars)
                  │   ├── RecentInterviews (table with clickable rows + status badges)
                  │   └── QuickActions (Schedule Interview, View Candidates, Configure Settings)
                  │
                  ├── <InterviewsPage>
                  │   ├── Page header + <Button> "Schedule Interview"
                  │   ├── StatusFilterTabs (All | Scheduled | In Progress | Completed | Cancelled)
                  │   ├── <Input> search (candidate name or position)
                  │   ├── <Table> (from @coe/ui) with columns: Candidate, Position, Date, Status, Score, Actions
                  │   └── <CreateInterviewModal> (conditional render)
                  │       └── Form: candidate select, date/time, questions
                  │
                  ├── <InterviewDetailPage> [id]
                  │   ├── Back button
                  │   ├── <Card> — Header (candidate, position, status badge, score)
                  │   ├── <Card> — Questions list
                  │   │   └── QuestionCard[] (type badge, question text, answer, score)
                  │   ├── <Card> — Feedback (overall score, strengths/weaknesses, notes, recommendation)
                  │   └── StatusActions (Start Interview / Reschedule / Complete / Cancel)
                  │
                  ├── <CandidatesPage>
                  │   ├── Page header + <button> "Add Candidate"
                  │   ├── <Input> search (name, email, position)
                  │   ├── StatusFilterPills (All | Active | Hired | Rejected | On Hold)
                  │   ├── Count label
                  │   └── CandidateCard[]
                  │       ├── Avatar (first letter, gradient)
                  │       ├── Name + Email
                  │       ├── Position
                  │       ├── StatusBadge
                  │       ├── Applied date
                  │       └── Actions: [View] [Remove] (hover reveal)
                  │
                  ├── <NotificationsPage>
                  │   ├── Header + unread badge + [Mark all read]
                  │   ├── FilterTabs (All | Unread | Interview | Candidate)
                  │   └── NotificationCard[]
                  │       ├── TypeIcon (system/interview/candidate/security)
                  │       ├── Title (bold if unread) + blue dot
                  │       ├── Description
                  │       ├── Type badge + timestamp
                  │       └── [Mark read] button
                  │
                  └── <SettingsPage>
                      ├── Header (title + subtitle)
                      ├── TabNav (Company Profile | Branding | Interview Settings | Notifications)
                      └── TabContent[]
                          ├── CompanyProfile (name, industry, size, website)
                          ├── Branding (primary color picker, logo URL, live preview)
                          ├── InterviewSettings (duration, score threshold, auto-schedule, reminder)
                          └── Notifications (4 toggles: new candidate, interview completed, score ready, weekly report)
```

## 3. Component Design Patterns

### Pattern 1: Feature-Sliced Layering
```
interview.types.ts  →  interview.api.ts  →  interview.hooks.ts  →  Components
                                          →  interview.store.ts →  Components (UI state only)
```

### Pattern 2: Custom Hooks as Facade
Components import hooks, not API or store directly:
```typescript
// In component:
import { useInterviews } from '@/features/interview/interview.hooks';
const { data, isLoading } = useInterviews({ status: 'scheduled' });
```

### Pattern 3: Zustand for UI-Only State
```typescript
// Store holds only UI concerns — NOT server data
interface InterviewUIState {
  selectedStatus: InterviewStatus | null;  // filter state
  searchQuery: string;                      // search input
  isCreateModalOpen: boolean;               // modal visibility
}
```

### Pattern 4: Shared UI Components
Uses `@coe/ui` library components for consistency:
- `Table` — generic typed table with column renderers
- `Button` — variants: primary, outline, ghost, danger; sizes: sm, md, lg
- `Input` — with leftIcon support and consistent styling
- `Card` — with title, padding props
- `Modal` — used in CreateInterviewModal
- `TenantProvider` / `ErrorBoundary` — infrastructure

## 4. Shared vs. Feature Components

| Directory | Scope | Examples |
|---|---|---|
| `components/` | App-wide infrastructure | Providers, ThemeProvider |
| `features/*/components/` | Domain-specific UI | LoginForm, InterviewStatusBadge, CreateInterviewModal |
| `@coe/ui` | Cross-app shared UI | Table, Button, Input, Card, Modal |

## 5. CSS Architecture

| Aspect | Implementation |
|---|---|
| Framework | Tailwind CSS 3 with shared monorepo preset |
| Custom Classes | `.page-container`, `.page-header`, `.page-title`, `.page-subtitle` in globals.css |
| Dark Mode | Tailwind `dark:` variants + CSS custom properties |
| Animations | Tailwind config: `fade-in`, `slide-up`, `float`, `orbit`, `gradient-shift` |
| Shadows | Custom scale: `shadow-card`, `shadow-card-hover`, `shadow-modal`, `shadow-glow` |
| Responsive | Mobile-first with `sm:`, `md:`, `lg:`, `xl:` breakpoints |
