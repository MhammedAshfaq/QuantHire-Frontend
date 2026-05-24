# 16. Scalability Considerations

---

## Handling 10,000+ Tenants in the Frontend

### Bundle Strategy
The same JavaScript bundle serves all 10,000 tenants. Tenant-specific theming is injected at runtime via CSS custom properties — no per-tenant builds, no per-tenant code branches.

### Tenant Configuration at Scale
```typescript
// Tenant config is fetched ONCE at login and cached in Zustand
// Key: tenant config is < 5 KB — negligible memory for 10K tenants
// Config is NOT stored per-request; it's in-memory per browser session

// Bootstrap call on login (single request):
// Returns: { user, tenant, branding, features, permissions }
// This replaces 5 separate API calls
GET /v1/auth/session → {
  user: { id, email, role },
  tenant: { id, name, plan, features, settings: { branding } },
  permissions: [...]
}
```

### Static Asset Delivery
- No tenant-specific JS or CSS files — one build for all
- Tenant logos served via CloudFront CDN with 1-year cache
- Custom domains for enterprise tenants: CNAME → same CloudFront distribution; app resolves tenant from hostname client-side

### Feature Flag System
Tenant feature availability is driven by the plan config, not code branches:

```typescript
// No per-tenant code branches — config-driven rendering
const { features } = useTenantStore();

{features.videoRecording && <VideoRecorderOption />}
{features.aiQuestionGeneration && <AiQuestionGenerator />}
{features.advancedAnalytics && <AdvancedAnalyticsTab />}
```

This means a single build serves free, pro, and enterprise tenants identically.

---

## Performance Under Heavy Load

### Dashboard Performance (Recruiter Viewing 500+ Interviews)
- **Virtualized table:** `@tanstack/react-virtual` for lists exceeding 50 items
- **Cursor pagination:** 20 items per page; no offset pagination that degrades at deep pages
- **Debounced filters:** 300ms debounce on search input before triggering API call
- **Skeleton loading:** Instant layout stability; no cumulative layout shift during data fetch

### Candidate Interview Performance (1000+ Concurrent Candidates)
- **Minimal bundle:** Candidate route lazy-loads media libraries only when needed
- **Static pre-flight page:** Checks browser compatibility before loading media APIs
- **Chunked upload:** 5MB chunks uploaded independently; no 150MB single-file uploads
- **Edge caching:** CloudFront regional edge caches serve the same interview app JS to all candidates in a region

### API Request Deduplication
React Query deduplicates identical in-flight requests automatically. Multiple components requesting the same interview data share one network request.

---

## Maintainability for Large Teams

### Feature Isolation
Each feature is ownable by a single team. A team working on `features/scoring/` never touches `features/interviews/`. Merge conflicts are contained.

### Module Boundaries
```typescript
// Features export a clean public API
// Internal refactoring doesn't break consumers
export { ScoreCard, ScoreBreakdown } from './components';
export { useScores } from './hooks';
export type { Score, ScoreBreakdown } from './types';
// Internal components, hooks, services stay private
```

### Component Library (shadcn/ui)
Generated UI primitives live in `components/ui/` and are never manually edited. Updates are pulled via `npx shadcn-ui@latest diff`. This means the design system stays in sync with the Radix UI ecosystem without manual migration.

### Code Generation for Boilerplate
```bash
# Scaffold a new feature with correct structure
npm run generate:feature --name=compliance
# Creates:
# features/compliance/
#   ├── components/
#   ├── hooks/
#   ├── services/
#   └── types/
```

### Storybook (Phase 2)
For the shared component library, Storybook provides visual regression testing and documentation. Feature components don't need stories — they're tested via integration tests.

---

## CI/CD at Scale

### Build Caching
- Next.js build cache persisted via GitHub Actions cache
- `node_modules` cached by lockfile hash
- TypeScript incremental builds for local development

### Trunk-Based Development
- Feature branches merged to `main` within 1-2 days
- No long-lived feature branches (prevents merge hell)
- Feature flags for incomplete work merged to main

### Preview Deployments
Each PR gets a unique preview URL (Vercel or CloudFront distribution per branch). Design and product review happens on preview before merge.

### Rollback Capability
Static export to S3 with versioned prefixes. Rollback = point CloudFront origin to previous version prefix. No database rollback needed (frontend only).