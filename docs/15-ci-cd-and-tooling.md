# 15. CI/CD & Tooling

---

## CI Pipeline (GitHub Actions)

Every PR triggers this pipeline. Merging to main is blocked until all checks pass.

```yaml
# .github/workflows/ci.yml
name: CI
on:
  pull_request:
    branches: [main, develop]
  push:
    branches: [main]

jobs:
  lint-and-format:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '21', cache: 'npm' }
      - run: npm ci
      - run: npm run lint          # ESLint
      - run: npm run format:check  # Prettier --check
      - run: npm run type-check    # tsc --noEmit

  unit-and-component-tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '21', cache: 'npm' }
      - run: npm ci
      - run: npm run test -- --coverage
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: coverage-report
          path: coverage/

  e2e-tests:
    needs: [lint-and-format, unit-and-component-tests]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '21', cache: 'npm' }
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npm run test:e2e
      - uses: actions/upload-artifact@v4
        if: failure()
        with:
          name: playwright-traces
          path: test-results/

  build:
    needs: [lint-and-format, unit-and-component-tests]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '21', cache: 'npm' }
      - run: npm ci
      - run: npm run build          # next build (fails on type errors + build errors)
      - run: npm run analyze         # Bundle size check against budget

  security-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm audit --audit-level=high   # Fails on HIGH or CRITICAL
```

---

## CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy
on:
  push:
    branches: [main]

jobs:
  deploy-staging:
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '21', cache: 'npm' }
      - run: npm ci
      - run: npm run build
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789:role/github-actions-deploy
          aws-region: us-east-1
      - run: |
          aws s3 sync out/ s3://ai-interview-staging-static/ --delete
          aws cloudfront create-invalidation --distribution-id ${{ secrets.CF_DIST_ID }} --paths "/*"

  deploy-production:
    needs: deploy-staging
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: '21', cache: 'npm' }
      - run: npm ci
      - run: npm run build
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789:role/github-actions-deploy
          aws-region: us-east-1
      - run: |
          aws s3 sync out/ s3://ai-interview-prod-static/ --delete
          aws cloudfront create-invalidation --distribution-id ${{ secrets.CF_PROD_DIST_ID }} --paths "/*"
```

Deployment: Static export to S3 + CloudFront. No Node.js server — fully static with client-side data fetching.

---

## Pre-Commit Hooks (Husky + lint-staged)

```javascript
// lint-staged.config.js
module.exports = {
  '*.{ts,tsx}': [
    'eslint --fix',
    'prettier --write',
  ],
  '*.{json,md,yaml}': [
    'prettier --write',
  ],
};
```

```bash
# .husky/pre-commit
npm run lint-staged
npm run type-check
```

---

## Environment Configuration

```typescript
// config/env.ts
import { z } from 'zod';

const envSchema = z.object({
  NEXT_PUBLIC_API_URL: z.string().url(),
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NEXT_PUBLIC_S3_MEDIA_BUCKET: z.string(),
  NEXT_PUBLIC_CLOUDFRONT_URL: z.string().url(),
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: z.string().startsWith('pk_'),
  NEXT_PUBLIC_SENTRY_DSN: z.string().url().optional(),
  NEXT_PUBLIC_APP_ENV: z.enum(['development', 'staging', 'production']),
});

export const env = envSchema.parse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  NEXT_PUBLIC_S3_MEDIA_BUCKET: process.env.NEXT_PUBLIC_S3_MEDIA_BUCKET,
  NEXT_PUBLIC_CLOUDFRONT_URL: process.env.NEXT_PUBLIC_CLOUDFRONT_URL,
  NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
  NEXT_PUBLIC_SENTRY_DSN: process.env.NEXT_PUBLIC_SENTRY_DSN,
  NEXT_PUBLIC_APP_ENV: process.env.NEXT_PUBLIC_APP_ENV,
});
```

### Environment Files
```
.env.example          — Documented template with dummy values (committed)
.env.local            — Local development overrides (gitignored)
.env.staging          — Staging environment (used by CI)
.env.production       — Production environment (used by CI)
```

---

## Tooling Summary

| Tool | Purpose | Config File |
|---|---|---|
| **Next.js 15** | Framework | `next.config.ts` |
| **TypeScript 5.7** | Type checking | `tsconfig.json` |
| **Tailwind CSS 4** | Styling | `tailwind.config.ts` |
| **shadcn/ui** | UI primitives | `components.json` |
| **ESLint** | Linting | `.eslintrc.js` |
| **Prettier** | Formatting | `.prettierrc` |
| **Husky** | Git hooks | `.husky/` |
| **lint-staged** | Staged file linting | `lint-staged.config.js` |
| **Vitest** | Unit/component testing | `vitest.config.ts` |
| **Playwright** | E2E testing | `playwright.config.ts` |
| **Zod** | Schema validation | (inline in validators) |

---

## Package.json Scripts

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint src/ --ext .ts,.tsx",
    "lint:fix": "eslint src/ --ext .ts,.tsx --fix",
    "format": "prettier --write \"src/**/*.{ts,tsx,json,md}\"",
    "format:check": "prettier --check \"src/**/*.{ts,tsx,json,md}\"",
    "type-check": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "analyze": "ANALYZE=true next build",
    "prepare": "husky"
  }
}
```