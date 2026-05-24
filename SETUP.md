# QuantHire — Frontend Monorepo Setup Guide

COE-standard monorepo with two Next.js applications and shared packages.

---

## Prerequisites

| Tool | Minimum Version | Check |
|---|---|---|
| Node.js | 20.0.0 | `node -v` |
| pnpm | 9.0.0 | `pnpm -v` |

Install pnpm globally if needed:
```bash
npm install -g pnpm@latest
```

---

## Quick Start

```bash
# 1. Install all dependencies
pnpm install

# 2a. Start the Admin App (port 3000)
pnpm dev:admin

# 2b. Start the Tenant App (port 3001) — in another terminal
pnpm dev:tenant

# Or run both concurrently
pnpm dev
```

---

## Project Structure

```
Ai-Recruitment/
├── web/
│   ├── apps/
│   │   ├── admin-app/          # Super Admin / Organizer Panel (port 3000)
│   │   │   └── README.md       # App-specific setup & folder docs
│   │   └── tenant-app/         # Tenant Dashboard + Interview (port 3001)
│   │       └── README.md       # App-specific setup & folder docs
│   ├── packages/
│   │   ├── ui/                 # Shared UI components (Button, Input, Modal, etc.)
│   │   ├── utils/              # Shared utilities (API client, auth, formatting, etc.)
│   │   └── config/             # Shared config (Tailwind preset, constants, ESLint, TS)
│   └── docs/                   # Frontend architecture & design docs
│       ├── 01-frontend-architecture-overview.md
│       ├── 02-project-structure.md
│       ├── ...                 # 17 frontend docs
│       └── 17-mvp-vs-production-roadmap.md
│
├── backend/                # Backend (empty — to be populated)
│
├── docs/                   # Product documentation
│   ├── 01-product-vision-and-goals.md
│   ├── 02-functional-requirements.md
│   ├── ...                 # Product-level docs
│   └── 17-resume-portfolio-summary.md
│
├── turbo.json              # Turborepo pipeline config
├── pnpm-workspace.yaml     # Workspace definition
├── tsconfig.base.json      # Shared TypeScript config
├── .eslintrc.json          # Root ESLint config
├── .prettierrc             # Root Prettier config
├── .husky/                 # Git hooks
└── package.json            # Root package.json (scripts + workspace)
```

---

## Available Commands

| Command | Description |
|---|---|
| `pnpm dev:admin` | Start admin app on port 3000 |
| `pnpm dev:tenant` | Start tenant app on port 3001 |
| `pnpm dev` | Start both apps concurrently |
| `pnpm build` | Build all apps and packages |
| `pnpm build:admin` | Build only admin app |
| `pnpm build:tenant` | Build only tenant app |
| `pnpm lint` | Lint all apps and packages |
| `pnpm lint:fix` | Auto-fix lint issues |
| `pnpm format` | Format all files with Prettier |
| `pnpm format:check` | Check formatting (CI) |
| `pnpm type-check` | Run TypeScript type checking |
| `pnpm test` | Run all tests |
| `pnpm validate` | Full validation (lint + format + type-check + test) |
| `pnpm clean` | Remove all build artifacts |

---

## Environment Variables

Each app has its own `.env.example`. Copy to `.env.local` before running:

### Admin App (`web/apps/admin-app/.env.example`)
```bash
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
NEXT_PUBLIC_APP_ENV=development
NEXT_PUBLIC_APP_NAME=QuantHire — Admin
```

### Tenant App (`web/apps/tenant-app/.env.example`)
```bash
NEXT_PUBLIC_API_URL=http://localhost:8080/api/v1
NEXT_PUBLIC_APP_ENV=development
NEXT_PUBLIC_APP_NAME=QuantHire — Tenant
```

---

## Two Apps, One Codebase

### Admin App (`localhost:3000`)
- **Audience:** Platform/Super admins
- **Purpose:** Manage tenants, users, platform settings
- **Routes:** Dashboard, Tenants, Users, Settings
- **Shared packages used:** `@coe/ui`, `@coe/utils`, `@coe/config`

### Tenant App (`localhost:3001`)
- **Audience:** Tenant admins, recruiters, interviewers
- **Purpose:** Manage interviews, candidates, tenant settings + branding
- **Routes:** Dashboard, Interviews, Candidates, Settings
- **Shared packages used:** `@coe/ui`, `@coe/utils`, `@coe/config`
- **Special:** Dynamic tenant branding via CSS custom properties

---

## Shared Packages

| Package | Import Path | Contents |
|---|---|---|
| `@coe/ui` | `@coe/ui/Button`, `@coe/ui/Card`, etc. | Button, Input, Modal, Card, Table, TenantProvider, ErrorBoundary, LoadingSkeleton |
| `@coe/utils` | `@coe/utils/api`, `@coe/utils/auth`, etc. | API client with interceptors, JWT utilities, formatters, validators, tenant helpers, logger |
| `@coe/config` | `@coe/config/constants`, etc. | App config, API config, auth config, query keys, routes, roles, Tailwind preset |

---

## Docker

Build and run both apps:

```bash
docker compose build
docker compose up -d
```

Or build/run a single app:

```bash
docker compose up admin-app -d
docker compose up tenant-app -d
```

The Dockerfile uses multi-stage builds — `admin-runner` (port 3000) and `tenant-runner` (port 3001). Set environment via `.env` file or `docker-compose.yml`.

---

## Git Workflow

```bash
# Pre-commit hooks run automatically via Husky:
# 1. ESLint --fix on staged .ts/.tsx files
# 2. Prettier --write on staged files

# Manual validation before pushing:
pnpm validate
```

---

## Architecture Notes

This monorepo follows the architecture documented in `web/docs/`. Key principles:

1. **Layered Architecture** — UI → Hooks → Services → Store
2. **Feature-Based Modules** — Each feature owns its full vertical slice
3. **Import Rules** — Pages import from features; features DON'T import from each other
4. **Tenant Isolation** — Tenant context injected by middleware/interceptors, not component code
5. **Performance** — Server Components default, Client Components only when interactive