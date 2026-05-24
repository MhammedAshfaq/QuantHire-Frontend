# 17. MVP vs Production Roadmap

---

## Phase 1: MVP Frontend (Months 1-4)

### Goal
Functional dashboard + candidate interview flow for text-only interviews. Single tenant at a time (platform owner tests with one company).

### Scope

| Module | MVP Scope | What's Deferred |
|---|---|---|
| **Auth** | Login, signup, logout, JWT handling | MFA UI, SSO login flow |
| **Dashboard Shell** | Sidebar nav, header, basic routing | Breadcrumbs, command palette, keyboard shortcuts |
| **Interviews** | List view, create interview form, basic detail page | Drag-drop template builder, rich scheduling |
| **Question Library** | Table view, create/edit text questions | AI question generation UI, category tree |
| **Candidate Flow** | Text-only responses, magic link access, autosave, timer | Video/audio recording, offline resilience, pre-flight checks |
| **Scoring** | Simple score display (single number) | Dimension breakdown, radar charts, evidence highlighting, explainability |
| **Analytics** | None (replaced by "Coming Soon" card) | Full analytics dashboard |
| **Tenant Branding** | Hardcoded platform branding only | Dynamic CSS custom properties, logo upload, custom domains |
| **Public API** | None | API docs playground, SDK examples |
| **Billing UI** | Stripe Checkout redirect (no embedded UI) | Plan management dashboard, usage meters, invoice history |
| **Admin Panel** | None | Tenant management, platform analytics |
| **Responsive** | Desktop-only (1280px+) | Tablet, mobile responsive |

### Tech Stack (MVP)
- Next.js 15 (App Router)
- TypeScript strict mode
- Tailwind CSS + shadcn/ui primitives
- React Query (basic setup)
- Zustand (auth store only)
- React Hook Form + Zod
- Axios with interceptors

### What's Intentionally Simple in MVP
- No Server Components — all Client Components (simpler mental model for small team)
- No streaming/Suspense boundaries
- No virtualization (lists will be < 50 items)
- No E2E tests — unit + component tests only
- No bundle analysis
- Single `NEXT_PUBLIC_API_URL` env var; no per-environment config complexity

---

## Phase 2: Growth (Months 5-9)

### Goal
Production-grade for 1,000+ tenants. Video/audio support. Public API docs. Tenant branding.

### Scope

| Module | Additions |
|---|---|
| **Media Pipeline** | Video/audio recorder components, chunked upload UI, recording timer, WebRTC-based preview |
| **Playback** | HLS.js video player with timeline, transcript overlay synced to playback |
| **Scoring v2** | Score breakdown component, radar chart (Recharts), evidence highlighter, explainability panel |
| **AI Question Gen** | "Generate Questions" UI with JD paste, skill tags, loading state, result review/approve flow |
| **Analytics** | Funnel chart, stat cards, pipeline metrics, date range filter, CSV export |
| **Tenant Branding** | CSS custom properties injection, logo upload, dynamic favicon, branded email preview |
| **Public API Docs** | OpenAPI playground (Swagger UI embedded), API key management UI, usage graphs |
| **Billing** | Plan comparison page, subscription management, usage meter, invoice list, payment method form |
| **Admin Panel** | Tenant list with search/filter, tenant detail, create/suspend tenants, platform analytics |
| **Auth Enhancements** | MFA setup (TOTP QR code), SSO configuration UI, session management |
| **Performance** | Server Components for data-heavy pages, Suspense boundaries, virtualization, bundle splitting |
| **Responsive** | Tablet support for dashboard; mobile-optimized candidate interview |
| **Error Handling** | Global error boundary, per-route error pages, toast notification system |
| **Testing** | E2E tests for critical flows, visual regression tests for shared components |

### Architecture Changes
- Introduce Server Components for read-heavy pages (interview list, question library, analytics)
- Keep Client Components only where interactivity is required
- Streaming for dashboard widgets (each stat card loads independently)
- Feature isolation enforced via lint rules (no cross-feature imports)

---

## Phase 3: Enterprise Scale (Months 10-18)

### Goal
10,000+ tenants. Enterprise SLAs. White-label. Developer ecosystem.

### Scope

| Module | Additions |
|---|---|
| **White-Label** | Full custom domain support, per-tenant email templates, CSS overrides for enterprise |
| **Advanced Scoring** | Custom scoring dimension configuration UI, per-tenant model selection, bias report dashboard |
| **Real-Time Collaboration** | Recruiter notes on candidates (shared with team), candidate discussion threads |
| **ATS Integrations** | Embedded integration configuration (Greenhouse, Lever, Workday), webhook testing console |
| **Developer SDKs** | SDK examples in dashboard, API playground with tenant data, webhook log viewer |
| **Performance** | Edge rendering (CloudFront + Lambda@Edge), streaming SSR for dynamic content, ISR for semi-static pages |
| **Accessibility** | WCAG 2.1 AA compliance, screen reader testing, keyboard navigation for all flows |
| **Internationalization** | Multi-language support (next-intl), RTL layout support, locale-aware formatting |
| **Observability** | Real User Monitoring (RUM), Core Web Vitals dashboard, error tracking with source maps |
| **Platform Features** | AI Interview Agent (real-time adaptive questioning), candidate ranking leaderboard, hiring decision workflow |

### Architecture at Scale
- Multi-region deployment (US, EU, APAC) — same Next.js app, region-specific API endpoints
- Static export + edge functions for dynamic content
- Design system published as private npm package for SDK consumers
- Micro-frontend split (optional): dashboard vs candidate app as separate Next.js builds for independent deploy velocity

---

## Phase 4: Ecosystem (Months 19+)

- **AI Marketplace UI:** Browse and install third-party scoring models, question packs
- **Interview Agent Studio:** No-code builder for adaptive AI interview flows
- **Candidate Mobile App:** React Native app for mobile-first interview experience
- **Public Component Library:** Open-source React components for building interview integrations
