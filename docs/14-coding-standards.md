# 14. Coding Standards & Best Practices

---

## Naming Conventions

### Components
- **PascalCase:** `InterviewBuilder.tsx`, `ScoreCard.tsx`
- **Descriptive, domain-specific:** `<InterviewStatusBadge />` not `<Badge />`
- **Boolean props:** `isLoading`, `hasError`, `isDisabled` — never `loading`, `error`
- **Event handlers:** `onXxx` — `onSubmit`, `onCancel`, `onQuestionChange`

### Hooks
- **`use` prefix always:** `useInterviews()`, `useAuth()`, `useMediaRecorder()`
- **Return objects, not arrays** (adding fields is non-breaking):
  ```typescript
  // GOOD
  return { data, isLoading, error, refetch };
  // BAD — callers depend on array order
  return [data, isLoading, error, refetch];
  ```

### Functions & Variables
- **camelCase** for functions and variables
- **Verb-led:** `createInterview()`, `fetchScores()`, `validateEmail()`
- **No abbreviations** unless universally understood: `interviewId` not `ivId`

### Types & Interfaces
- **PascalCase, no prefixes:** `Interview`, `ScoreBreakdown` — not `IInterview`
- **Props interfaces:** `ComponentNameProps` — `InterviewCardProps`
- **Discriminated unions over optional fields:**
  ```typescript
  type InterviewState =
    | { status: 'idle' }
    | { status: 'loading' }
    | { status: 'error'; error: NormalizedApiError }
    | { status: 'success'; data: Interview };
  ```

---

## File Structure Rules

### One Component Per File
Each `.tsx` exports exactly one component. Tests co-located in `__tests__/`.

### Feature Directory Structure (Enforced)
```
features/interviews/
├── components/          # React components
│   └── __tests__/       # Co-located tests
├── hooks/               # React hooks
├── services/            # API service functions
├── types/               # Feature-specific types
├── utils/               # Pure utility functions
└── constants.ts         # Feature constants
```

### Barrel Exports
```typescript
// features/interviews/index.ts
export { InterviewList } from './components/InterviewList';
export { useInterviews, useInterview, useCreateInterview } from './hooks/useInterviews';
export type { Interview, InterviewFilters } from './types';
// Services NOT exported — consumers use hooks, not services directly
```

---

## Separation of Concerns

### Components Must NOT:
- Make direct API calls — use hooks wrapping React Query
- Contain business logic — extract to hooks or utils
- Access localStorage directly — use Zustand persist or custom hook
- Import from other features — features are isolated

### Hooks Must NOT:
- Render JSX — hooks return data, not markup
- Access browser APIs directly — wrap in a testable utility
- Mutate state from other features — use store actions

### Services Must NOT:
- Import React — pure TypeScript only
- Access Zustand stores — receive tokens via function params
- Handle UI concerns (toasts, redirects) — throw errors; hooks handle UI

---

## Avoid These Anti-Patterns

### 1. Prop Drilling Beyond 2 Levels
Use composition or context for cross-cutting concerns. Don't thread props through 4+ components.

### 2. useEffect for Derived State
```typescript
// BAD
const [fullName, setFullName] = useState('');
useEffect(() => { setFullName(`${user.first} ${user.last}`); }, [user]);

// GOOD — derive during render
const fullName = `${user.first} ${user.last}`;
```

### 3. useEffect for Data Fetching
Always use React Query. Never `useEffect(() => { fetch(...).then(setData) }, [])`.

### 4. Over-engineering Abstractions
Don't create a generic `useEntity` hook with 15 configuration options. Three specific hooks with some duplication is better than one incomprehensible abstraction.

### 5. Large Component Files
If a component exceeds 200 lines, extract sub-components, hooks, or utilities.

### 6. Inline Query Keys
```typescript
// BAD
useQuery({ queryKey: ['interviews', 'list', filters] });
// GOOD
useQuery({ queryKey: queryKeys.interviews.list(filters) });
```

---

## Code Quality Gates

| Tool | Purpose | Config |
|---|---|---|
| ESLint | Unused vars, import order, hooks rules, no console.log | `@next/eslint-plugin-next` |
| Prettier | Formatting, line width 100, single quotes, trailing commas | `.prettierrc` |
| TypeScript | Strict mode, no implicit any, strict null checks | `"strict": true` |
| Husky | Pre-commit: lint-staged on changed files | `.husky/pre-commit` |

### ESLint Critical Rules
```javascript
rules: {
  'no-console': ['error', { allow: ['warn', 'error'] }],
  'react-hooks/rules-of-hooks': 'error',
  'react-hooks/exhaustive-deps': 'warn',
  '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
  'import/no-cycle': 'error',
}
```

---

## TypeScript Best Practices

### Strict Mode Enabled
No `as` casts without validation. No `any` except in well-documented edge cases.

### Type Guards for API Responses
```typescript
function isInterview(obj: unknown): obj is Interview {
  return typeof obj === 'object' && obj !== null && 'id' in obj && 'status' in obj;
}
const raw = await response.json();
if (!isInterview(raw)) throw new Error('Invalid API response');
```

### Discriminated Unions Over Optional Fields
```typescript
// BAD
interface Interview { completedAt?: string; cancelledAt?: string; }

// GOOD
type Interview =
  | { status: 'pending'; createdAt: string }
  | { status: 'completed'; createdAt: string; completedAt: string }
  | { status: 'cancelled'; createdAt: string; cancelledAt: string };
```