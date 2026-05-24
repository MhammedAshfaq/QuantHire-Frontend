# QuantHire — Technical Documentation

## Overview

QuantHire is an AI-powered recruitment platform built as a multi-tenant SaaS application. The frontend is split into two independent Next.js applications under a pnpm monorepo:

| Application | Directory | Purpose |
|---|---|---|
| **Admin Panel** | `web/apps/admin-app/` | Platform-wide administration — tenant management, user oversight, system settings |
| **Tenant Panel** | `web/apps/tenant-app/` | Per-organization recruitment workflow — interviews, candidates, analytics |

## Documentation Structure

```
documents/
├── README.md
├── admin-app/
│   ├── 01-LLD.md                 # Low-Level Design
│   ├── 02-component-structure.md  # Component & Folder Structure
│   └── 03-screen-flow.md          # Screen Flow & Navigation
└── tenant-app/
    ├── 01-LLD.md                 # Low-Level Design
    ├── 02-component-structure.md  # Component & Folder Structure
    └── 03-screen-flow.md          # Screen Flow & Navigation
```

## Shared Infrastructure

Both apps consume the same shared packages from the monorepo:

| Package | Path | Contents |
|---|---|---|
| `@coe/ui` | `web/packages/ui/` | Shared UI components (Table, Button, Input, Card, Modal, TenantProvider, ErrorBoundary) |
| `@coe/utils` | `web/packages/utils/` | Shared utilities (apiClient, auth helpers, formatting, validation, logging) |
| `@coe/config` | `web/packages/config/` | Shared constants (APP_CONFIG, API_CONFIG, QUERY_KEYS, ROUTES, ROLES, Tailwind preset) |

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript 5.7 |
| Styling | Tailwind CSS 3 |
| Client State | Zustand 5 |
| Server State | TanStack React Query 5 |
| HTTP | Axios 1.7 (via `@coe/utils`) |
| Testing | Jest 30 + @testing-library/react |
| Monorepo | pnpm workspaces + Turborepo |
