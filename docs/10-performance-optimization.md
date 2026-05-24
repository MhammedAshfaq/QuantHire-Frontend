# 10. Performance Optimization

---

## Server Components vs Client Components

### Default: Server Components
Every component starts as a Server Component. It becomes a Client Component only when it needs interactivity.

```typescript
// Decision flowchart:
// Needs useState/useEffect?          → 'use client'
// Needs event handlers (onClick)?    → 'use client'
// Needs browser APIs (MediaRecorder)?→ 'use client'
// Needs React Query hooks?           → 'use client'
// Everything else                    → Server Component (default)
```

### Boundary Strategy
Push Client Components as deep into the tree as possible. The layout shell can be a Server Component; only the interactive widgets inside need hydration.

```
Page (Server Component)
├── Header (Server Component — static after data fetch)
├── InterviewList (Server Component — fetches and renders list)
│   ├── InterviewCard (Server Component)
│   └── CreateInterviewButton → 'use client' (opens modal)
├── FilterBar → 'use client' (dropdowns, search input)
└── Pagination → 'use client' (click handlers)
```

---

## Lazy Loading & Code Splitting

### Route-Level (Automatic with App Router)
Each `page.tsx` is automatically code-split by Next.js. No manual `dynamic()` needed at the page level.

### Component-Level Lazy Loading
Heavy components that aren't needed on initial render:

```typescript
import dynamic from 'next/dynamic';

// Lazy load the video player (heavy: includes HLS.js, video controls)
const VideoPlayer = dynamic(
  () => import('@/features/media/components/VideoPlayer').then((m) => m.VideoPlayer),
  {
    loading: () => <VideoPlayerSkeleton />,
    ssr: false,  // Video player requires browser APIs
  }
);

// Lazy load chart components (Recharts is heavy)
const FunnelChart = dynamic(
  () => import('@/features/analytics/components/FunnelChart'),
  { loading: () => <ChartSkeleton /> }
);

// Lazy load the rich text editor for question editing
const QuestionEditor = dynamic(
  () => import('@/features/questions/components/QuestionEditor'),
  { ssr: false }
);
```

### Feature-Level Splitting
Candidate interview media libraries are loaded only on the candidate route:

```typescript
// app/(candidate)/layout.tsx
// MediaRecorder polyfills, HLS.js, etc. are loaded ONLY on candidate pages
// Dashboard users never download these bytes

// next.config.ts
experimental: {
  optimizePackageImports: [
    '@radix-ui/react-dialog',
    '@radix-ui/react-dropdown-menu',
    'lucide-react',       // Tree-shake icons
    'recharts',           // Only loaded on analytics pages
  ],
}
```

---

## Image Optimization

### Tenant Logos
```typescript
// Use next/image with remote patterns for tenant logos (stored in S3)
// next.config.ts
images: {
  remotePatterns: [
    {
      protocol: 'https',
      hostname: 'ai-interview-prod-static.s3.amazonaws.com',
      pathname: '/branding/**',
    },
    {
      protocol: 'https',
      hostname: '*.cloudfront.net',
    },
  ],
  formats: ['image/avif', 'image/webp'],
  minimumCacheTTL: 86400, // 24h cache for tenant logos
}
```

### Avatar and Thumbnail Strategy
- Recruiter avatars: Generate at build time using UI avatars API; cache indefinitely
- Candidate photos (opt-in): `next/image` with `sizes` prop; lazy load below fold
- Video thumbnails: Generated server-side by MediaConvert; loaded as regular images

---

## Bundle Size Budget

| Budget | Limit | Enforcement |
|---|---|---|
| Initial JS (dashboard) | < 200 KB gzipped | CI check via `@next/bundle-analyzer` |
| Initial JS (candidate interview) | < 150 KB gzipped | CI check |
| Total first-load CSS | < 50 KB gzipped | Tailwind purging handles this |
| Any single chunk | < 100 KB gzipped | Dynamic import if exceeded |

### Bundle Analysis
```bash
# Run in CI after build
ANALYZE=true next build
# Fails if any budget exceeded
```

---

## Rendering Performance

### Preventing Unnecessary Re-renders
- **Zustand selectors:** `useAuthStore((s) => s.user?.name)` — re-renders only when `user.name` changes
- **React.memo** for pure presentational components that receive the same props
- **useMemo** for expensive computations (score aggregation, chart data transformation)
- **useCallback** for stable function references passed to memoized children

### Virtualization for Long Lists
```typescript
// For question libraries with 500+ questions
import { useVirtualizer } from '@tanstack/react-virtual';

function QuestionList({ questions }: { questions: Question[] }) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: questions.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 80,    // Estimated row height
    overscan: 5,
  });

  return (
    <div ref={parentRef} style={{ height: '600px', overflow: 'auto' }}>
      <div style={{ height: `${virtualizer.getTotalSize()}px` }}>
        {virtualizer.getVirtualItems().map((virtualItem) => (
          <div
            key={virtualItem.key}
            style={{
              position: 'absolute',
              top: 0,
              transform: `translateY(${virtualItem.start}px)`,
            }}
          >
            <QuestionCard question={questions[virtualItem.index]} />
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## Network Optimization

### API Response Optimization
- **Pagination:** Cursor-based (never offset for large datasets). Default page size: 20.
- **Field selection:** `GET /v1/interviews?fields=id,status,candidateName,createdAt` — only request what's needed
- **Compression:** All API responses gzip/brotli compressed by CloudFront/ALB
- **HTTP/2 multiplexing:** Enabled at CloudFront; multiple requests share one connection

### Static Asset Caching
```typescript
// next.config.ts — cache control headers
headers: async () => [
  {
    source: '/static/:path*',
    headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
  },
  {
    source: '/_next/static/:path*',
    headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
  },
],
```

---

## Core Web Vitals Targets

| Metric | Target | Measurement |
|---|---|---|
| LCP (Largest Contentful Paint) | < 1.5s | Real User Monitoring via `web-vitals` |
| INP (Interaction to Next Paint) | < 200ms | RUM |
| CLS (Cumulative Layout Shift) | < 0.1 | RUM |
| TTFB (Time to First Byte) | < 400ms | CloudFront + Server Components |

### Monitoring
```typescript
// app/layout.tsx
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
```
