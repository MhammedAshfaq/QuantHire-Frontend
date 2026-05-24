# Admin Panel — Component & Folder Structure

## 1. Complete Directory Tree

```
admin-app/
├── app/
│   ├── (auth)/
│   │   └── login/
│   │       └── page.tsx              # Login page (inline form, no LoginForm usage)
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   │   └── page.tsx              # Platform dashboard — metrics, pipeline, activity
│   │   ├── interviews/
│   │   │   └── page.tsx              # Interview test drive — 3-step wizard
│   │   ├── notifications/
│   │   │   └── page.tsx              # Notification center — filterable list
│   │   ├── settings/
│   │   │   └── page.tsx              # Platform settings — 4-tab configuration
│   │   ├── tenants/
│   │   │   └── page.tsx              # Tenant management — CRUD with inline add panel
│   │   ├── users/
│   │   │   └── page.tsx              # User management — invite panel + table
│   │   └── layout.tsx                # Dashboard shell — sidebar, header, dropdown
│   ├── layout.tsx                    # Root layout — providers, fonts, metadata
│   ├── globals.css                   # Tailwind directives + custom animations
│   └── middleware.ts                 # Auth guard middleware
│
├── components/
│   ├── providers/
│   │   └── index.tsx                  # Composition root — ThemeProvider, QueryClient, ErrorBoundary, TenantProvider, Toaster
│   └── theme-provider.tsx             # ThemeContext — light/dark with localStorage persistence
│
├── features/
│   └── auth/
│       ├── components/
│       │   └── LoginForm.tsx          # Reusable login form (currently not imported by page)
│       ├── auth.api.ts                # API functions: login, me, logout, refreshToken
│       ├── auth.store.ts              # Zustand store: user, isAuthenticated, isLoading
│       └── auth.types.ts              # Types: LoginRequest, LoginResponse, UserProfile
│
├── services/
│   └── query-client.ts               # TanStack QueryClient factory
│
├── types/
│   └── index.ts                      # Global types: ApiResponse, PaginatedResponse, DashboardStats, etc.
│
├── config/
│   └── index.ts                      # Re-exports from @coe/config
│
├── __tests__/
│   └── sample.test.tsx              # Basic test setup verification
│
├── public/
│   ├── admin-login.png              # Login page background
│   └── favicon.jpg                  # Favicon
│
├── .env / .env.example              # Environment variables
├── next.config.ts                   # Next.js configuration
├── tailwind.config.ts               # Tailwind (extends shared preset)
├── tsconfig.json                    # TypeScript (extends base)
├── jest.config.ts / jest.setup.ts   # Jest configuration
└── package.json                     # Dependencies
```

## 2. Component Hierarchy

```
<RootLayout> (app/layout.tsx)
  └── <Providers> (components/providers/index.tsx)
      ├── <ThemeProvider>
      ├── <ErrorBoundary>
      ├── <QueryClientProvider>
      ├── <TenantProvider>
      ├── <Toaster>
      │
      ├── [Auth Routes] (app/(auth)/)
      │   └── <LoginPage> (inline form — does NOT use LoginForm component)
      │
      └── [Dashboard Routes] (app/(dashboard)/)
          └── <DashboardLayout> (app/(dashboard)/layout.tsx)
              ├── <Sidebar>
              │   ├── Brand (QH logo + name)
              │   ├── CollapseToggle
              │   ├── NavItem[] (Dashboard, Tenants, Users, Interview Test, Notifications, Settings)
              │   └── UserProfile (avatar + name + email)
              ├── <Header>
              │   ├── MobileMenuToggle
              │   ├── Breadcrumb
              │   ├── ThemeToggle
              │   ├── NotificationBell (with badge count)
              │   └── <UserDropdown>
              │       ├── UserInfo
              │       ├── Settings link
              │       └── Sign out button
              └── <main> (page-content)
                  ├── DashboardPage
                  │   ├── MetricCard[] (4 cards)
                  │   ├── CandidatePipeline
                  │   ├── TopSkillsDemand
                  │   ├── RecentActivityTable
                  │   └── QuickActions[]
                  ├── TenantsPage
                  │   ├── InlineAddPanel (expandable form)
                  │   ├── StatsBar (total, active, inactive, suspended)
                  │   ├── SearchInput + FilterPills
                  │   └── Table (sortable columns with actions)
                  ├── UsersPage
                  │   ├── InvitePanel (expandable form)
                  │   ├── SearchInput + RoleDropdown
                  │   └── Table (with avatar + badges)
                  ├── NotificationsPage
                  │   ├── Header (title + unread badge + mark all read)
                  │   ├── FilterTabs (All, Unread, System, User)
                  │   └── NotificationList
                  │       └── NotificationCard[]
                  │           ├── TypeIcon
                  │           ├── Title + Description
                  │           ├── Timestamp + Type badge
                  │           └── MarkRead button
                  ├── SettingsPage
                  │   ├── Tabs (General, Security, Notifications, API)
                  │   ├── GeneralTab (app name, email, language)
                  │   ├── SecurityTab (timeout, MFA toggle, password policy)
                  │   ├── NotificationsTab (4 toggle rows)
                  │   └── APITab (api key, webhook URL)
                  └── InterviewTestPage
                      ├── SetupStep (candidate info, position, categories)
                      ├── QuestionsStep (progress bar, AI response simulation)
                      └── ResultsStep (score, feedback, breakdown)
```

## 3. Component Design Patterns

### Pattern 1: Self-Contained Pages
Most pages (tenants, users, notifications, settings) are standalone `'use client'` components with:
- Internal `useState` for all data management
- Inline type definitions
- No prop drilling beyond direct children
- Toast-based feedback for all actions

### Pattern 2: Expandable Inline Panels
Used in Tenants (Add Tenant) and Users (Invite User):
```typescript
const [showAddPanel, setShowAddPanel] = useState(false);
// Conditional render: {showAddPanel && <div>...</div>}
// Animated with animate-slide-up class
```

### Pattern 3: Tabbed Settings
The Settings page uses a `useState<Tab>` to switch between 4 configuration tabs, each rendered conditionally:
```typescript
const [activeTab, setActiveTab] = useState<Tab>('general');
{activeTab === 'general' && <GeneralTab />}
{activeTab === 'security' && <SecurityTab />}
// etc.
```

### Pattern 4: 3-Step Wizard
Interview Test Drive uses a state machine pattern:
```typescript
type Step = 'setup' | 'questions' | 'results';
const [step, setStep] = useState<Step>('setup');
```

## 4. Shared Components (from `@coe/ui`)

| Component | Usage |
|---|---|
| `ErrorBoundary` | Wraps entire app in Providers |
| `TenantProvider` | Multi-tenant context Provider |

## 5. CSS Architecture

- **Framework**: Tailwind CSS 3 (utility-first)
- **Custom Animations**: Defined in `globals.css` (fade-in, slide-up, float, orbit, gradient-shift)
- **Dark Mode**: Tailwind `dark:` variants + CSS custom properties
- **Layout Classes**: `.page-container`, `.page-header`, `.page-title`, `.page-subtitle` in globals.css
- **Shadow Scale**: `shadow-sm`, `shadow-card`, `shadow-card-hover`, `shadow-modal`, `shadow-glow` in Tailwind config
