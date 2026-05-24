# 7. Authentication & Authorization

---

## Authentication Flow

```
Login Page
  │
  ▼
POST /v1/auth/login { email, password }
  │
  ▼
Response: { accessToken (15min), refreshToken (7d) }
  │
  ▼
Store in Zustand authStore + persist refreshToken in localStorage
  │
  ▼
All requests: Bearer accessToken via Axios interceptor
  │
  ▼
On 401 response:
  1. Queue all pending requests
  2. POST /v1/auth/refresh { refreshToken }
  3. Get new token pair
  4. Replay queued requests with new accessToken
  5. On refresh failure → clearAuth() → redirect /login

On logout:
  1. POST /v1/auth/logout { refreshToken }
  2. clearAuth() → remove from Zustand + localStorage
  3. queryClient.clear() → wipe all cached data
  4. Redirect to /login
```

---

## JWT Handling

### Token Storage Strategy
- **Access token:** In-memory only (Zustand store). Never persisted to disk. Survives page refresh via the refresh flow triggered at app initialization.
- **Refresh token:** Persisted in localStorage via Zustand `persist` middleware.
- **Session cookie:** A non-HttpOnly `session_active=1` cookie is set so Next.js middleware can route without validating tokens. This cookie carries no secret.

### Token Parsing (Client-Side, UX Only)
```typescript
// features/auth/utils/token.ts
interface JwtClaims {
  sub: string;
  tenant_id: string;
  role: 'platform_admin' | 'tenant_admin' | 'recruiter' | 'candidate';
  scopes: string[];
  iat: number;
  exp: number;
}

export function parseJwt(token: string): JwtClaims | null {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export function isTokenExpired(token: string): boolean {
  const claims = parseJwt(token);
  if (!claims) return true;
  return Date.now() >= (claims.exp * 1000) - 30_000; // 30s buffer
}
```

---

## Next.js Middleware

```typescript
// middleware.ts
import { NextRequest, NextResponse } from 'next/server';

const PUBLIC_PATHS = ['/login', '/signup', '/forgot-password', '/verify-email'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow static assets and candidate interview routes without checks
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.startsWith('/favicon.ico') ||
    pathname.startsWith('/c/')
  ) {
    return NextResponse.next();
  }

  // Public auth pages — redirect to dashboard if already authenticated
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    const hasSession = request.cookies.has('session_active');
    if (hasSession) {
      return NextResponse.redirect(new URL('/interviews', request.url));
    }
    return NextResponse.next();
  }

  // Dashboard routes — must have session indicator cookie
  const hasSession = request.cookies.has('session_active');
  if (!hasSession) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api/health|_next/static|_next/image|favicon.ico).*)'],
};
```

Middleware is a routing guard, not a security boundary. Actual JWT validation happens at the API layer.

---

## Role-Based Access Control (Client-Side)

### Permission Hook
```typescript
// hooks/usePermissions.ts
import { useAuthStore } from '@/features/auth/store/authStore';

type Permission =
  | 'interviews:read' | 'interviews:write'
  | 'questions:read' | 'questions:write'
  | 'results:read' | 'results:write'
  | 'templates:read' | 'templates:write'
  | 'candidates:read'
  | 'webhooks:write'
  | 'admin:tenants:read' | 'admin:tenants:write'
  | 'billing:read' | 'billing:write';

export function usePermissions() {
  const role = useAuthStore((s) => s.user?.role);

  const hasPermission = (permission: Permission): boolean => {
    if (role === 'platform_admin') return true;

    const rolePermissions: Record<string, Permission[]> = {
      tenant_admin: [
        'interviews:read', 'interviews:write',
        'questions:read', 'questions:write',
        'results:read', 'results:write',
        'templates:read', 'templates:write',
        'candidates:read', 'webhooks:write',
        'billing:read', 'billing:write',
      ],
      recruiter: [
        'interviews:read', 'interviews:write',
        'questions:read', 'results:read',
        'templates:read', 'candidates:read',
      ],
      candidate: [],
    };

    return rolePermissions[role ?? '']?.includes(permission) ?? false;
  };

  return {
    hasPermission,
    isPlatformAdmin: role === 'platform_admin',
    isTenantAdmin: role === 'platform_admin' || role === 'tenant_admin',
  };
}
```

### Component Guard
```typescript
// components/auth/Guard.tsx
interface GuardProps {
  permission: Permission;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function Guard({ permission, fallback = null, children }: GuardProps) {
  const { hasPermission } = usePermissions();
  if (!hasPermission(permission)) return <>{fallback}</>;
  return <>{children}</>;
}

// Usage
<Guard permission="admin:tenants:write">
  <Button>Create Tenant</Button>
</Guard>
```

### Server-Side Route Protection
```typescript
// app/(dashboard)/admin/layout.tsx
import { redirect } from 'next/navigation';
import { getServerSession } from '@/features/auth/utils/serverSession';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  if (session?.role !== 'platform_admin') redirect('/interviews');
  return <>{children}</>;
}
```

---

## Tenant Isolation in the Frontend

Three mechanisms enforce tenant boundaries:

1. **Axios interceptor** always injects `X-Tenant-ID` from tenant store — component code never touches this header
2. **Cache wipe on tenant switch** — `queryClient.clear()` removes all cached server data for the previous tenant
3. **Candidate magic links** carry tenant context in the JWT — candidate routes don't use the dashboard auth store

```typescript
// features/tenants/hooks/useTenant.ts
export function useTenantContext() {
  const queryClient = useQueryClient();

  const switchTenant = (tenant: Tenant) => {
    queryClient.clear();  // Wipe previous tenant's cached data
    useTenantStore.getState().setTenant(tenant);
  };

  return {
    tenant: useTenantStore((s) => s.currentTenant),
    branding: useTenantStore((s) => s.branding),
    switchTenant,
  };
}
```

---

## Auth Initialization on Page Load

```typescript
// app/providers.tsx — AuthInitializer
function AuthInitializer({ children }: { children: React.ReactNode }) {
  const { refreshToken, isAuthenticated, setAuth, clearAuth } = useAuthStore();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !refreshToken) {
      setIsInitialized(true);
      return;
    }

    // On page load, refresh to get a fresh access token
    http.post('/v1/auth/refresh', { refreshToken })
      .then(({ data }) => {
        setAuth(data.data.user, data.data.accessToken, data.data.refreshToken);
        document.cookie = 'session_active=1; path=/; SameSite=Lax';
      })
      .catch(() => {
        clearAuth();
        document.cookie = 'session_active=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
      })
      .finally(() => setIsInitialized(true));
  }, []);

  if (!isInitialized) return <FullPageSpinner />;
  return <>{children}</>;
}
```
