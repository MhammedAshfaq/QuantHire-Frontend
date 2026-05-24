# Admin App — QuantHire (COE)

Super Admin / Organizer panel for managing tenants, users, and platform-wide configuration.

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

# Start admin app (port 3000)
pnpm dev:admin
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

Copy `.env.example` to `.env.local` and adjust:

| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080/api/v1` | Backend API base URL |
| `NEXT_PUBLIC_APP_ENV` | `development` | `development` / `staging` / `production` |
| `NEXT_PUBLIC_APP_NAME` | `QuantHire — Admin` | App display name |

## Available Scripts

```bash
pnpm dev          # Start dev server (port 3000)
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
web/apps/admin-app/
├── app/                     # Next.js App Router (routes + layouts)
│   ├── (auth)/login/        # Public login page
│   ├── (dashboard)/         # Authenticated dashboard routes
│   │   ├── dashboard/       # Overview & stats
│   │   ├── tenants/         # Tenant management
│   │   ├── users/           # User management
│   │   └── settings/        # Platform settings
│   └── api/                 # API routes (minimal)
├── features/                # Feature modules
│   └── auth/                # Authentication feature
│       ├── components/      # LoginForm
│       ├── auth.api.ts      # API service functions
│       ├── auth.types.ts     # TypeScript types
│       └── auth.store.ts    # Zustand store
├── components/              # Shared components
│   └── providers/           # React context providers
├── config/                  # App configuration
├── services/                # API infrastructure (query client)
├── types/                   # Shared TypeScript types
└── __tests__/               # Test files
```

## Key Dependencies

| Package | Purpose |
|---|---|
| `@coe/ui` | Shared UI components (Button, Input, Modal, Card, Table, etc.) |
| `@coe/utils` | Shared utilities (API client, auth, formatting, validation, logging) |
| `@coe/config` | Shared constants (API config, auth config, query keys, routes) |
| `zustand` | State management |
| `@tanstack/react-query` | Server state & data fetching |
| `react-hot-toast` | Toast notifications |