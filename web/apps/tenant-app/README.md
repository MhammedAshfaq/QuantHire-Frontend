# Tenant App — QuantHire (COE)

Tenant Dashboard + Interview Management portal for recruiters and interviewers.

## Prerequisites

- **Node.js** >= 20.0.0
- **pnpm** >= 9.0.0
- Backend API running (default: `http://localhost:8080/api/v1`)

## Quick Start

```bash
# From monorepo root
cd Ai-Recruitment

# Install all dependencies (first time only)
pnpm install

# Start tenant app (port 3001)
pnpm dev:tenant
```

Open [http://localhost:3001](http://localhost:3001).

## Environment Variables

Copy `.env.example` to `.env.local` and adjust:

| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080/api/v1` | Backend API base URL |
| `NEXT_PUBLIC_APP_ENV` | `development` | `development` / `staging` / `production` |
| `NEXT_PUBLIC_APP_NAME` | `QuantHire — Tenant` | App display name |

## Available Scripts

```bash
pnpm dev          # Start dev server (port 3001)
pnpm build        # Production build
pnpm start        # Start production server
pnpm lint         # Run ESLint
pnpm lint:fix     # Auto-fix lint issues
pnpm type-check   # Run TypeScript type checking
pnpm test         # Run unit/component tests
pnpm test:watch   # Run tests in watch mode
```

## Folder Structure

```
web/apps/tenant-app/
├── app/                     # Next.js App Router (routes + layouts)
│   ├── (auth)/login/        # Public login page
│   ├── (dashboard)/         # Authenticated dashboard routes
│   │   ├── dashboard/       # Overview & stats
│   │   ├── interviews/      # Interview list + detail
│   │   │   └── [id]/        # Single interview view
│   │   ├── candidates/      # Candidate management
│   │   └── settings/        # Tenant settings & branding
│   └── api/                 # API routes (minimal)
├── features/                # Feature modules
│   ├── auth/                # Authentication feature
│   │   ├── components/      # LoginForm
│   │   ├── auth.api.ts      # API service functions
│   │   ├── auth.types.ts     # TypeScript types
│   │   └── auth.store.ts    # Zustand store
│   └── interview/           # Interview feature (showcase module)
│       ├── components/      # InterviewCard, StatusBadge, CreateModal
│       ├── interview.api.ts  # API service functions
│       ├── interview.types.ts # TypeScript types
│       ├── interview.hooks.ts # React Query hooks
│       └── interview.store.ts # UI state store
├── components/              # Shared components
│   └── providers/           # React context providers
├── config/                  # App configuration
├── services/                # API infrastructure (query client)
├── types/                   # Shared TypeScript types
└── __tests__/               # Test files
```

## Feature Module Pattern

Each feature follows the COE-standard module structure:

```
features/interview/
├── components/          # React components (UI layer)
├── interview.api.ts     # Service layer — raw API calls
├── interview.hooks.ts   # Hook layer — React Query + business logic
├── interview.store.ts   # Store layer — UI state (NOT server data)
└── interview.types.ts   # TypeScript types & interfaces
```

### Layer Rules
- **Components** render markup, delegate to hooks — NO direct API calls
- **Hooks** orchestrate data fetching + state, return ready data — NO JSX
- **Services** pure API functions — NO React imports
- **Store** only local UI state — server data lives in React Query cache

## Key Dependencies

| Package | Purpose |
|---|---|
| `@coe/ui` | Shared UI components (Button, Input, Modal, Card, Table, TenantProvider) |
| `@coe/utils` | Shared utilities (API client, auth, formatting, validation, tenant, logging) |
| `@coe/config` | Shared constants (API config, auth config, query keys, routes) |
| `zustand` | State management |
| `@tanstack/react-query` | Server state & data fetching |
| `react-hot-toast` | Toast notifications |