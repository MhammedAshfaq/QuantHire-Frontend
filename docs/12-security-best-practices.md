# 12. Security Best Practices

---

## XSS Prevention

### React's Built-in Escaping
React automatically escapes JSX content. Never bypass with `dangerouslySetInnerHTML` without sanitization.

```typescript
// SAFE: React escapes automatically
<div>{candidateResponse.text}</div>

// ONLY for sanitized content from trusted sources (email templates, transcript excerpts)
import DOMPurify from 'dompurify';

function SafeHtml({ html }: { html: string }) {
  const clean = useMemo(() => DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li'],
    ALLOWED_ATTR: [],
  }), [html]);

  return <div dangerouslySetInnerHTML={{ __html: clean }} />;
}
```

### URL Sanitization
Never render user-provided URLs without validation:

```typescript
function SafeLink({ href, children }: { href: string; children: React.ReactNode }) {
  const safeUrl = useMemo(() => {
    try {
      const url = new URL(href);
      if (!['http:', 'https:'].includes(url.protocol)) return '#';
      return href;
    } catch {
      return '#';
    }
  }, [href]);

  return <a href={safeUrl} rel="noopener noreferrer" target="_blank">{children}</a>;
}
```

---

## Token Storage Strategy

| Token | Storage | Accessible by JS | Rationale |
|---|---|---|---|
| Access Token | Zustand (in-memory) | Yes (necessary) | 15-min TTL limits window of compromise |
| Refresh Token | localStorage (Zustand persist) | Yes | Acceptable risk; token rotation with reuse detection on backend |
| Candidate Magic Link | URL query parameter | Yes | Single-use, short-lived, scoped to one interview |

### Why Not HttpOnly Cookies for Access Token?
HttpOnly cookies complicate the architecture for this platform:
- Public API consumers (SDKs) can't use cookies
- Cross-origin candidate embedding in ATS iframes breaks with SameSite
- Multi-domain enterprise deployments need per-tenant CORS + cookie configuration

**Compensating controls:**
- Strict CSP headers prevent unauthorized script execution
- 15-minute access token TTL minimizes stolen token utility
- Refresh token rotation: if a revoked token is reused, the entire family is invalidated
- Regular dependency audits for supply chain XSS

---

## Content Security Policy

```typescript
// next.config.ts
headers: async () => [
  {
    source: '/(.*)',
    headers: [
      {
        key: 'Content-Security-Policy',
        value: [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline'",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: https://*.s3.amazonaws.com https://*.cloudfront.net",
          "media-src 'self' blob: https://*.s3.amazonaws.com https://*.cloudfront.net",
          "connect-src 'self' https://api.aiinterview.io https://*.s3.amazonaws.com",
          "frame-src 'self' https://js.stripe.com",
          "font-src 'self'",
        ].join('; '),
      },
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Permissions-Policy', value: 'camera=(self), microphone=(self)' },
    ],
  },
],
```

---

## Secure API Calls

### Token Attachment: Interceptors, Never Manual
```typescript
// BAD: Component manually attaches tokens
fetch('/api/interviews', { headers: { Authorization: `Bearer ${token}` } });

// GOOD: Interceptor handles auth transparently
interviewService.getInterviews(filters);
```

### No Sensitive Data in Query Strings
Tokens in URLs are logged by proxies, CDNs, and visible in browser history. Always use Authorization headers.

### API Response Validation
Validate API responses match expected shapes before rendering:

```typescript
import { z } from 'zod';

const InterviewSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(['pending', 'in_progress', 'completed', 'scored']),
  candidateName: z.string().min(1).max(255),
});

function useInterview(id: string) {
  return useQuery({
    queryKey: queryKeys.interviews.detail(id),
    queryFn: async () => InterviewSchema.parse(await interviewService.getInterview(id)),
  });
}
```

---

## Sensitive Data Handling

### PII Redaction in Logs
```typescript
function logError(error: Error, context?: Record<string, unknown>) {
  const piiKeys = ['email', 'phone', 'name', 'candidateName', 'address', 'ssn'];
  const safeContext = context ? { ...context } : undefined;
  if (safeContext) {
    for (const key of piiKeys) {
      if (safeContext[key]) safeContext[key] = '[REDACTED]';
    }
  }
  console.error(error.message, safeContext);
}
```

### Secure Clipboard
Candidate interview pages restrict copy of question text (tenant IP):

```typescript
useEffect(() => {
  const handler = (e: ClipboardEvent) => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'TEXTAREA') return; // Allow copy from response field
    e.preventDefault();
  };
  document.addEventListener('copy', handler);
  return () => document.removeEventListener('copy', handler);
}, []);
```

---

## Dependency Security

- **Dependabot/Renovate:** Automated PRs for security updates; merged within 24h for critical CVEs
- **npm audit:** Runs in CI; fails build for HIGH or CRITICAL
- **Lockfile:** `package-lock.json` committed; `npm ci` in CI
- **Supply chain:** All packages reviewed before addition; prefer well-maintained packages with large community