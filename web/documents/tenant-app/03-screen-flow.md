# Tenant Panel — Screen Flow & Navigation

## 1. Global Navigation Structure

```
┌────────────────────────────────────────────────────────────────────┐
│  [☰]  [🏠] › [Page Name]              [Overview|Interviews] 🌙🔔3 👤 ▼│
├────────────────────────────────────────────────────────────────────┤
│                                                                    │
│  ┌─────────────────────────────────────────┐                      │
│  │ QH  QuantHire                           │                      │
│  │                                         │                      │
│  │ ■ Dashboard                             │    PAGE CONTENT      │
│  │ ■ Interviews                            │                      │
│  │ ■ Candidates                            │                      │
│  │ ■ Notifications                         │                      │
│  │ ■ Settings                              │                      │
│  │                                         │                      │
│  │ ┌───────────────────────┐               │                      │
│  │ │ 👤 User Name          │               │                      │
│  │ │ user@email.com        │               │                      │
│  │ └───────────────────────┘               │                      │
│  └─────────────────────────────────────────┘                      │
└────────────────────────────────────────────────────────────────────┘
```

- **Sidebar**: 5 navigation items, collapsible on desktop, overlay on mobile
- **Header**: Quick nav pills (Overview | Interviews) on desktop for fast switching
- **Breadcrumb**: Hidden on mobile, visible on `sm:` and up
- **Mobile**: Hamburger menu opens sidebar overlay with backdrop

## 2. Authentication Flow

```
                    ┌─────────────┐
                    │   /login    │
                    │  (Public)   │
                    └──────┬──────┘
                           │
                    ┌──────▼──────┐
                    │  LoginForm  │
                    │  component  │
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              │ SUCCESS    │            │ FAIL
              ▼            │            ▼
    ┌─────────────────┐    │   ┌─────────────────┐
    │ Store tokens in │    │   │ Show error msg  │
    │ localStorage    │    │   │ in form         │
    └─────────────────┘    │   └─────────────────┘
                           │
                           ▼
                  ┌─────────────────┐
                  │ Redirect to     │
                  │ ?redirect param │
                  │ or /dashboard   │
                  └─────────────────┘

    Edge case: If already authenticated on /login
    → middleware redirects to /dashboard

    Logout:
    UserDropdown → "Sign out"
    → authStore.logout() → clear tokens → /login
```

## 3. Dashboard Screen Flow

```
/dashboard
    │
    ├── Stat Cards (4)
    │   ├── Active Interviews → visual only
    │   ├── Total Candidates → visual only (click → /candidates not wired)
    │   ├── Completed → visual only
    │   └── Upcoming → visual only
    │
    ├── AI-Powered Insights
    │   ├── Candidate Pipeline (4-stage funnel)
    │   │   Applied → Screened → Interviewed → Shortlisted
    │   └── Hiring Velocity (4-stage timing bars)
    │       Screening → Interview → Technical → Decision
    │
    ├── Recent Interviews (list)
    │   ├── Each row: Avatar, Name, Position, Date, StatusBadge, Score
    │   ├── [click row] → /interviews/{id}
    │   ├── [View all] → /interviews
    │   └── [View All Interviews] button at bottom
    │
    └── Quick Actions (3 buttons)
        ├── Schedule Interview → [click] → /interviews (opens modal)
        ├── View Candidates  → [click] → /candidates
        └── Configure Settings → [click] → /settings
```

## 4. Interviews Screen Flow

```
/interviews
    │
    ├── Header → [Schedule Interview] button
    │   └── [click] → opens CreateInterviewModal
    │
    ├── Status Tabs (pill-style)
    │   All | Scheduled | In Progress | Completed | Cancelled
    │   └── Active tab filters the list
    │
    ├── Search Input (candidate name or position)
    │
    ├── Interviews Table (from @coe/ui/Table)
    │   ├── Columns: Candidate (avatar+name) | Position | Date | Status | Score | Actions
    │   ├── [click row] → /interviews/{id}
    │   └── Empty state → "No interviews found"
    │
    └── CreateInterviewModal
        ├── Candidate selector
        ├── Date/time picker
        ├── Questions section
        ├── [Cancel] → close modal
        └── [Create] → mutation → invalidate list → close → toast

    /interviews/{id}
    │
    ├── Back button → router.back()
    │
    ├── Header Card
    │   ├── Candidate name + position
    │   ├── StatusBadge + Score (if completed)
    │   └── Scheduled date + Candidate ID
    │
    ├── Questions Card
    │   └── Question list (numbered)
    │       ├── Type badge (Technical/Behavioral/Situational)
    │       ├── Score (if scored)
    │       ├── Question text
    │       └── Candidate answer (if available)
    │
    ├── Feedback Card (only if completed)
    │   ├── Overall score (large number)
    │   ├── Strengths list
    │   ├── Weaknesses list
    │   ├── Notes
    │   └── Recommendation (Hire/Reconsider/Reject badge)
    │
    └── Status Actions
        ├── [Start Interview] — if status === 'scheduled'
        ├── [Reschedule] — if status === 'scheduled'
        ├── [Complete Interview] — if status === 'in_progress'
        └── [Cancel Interview] — if status === 'scheduled' | 'in_progress'
```

## 5. Candidates Screen Flow

```
/candidates
    │
    ├── Header
    │   ├── Title + subtitle
    │   └── [+ Add Candidate] button
    │       └── [click] → toast "Add candidate feature coming soon!"
    │
    ├── Search Input (name, email, or position)
    │
    ├── Status Filter Pills
    │   All | Active | Hired | Rejected | On Hold
    │
    ├── Count label ("N candidates")
    │
    └── Candidate List
        ├── CandidateCard (each row)
        │   ├── Avatar (first letter, gradient background)
        │   ├── Name + Email
        │   ├── Position (hidden on mobile — sm:hidden)
        │   ├── StatusBadge (color-coded)
        │   ├── Applied date (hidden on mobile — lg:hidden)
        │   └── Actions (hidden by default — hover reveal)
        │       ├── [View] (eye icon) → toast "Viewing profile"
        │       └── [Remove] (trash icon) → toast "Removed candidate"
        │
        └── Empty state → "No candidates found" + "Try adjusting filters"
```

## 6. Notifications Screen Flow

```
/notifications
    │
    ├── Header
    │   ├── Title + unread badge (e.g., "3 new")
    │   └── [Mark all read] / [Read all] button (responsive text)
    │       └── Disabled when unreadCount === 0
    │
    ├── Filter Tabs (horizontal scroll on mobile)
    │   All | Unread (count) | Interview | Candidate
    │
    └── Notification List
        ├── Each Card:
        │   ├── TypeIcon (system=gear, interview=calendar, candidate=people, security=shield)
        │   ├── Title (bold if unread) + blue dot indicator
        │   ├── Description
        │   ├── Type badge + relative timestamp
        │   └── [Mark read] (only on unread)
        ├── Unread → blue border + blue-tinted bg
        ├── Read → neutral border + white bg
        └── Empty → "No notifications — You're all caught up"
```

## 7. Settings Screen Flow

```
/settings
    │
    ├── Header (title + subtitle)
    │
    └── Two-Column Layout (lg: flex-row, below lg: stacked)
        │
        ├── Left: Tab Navigation (horizontal scroll on mobile)
        │   ├── [Company Profile] — building icon
        │   ├── [Branding] — paintbrush icon
        │   ├── [Interview Settings] — calendar icon
        │   └── [Notifications] — bell icon
        │
        └── Right: Tab Content
            │
            ├── [Company Profile] Tab
            │   ├── Company Name (text)
            │   ├── Industry (select: Technology/Healthcare/Finance/etc.)
            │   ├── Company Size (select: 1-10/10-50/50-200/200-1000/1000+)
            │   ├── Website URL (url input)
            │   └── [Save Profile] → toast
            │
            ├── [Branding] Tab
            │   ├── Primary Color (color picker + hex display)
            │   ├── Logo URL (text input)
            │   ├── Live Preview (header bar, button, badge, progress bar with chosen color)
            │   └── [Save Branding] → toast
            │
            ├── [Interview Settings] Tab
            │   ├── Default Duration (number: 15-180 min)
            │   ├── Score Threshold (number: 0-100%)
            │   ├── [Auto Schedule] toggle
            │   ├── [Reminder Email] toggle
            │   └── [Save Settings] → toast
            │
            └── [Notifications] Tab
                ├── [New Candidate Application] toggle
                ├── [Interview Completed] toggle
                ├── [Score Ready] toggle
                ├── [Weekly Report] toggle
                └── [Save Preferences] → toast
```

## 8. Cross-Page Navigation Map

```
/login ─────(auth success)──→ /dashboard (or redirect param)
                                 │
                  ┌──────────────┼──────────────┐
                  ▼              ▼              ▼
             /interviews    /candidates    /settings
                  │
                  ▼
           /interviews/{id}
           (back button → router.back())

/dashboard ──(Recent Interview row click)──→ /interviews/{id}
/dashboard ──(View All / View All Interviews)──→ /interviews
/dashboard ──(Schedule Interview quick action)──→ /interviews (modal opens)
/dashboard ──(View Candidates quick action)──→ /candidates
/dashboard ──(Configure Settings quick action)──→ /settings

/notifications ←── (bell icon in header, any page)
/interviews ←── (Schedule Interview button)
```

## 9. Mobile Responsive Behavior

| Screen | Sidebar | Header | Page Content |
|---|---|---|---|
| `lg` (1024px+) | Persistent, collapsible to icons | Quick nav pills + full breadcrumb | Standard layout |
| `sm` (640px+) | Overlay on hamburger | Breadcrumb visible, compact | Responsive grids |
| <640px | Full-screen overlay | Minimal, no breadcrumb | Single column, stacked |

## 10. Key User Journeys

### Journey 1: Schedule and Review an Interview
```
1. User logs in → /dashboard
2. Clicks "Schedule Interview" → /interviews (modal opens)
3. Fills form, clicks Create → list refreshes
4. Clicks on the new interview row → /interviews/{id}
5. Clicks "Start Interview" → status changes
6. Later returns → sees completion + score + feedback
```

### Journey 2: Manage Candidates
```
1. Navigates to /candidates
2. Searches by name/email/position
3. Filters by status (Active/Hired/Rejected/On Hold)
4. Views candidate details via eye icon
5. Removes candidates via trash icon
```

### Journey 3: Configure Tenant Branding
```
1. Navigates to /settings
2. Clicks "Branding" tab
3. Picks primary color using color picker
4. Sees live preview update in real-time
5. Clicks "Save Branding"
```

### Journey 4: Review Daily Notifications
```
1. Sees bell icon badge count in header
2. Clicks → /notifications
3. Filters by "Unread" to see new items
4. Clicks "Mark read" on individual items or "Mark all read"
5. Notifications turn to neutral styling
```
