# 13. Testing Strategy

---

## Testing Pyramid

```
         ┌──────┐
         │ E2E  │  Playwright — critical user journeys
         │ 10%  │
        ┌┴──────┴┐
        │Integr. │  React Testing Library — component + hook tests
        │  30%   │
       ┌┴────────┴┐
       │   Unit    │  Vitest — pure functions, utilities, stores
       │   60%     │
       └───────────┘
```

---

## Unit Testing (Vitest)

Unit tests cover pure functions: service functions, utility helpers, state machines, store logic, and Zod schemas.

```typescript
// features/interviews/utils/__tests__/interviewStateMachine.test.ts
import { describe, it, expect } from 'vitest';
import { transition, InterviewPhase, InterviewEvent } from '../interviewStateMachine';

describe('Interview State Machine', () => {
  it('transitions from loading to preflight on LOADED', () => {
    expect(transition('loading', 'LOADED')).toBe('preflight');
  });

  it('transitions from question_respond to question_review on RESPONSE_SUBMIT', () => {
    expect(transition('question_respond', 'RESPONSE_SUBMIT')).toBe('question_review');
  });

  it('stays in error state on LOADED (retry)', () => {
    expect(transition('error', 'LOADED')).toBe('preflight');
  });

  it('throws on invalid transition', () => {
    expect(() => transition('loading', 'RESPONSE_START')).toThrow();
  });
});
```

```typescript
// features/auth/store/__tests__/authStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useAuthStore } from '../authStore';

describe('authStore', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
    });
  });

  it('sets auth state correctly', () => {
    const user = { id: '1', email: 'test@test.com', role: 'recruiter' as const };
    useAuthStore.getState().setAuth(user, 'access123', 'refresh456');

    const state = useAuthStore.getState();
    expect(state.isAuthenticated).toBe(true);
    expect(state.user?.email).toBe('test@test.com');
    expect(state.accessToken).toBe('access123');
  });

  it('clears auth state', () => {
    useAuthStore.getState().setAuth(
      { id: '1', email: 'test@test.com', role: 'recruiter' },
      'access123',
      'refresh456'
    );
    useAuthStore.getState().clearAuth();

    expect(useAuthStore.getState().isAuthenticated).toBe(false);
    expect(useAuthStore.getState().user).toBeNull();
  });
});
```

---

## Component Testing (React Testing Library)

Test components from the user's perspective. Verify rendered output, interactions, and accessibility.

```typescript
// features/interviews/components/__tests__/InterviewCard.test.tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { InterviewCard } from '../InterviewCard';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

function renderWithProviders(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>
  );
}

describe('InterviewCard', () => {
  const mockInterview = {
    id: 'iv_123',
    candidateName: 'Jane Smith',
    status: 'in_progress' as const,
    createdAt: '2026-05-19T10:00:00Z',
    templateName: 'Senior Backend Engineer',
  };

  it('renders candidate name and status', () => {
    renderWithProviders(<InterviewCard interview={mockInterview} />);
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(screen.getByText('In Progress')).toBeInTheDocument();
  });

  it('has a link to interview detail', () => {
    renderWithProviders(<InterviewCard interview={mockInterview} />);
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', expect.stringContaining('iv_123'));
  });

  it('prefetches detail on hover', async () => {
    renderWithProviders(<InterviewCard interview={mockInterview} />);
    const card = screen.getByRole('link').closest('div')!;
    await userEvent.hover(card);
    // Verify prefetch was called (mock the queryClient in real test)
  });
});
```

### Hook Testing
```typescript
// features/interviews/hooks/__tests__/useInterviews.test.tsx
import { renderHook, waitFor } from '@testing-library/react';
import { useInterviews } from '../useInterviews';
import { http } from '@/services/http';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi } from 'vitest';

vi.mock('@/services/http', () => ({ http: { get: vi.fn() } }));

function wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe('useInterviews', () => {
  it('fetches interviews successfully', async () => {
    vi.mocked(http.get).mockResolvedValueOnce({
      data: {
        success: true,
        data: [{ id: '1', candidateName: 'Jane', status: 'in_progress' }],
        pagination: { cursor: null, hasMore: false, total: 1 },
      },
    });

    const { result } = renderHook(
      () => useInterviews({ status: 'active' }),
      { wrapper }
    );

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(1);
  });

  it('returns error state on failure', async () => {
    vi.mocked(http.get).mockRejectedValueOnce(new Error('Network error'));

    const { result } = renderHook(
      () => useInterviews({ status: 'active' }),
      { wrapper }
    );

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });
});
```

---

## E2E Testing (Playwright)

E2E tests cover critical user journeys across the full stack. These run against a staging environment.

```typescript
// tests/e2e/interview-lifecycle.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Interview Lifecycle', () => {
  test('recruiter creates interview, candidate completes it, scores appear', async ({ page }) => {
    // 1. Login as recruiter
    await page.goto('/login');
    await page.fill('[name="email"]', 'recruiter@acmecorp.com');
    await page.fill('[name="password"]', 'test-password');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/interviews');

    // 2. Create interview
    await page.click('text=Create Interview');
    await page.fill('[name="candidateName"]', 'Alice Johnson');
    await page.fill('[name="candidateEmail"]', 'alice@example.com');
    await page.selectOption('[name="templateId"]', 'Senior Backend Engineer');
    await page.click('button[type="submit"]');

    // 3. Wait for creation + capture candidate URL
    await expect(page.locator('text=Alice Johnson')).toBeVisible();

    // 4. Open candidate URL in new context
    const candidateUrl = await page.locator('[data-testid="candidate-url"]').inputValue();
    const candidatePage = await page.context().newPage();
    await candidatePage.goto(candidateUrl);

    // 5. Candidate takes interview
    await candidatePage.click('text=Start Interview');
    await candidatePage.click('text=I Consent');

    // Answer first question (text)
    await candidatePage.fill('textarea', 'I have 5 years of experience...');
    await candidatePage.click('text=Next');

    // Answer remaining questions...
    // ...

    // Submit
    await candidatePage.click('text=Submit Interview');
    await expect(candidatePage.locator('text=Thank you')).toBeVisible();

    // 6. Back to recruiter — verify scores appear
    await page.goto('/interviews');
    await page.click('text=Alice Johnson');
    await expect(page.locator('[data-testid="score-badge"]')).toBeVisible({ timeout: 120_000 });
  });
});
```

### Playwright Config
```typescript
// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: 2,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 5'] } },
  ],
});
```

---

## Test Coverage Requirements

| Category | Minimum Coverage | Enforcement |
|---|---|---|
| Lines | 80% | CI fails if decreased from baseline |
| Branches | 75% | CI warning |
| Functions | 80% | CI fails |
| Service functions | 95% | Code review requirement |
| Store logic | 90% | Code review requirement |
| Utility functions | 95% | Code review requirement |

### Coverage Exclusions (Not Meaningful to Test)
- Generated shadcn/ui components (excluded in vitest config)
- Type definition files (`*.d.ts`)
- Config files (`next.config.ts`, `tailwind.config.ts`)
- Barrel export files (`index.ts` that only re-export)