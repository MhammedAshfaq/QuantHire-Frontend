# Admin Panel — Screen Flow & Navigation

## 1. Global Navigation Structure

```
┌────────────────────────────────────────────────────────────────────┐
│  [☰]  [🏠] › [Page Name]                        [🌙] [🔔3] [👤 ▼] │
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  ┌─────────────────────────────────────────┐                      │
│  │ QH  QuantHire                           │                      │
│  │                                         │                      │
│  │ ■ Dashboard                             │    PAGE CONTENT      │
│  │ ■ Tenants                               │                      │
│  │ ■ Users                                 │                      │
│  │ ■ Interview Test                        │                      │
│  │ ■ Notifications                         │                      │
│  │ ■ Settings                              │                      │
│  │                                         │                      │
│  │ ┌───────────────────────┐               │                      │
│  │ │ 👤 Admin User         │               │                      │
│  │ │ admin@quanthire.com   │               │                      │
│  │ └───────────────────────┘               │                      │
│  └─────────────────────────────────────────┘                      │
└────────────────────────────────────────────────────────────────────┘
```

- **Sidebar**: Collapsible (icon-only mode), persistent on desktop, overlay on mobile
- **Header**: Breadcrumb + theme toggle + notification bell + user dropdown
- **Mobile**: Hamburger menu opens sidebar as overlay

## 2. Authentication Flow

```
                    ┌─────────────┐
                    │   /login    │
                    │  (Public)   │
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │  Enter      │
                    │  credentials│
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │  POST       │
                    │  /auth/login│
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              │ SUCCESS    │            │ FAIL
              ▼            │            ▼
    ┌─────────────────┐    │   ┌─────────────────┐
    │ Store token +   │    │   │ Show error      │
    │ redirect /dash  │    │   │ toast           │
    └─────────────────┘    │   └─────────────────┘
                           │
                           ▼
                  ┌─────────────────┐
                  │ Middleware      │
                  │ checks cookie   │
                  │ on every route  │
                  └─────────────────┘

    Logout Flow:
    Dashboard → User Dropdown → "Sign out"
        → authStore.logout() → clear tokens
        → toast "Logged out" → redirect /login
```

## 3. Dashboard Screen Flow

```
/dashboard
    │
    ├── Metric Cards (4)
    │   ├── Total Tenants → [click] → /tenants (no direct link, visual only)
    │   ├── Active Users  → [click] → /users
    │   ├── Interviews This Month → [click] → /interviews
    │   └── Platform Revenue → [click] → visual only
    │
    ├── AI Recruitment Insights
    │   ├── Candidate Pipeline (funnel visualization)
    │   └── Top Skills Demand (tag cloud)
    │
    ├── Recent Platform Activity (table)
    │   └── "View all" → [click] → /notifications
    │
    └── Quick Actions (grid)
        ├── Add Tenant    → [click] → /tenants (opens panel)
        ├── Invite User   → [click] → /users (opens panel)
        ├── View Reports  → [click] → # (coming soon)
        └── System Health → [click] → # (coming soon)
```

## 4. Tenants Management Flow

```
/tenants
    │
    ├── Page Header
    │   ├── Title + subtitle
    │   └── [+ Add Tenant] button
    │       └── [click] → Toggle inline Add Panel
    │           ├── Name input
    │           ├── Domain input
    │           ├── Plan selector (Starter/Business/Enterprise)
    │           ├── [Cancel] → close panel
    │           └── [Create Tenant]
    │               ├── Validation → error toast if empty
    │               └── Success → add to list, close panel, success toast
    │
    ├── Stats Bar (Total / Active / Inactive / Suspended counts)
    │
    ├── Search + Filter
    │   ├── Search input (name/domain)
    │   └── Filter pills (All / Active / Inactive / Suspended)
    │
    └── Tenants Table
        ├── Columns: Name | Domain | Plan | Status | Users | Created | Actions
        ├── Each row:
        │   ├── [View] → /tenants/:id (route exists but no detail page yet)
        │   └── [Delete] → confirm → remove from list → toast
        └── Empty state → "No tenants found" illustration
```

## 5. Users Management Flow

```
/users
    │
    ├── Page Header
    │   ├── Title + subtitle
    │   └── [+ Invite User] button
    │       └── [click] → Toggle inline Invite Panel
    │           ├── Full Name input
    │           ├── Email input
    │           ├── Role selector (Super Admin/Tenant Admin/Recruiter/Interviewer)
    │           ├── Tenant selector
    │           ├── [Cancel] → close panel
    │           └── [Send Invitation]
    │
    ├── Search + Filter
    │   ├── Search input (name/email)
    │   ├── Role dropdown selector
    │   └── Count badge (N users)
    │
    └── Users Table
        ├── Columns: Name | Email | Role | Tenant | Status | Last Login
        ├── Avatar with gradient background (first letter)
        ├── Status badges (active/inactive/invited) with dot indicators
        └── Empty state → "No users found" illustration
```

## 6. Notifications Screen Flow

```
/notifications
    │
    ├── Header
    │   ├── Title + unread count badge (e.g., "3 new")
    │   └── [Mark all read] button
    │       └── Disabled when unreadCount === 0
    │
    ├── Filter Tabs (pill-style segmented control)
    │   ├── All | Unread (count) | System | User
    │   └── Horizontal scroll on mobile
    │
    └── Notification List
        ├── Each card:
        │   ├── Type icon (system=gear, user=people, tenant=building, security=shield)
        │   ├── Title (bold if unread)
        │   ├── Description
        │   ├── Type badge
        │   ├── Relative timestamp (e.g., "2h ago")
        │   └── [Mark read] button (only shown for unread)
        │
        ├── Unread cards → blue border + blue background
        ├── Read cards → neutral border + white background
        └── Empty state → "No notifications — You're all caught up"
```

## 7. Settings Screen Flow

```
/settings
    │
    ├── Header (Title + subtitle)
    │
    └── Tabbed Interface
        │
        ├── [General] Tab
        │   ├── Application Name (text input)
        │   ├── Support Email (email input)
        │   ├── Default Language (dropdown: EN/ES/FR/DE)
        │   └── [Save changes] → simulated 800ms → success toast
        │
        ├── [Security] Tab
        │   ├── Session Timeout (dropdown: 15min - 8hrs)
        │   ├── MFA Toggle (enabled/disabled)
        │   ├── Password Policy (read-only info card)
        │   └── [Save changes] → simulated save
        │
        ├── [Notifications] Tab
        │   ├── 4 toggle rows:
        │   │   ├── New tenant registration
        │   │   ├── User account changes
        │   │   ├── System alerts
        │   │   └── Weekly report
        │   └── [Save changes] → simulated save
        │
        └── [API] Tab
            ├── API Key (masked display + [Regenerate] button)
            ├── Webhook URL (text input)
            └── [Save changes] → simulated save
```

## 8. Interview Test Drive Flow

```
/interviews
    │
    ├── Header (Title + description)
    │
    └── 3-Step Wizard
        │
        ├── STEP 1: Setup
        │   ├── Candidate Name (text input)
        │   ├── Position (text input)
        │   ├── Question Categories (multi-select pills: Technical/Behavioral/Problem Solving/Communication)
        │   └── [Start Test Interview] button
        │       └── Disabled until all fields filled + at least 1 category selected
        │
        ├── STEP 2: Questions
        │   ├── Candidate info bar (name + position)
        │   ├── Progress bar (per-question)
        │   ├── [Run Simulation] button → auto-answers each question
        │   │   └── 1.2s interval per question → shows AI responses
        │   └── Question cards (category badge, question text, AI answer)
        │
        └── STEP 3: Results
            ├── Overall score (circular display with color coding)
            ├── Score breakdown grid (4 dimensions with progress bars)
            ├── AI Feedback section
            ├── Question breakdown (accordion)
            └── [Run Another Test] → reset to step 1
```

## 9. Mobile Navigation Behavior

| Breakpoint | Sidebar | Header |
|---|---|---|
| `lg` (1024px+) | Persistent, collapsible | Full breadcrumb + all actions |
| `sm` (640px+) | Hidden, overlay on hamburger | Short breadcrumb |
| Default (<640px) | Hidden, full-screen overlay | Minimal title, compact actions |

## 10. Cross-Page Navigation Map

```
/login ────(auth success)────→ /dashboard
                                 │
                  ┌──────────────┼──────────────┐
                  ▼              ▼              ▼
             /tenants        /users        /interviews
                  │
                  ▼
           /tenants/:id
           (route exists,
            no page yet)

/dashboard ──(bell icon)──→ /notifications
/dashboard ──(avatar dropdown → Settings)──→ /settings
/notifications ──(click notification)──→ [relevant page — not implemented yet]
```
