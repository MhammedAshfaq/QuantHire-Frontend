# 8. Multi-Tenant Design

---

## Tenant-Based Theming

### Config-Driven UI
Every tenant gets a branding configuration object fetched on login. This config drives all visual customization without code changes.

```typescript
// types/tenant.ts
interface TenantBranding {
  logoUrl: string;
  faviconUrl: string;
  primaryColor: string;        // Hex: "#1a73e8"
  secondaryColor: string;
  accentColor: string;
  fontFamily: string;          // "Inter" | "system"
  borderRadius: 'sharp' | 'rounded' | 'pill';
  companyName: string;
  customCss?: string;          // Enterprise: advanced customization
}
```

### CSS Custom Properties Injection
```typescript
// components/branding/TenantThemeProvider.tsx
'use client';

import { useTenantStore } from '@/features/tenants/store/tenantStore';
import { useEffect } from 'react';

function generateColorScale(hex: string): Record<string, string> {
  // Generate 50-950 Tailwind-compatible color scale from a single hex
  // Uses chroma.js for perceptually uniform color manipulation
  const color = chroma(hex);
  return {
    '--color-primary': hex,
    '--color-primary-50': color.brighten(3).hex(),
    '--color-primary-100': color.brighten(2.5).hex(),
    '--color-primary-200': color.brighten(2).hex(),
    // ... 300-900
    '--color-primary-foreground': chroma.contrast(hex, 'white') > 4.5 ? '#ffffff' : '#000000',
  };
}

export function TenantThemeProvider({ children }: { children: React.ReactNode }) {
  const branding = useTenantStore((s) => s.branding);

  useEffect(() => {
    if (!branding) return;

    const root = document.documentElement;
    const colorScale = generateColorScale(branding.primaryColor);

    Object.entries(colorScale).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });

    root.style.setProperty('--radius-btn', branding.borderRadius === 'pill' ? '9999px' : '0.5rem');
    root.style.setProperty('--color-brand', branding.primaryColor);
    root.style.setProperty('--color-brand-secondary', branding.secondaryColor);

    // Set favicon dynamically
    if (branding.faviconUrl) {
      document.querySelector('link[rel="icon"]')?.setAttribute('href', branding.faviconUrl);
    }
  }, [branding]);

  return <>{children}</>;
}
```

### Tenant Logo Component
```typescript
// components/branding/TenantLogo.tsx
import Image from 'next/image';
import { useTenantStore } from '@/features/tenants/store/tenantStore';

export function TenantLogo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const branding = useTenantStore((s) => s.branding);
  const dimensions = { sm: 32, md: 40, lg: 120 };

  return (
    <Image
      src={branding?.logoUrl ?? '/static/branding/logo-default.svg'}
      alt={branding?.companyName ?? 'AI Interview'}
      width={dimensions[size]}
      height={dimensions[size]}
      priority={size === 'lg'}
    />
  );
}
```

---

## Dynamic Branding for Candidate Experience

The candidate interview application is fully white-labeled per tenant. Candidates see the tenant's brand, not the platform's.

```
Candidate opens magic link
  │
  ▼
Token decoded → tenant_id extracted
  │
  ▼
GET /v1/public/tenant/{tenantId}/branding  (unauthenticated, rate-limited)
  │
  ▼
{ logoUrl, primaryColor, companyName, welcomeMessage, consentText }
  │
  ▼
Page rendered with tenant's:
  ├── Logo in header
  ├── Primary color on buttons, progress bar
  ├── Company name in title and instructions
  └── Custom consent text and privacy policy link
```

### Candidate Layout
```typescript
// app/(candidate)/layout.tsx — Server Component
import { tenantService } from '@/features/tenants/services/tenantService';

export async function generateMetadata({ params }: { params: { interviewId: string } }) {
  const { tenantId } = decodeInterviewToken(params.interviewId);
  const branding = await tenantService.getPublicBranding(tenantId);

  return {
    title: `Interview — ${branding.companyName}`,
    icons: { icon: branding.faviconUrl },
  };
}

export default async function CandidateLayout({ children }) {
  return (
    <TenantThemeProvider>
      <div className="min-h-screen bg-background">
        <CandidateHeader />   {/* Shows tenant logo, not platform logo */}
        <main className="max-w-3xl mx-auto px-4 py-8">
          {children}
        </main>
      </div>
    </TenantThemeProvider>
  );
}
```

---

## Config-Driven Feature Flags

Tenants can have different feature availability based on their plan. The tenant config determines what shows in the UI.

```typescript
// features/tenants/store/tenantStore.ts
interface TenantFeatures {
  maxQuestionsPerInterview: number;     // Free: 5, Pro: 20, Enterprise: unlimited
  videoRecording: boolean;              // Free: false, Pro: true
  audioRecording: boolean;
  aiQuestionGeneration: boolean;        // Free: false, Pro: true
  customBranding: boolean;              // Pro: true
  apiAccess: boolean;                   // Enterprise: true
  advancedAnalytics: boolean;
  ssoEnabled: boolean;
}

// Usage in components
function InterviewBuilder() {
  const features = useTenantStore((s) => s.currentTenant?.features);

  return (
    <div>
      <QuestionSelector maxQuestions={features?.maxQuestionsPerQuestion ?? 5} />
      {features?.aiQuestionGeneration && <AiQuestionGenerator />}
    </div>
  );
}
```

---

## Tenant-Aware Email Templates

While email sending happens server-side, the preview and configuration UI handles tenant context:

```typescript
// Email template customization available per tenant
// Templates inherit tenant branding automatically
interface EmailTemplate {
  type: 'invitation' | 'reminder' | 'results_ready' | 'welcome';
  subject: string;
  body: string;           // HTML with {{placeholders}}
  tenantBranding: boolean; // Inject tenant logo + colors
}

// All emails automatically:
// - Include tenant logo
// - Use tenant primary color for buttons
// - Include tenant company name in signature
```

---

## Multi-Tenant URL Strategy

```
Platform (dashboard):   app.aiinterview.io/interviews
Tenant-specific:        app.aiinterview.io (tenant context from JWT, not URL)
Candidate experience:   interview.aiinterview.io/c/{interviewId}?token={jwt}
                         ↑ Shows tenant branding automatically

Enterprise white-label: interviews.acmecorp.com/c/{interviewId}?token={jwt}
                         ↑ Custom domain with CNAME to our CloudFront distribution
```

For enterprise tenants with custom domains:
- CNAME record: `interviews.acmecorp.com → d123.cloudfront.net`
- CloudFront distribution serves the same Next.js app
- App detects hostname → resolves tenant → applies branding
- SSL certificate managed via AWS ACM
