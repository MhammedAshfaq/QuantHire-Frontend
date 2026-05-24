'use client';

import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Pagination } from '@coe/ui/Pagination';

const ITEMS_PER_PAGE = 3;

type NotificationType = 'system' | 'user' | 'tenant' | 'security';

interface Notification {
  id: string;
  title: string;
  description: string;
  type: NotificationType;
  read: boolean;
  timestamp: string;
  actionable: boolean;
}

const SAMPLE_NOTIFICATIONS: Notification[] = [
  {
    id: '1',
    title: 'New tenant registered',
    description: 'Acme Corp has successfully completed onboarding.',
    type: 'tenant',
    read: false,
    timestamp: '2026-05-21T09:15:00Z',
    actionable: true,
  },
  {
    id: '2',
    title: 'System update completed',
    description: 'Platform v2.4.0 deployment finished successfully across all regions.',
    type: 'system',
    read: false,
    timestamp: '2026-05-21T07:30:00Z',
    actionable: false,
  },
  {
    id: '3',
    title: 'New user invitation accepted',
    description: 'Jane Smith has accepted the invitation and joined Globex Inc as Tenant Admin.',
    type: 'user',
    read: false,
    timestamp: '2026-05-20T16:45:00Z',
    actionable: true,
  },
  {
    id: '4',
    title: 'Suspicious login attempt',
    description: 'Multiple failed login attempts detected for user admin@initech.com from IP 192.168.1.45.',
    type: 'security',
    read: true,
    timestamp: '2026-05-20T14:20:00Z',
    actionable: true,
  },
  {
    id: '5',
    title: 'Weekly report ready',
    description: 'Platform activity report for the week of May 14-20 is available for download.',
    type: 'system',
    read: true,
    timestamp: '2026-05-20T08:00:00Z',
    actionable: true,
  },
  {
    id: '6',
    title: 'User role updated',
    description: 'Bob Wilson\'s role changed from Recruiter to Tenant Admin in Initech.',
    type: 'user',
    read: true,
    timestamp: '2026-05-19T11:30:00Z',
    actionable: false,
  },
  {
    id: '7',
    title: 'Tenant suspended',
    description: 'Stark Industries has been temporarily suspended due to billing issues.',
    type: 'tenant',
    read: true,
    timestamp: '2026-05-19T09:00:00Z',
    actionable: true,
  },
  {
    id: '8',
    title: 'API rate limit warning',
    description: 'Tenant Umbrella Co approaching 90% of API rate limit threshold.',
    type: 'system',
    read: false,
    timestamp: '2026-05-21T06:00:00Z',
    actionable: false,
  },
];

const FILTERS: { label: string; value: NotificationType | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Unread', value: 'all' },
  { label: 'System', value: 'system' },
  { label: 'User', value: 'user' },
];

const TYPE_CONFIG: Record<NotificationType, { icon: React.ReactNode; bg: string }> = {
  system: {
    icon: (
      <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
      </svg>
    ),
    bg: 'bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400',
  },
  user: {
    icon: (
      <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 00-3-3.87" />
        <path d="M16 3.13a4 4 0 010 7.75" />
      </svg>
    ),
    bg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400',
  },
  tenant: {
    icon: (
      <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    bg: 'bg-violet-50 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400',
  },
  security: {
    icon: (
      <svg className="h-3.5 w-3.5 sm:h-4 sm:w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    bg: 'bg-danger-50 text-danger-600 dark:bg-danger-950/50 dark:text-danger-400',
  },
};

function formatTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHrs = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHrs < 24) return `${diffHrs}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(SAMPLE_NOTIFICATIONS);
  const [activeFilter, setActiveFilter] = useState<NotificationType | 'all'>('all');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if (activeFilter === 'all') return notifications;
    return notifications.filter((n) => n.type === activeFilter);
  }, [notifications, activeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    return filtered.slice(start, start + ITEMS_PER_PAGE);
  }, [filtered, page]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success('All notifications marked as read');
  };

  return (
    <div className="animate-fade-in space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 sm:gap-3">
            <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 dark:text-white">Notifications</h1>
            {unreadCount > 0 && (
              <span className="inline-flex items-center rounded-full bg-gradient-to-r from-blue-500 to-purple-500 px-2.5 py-0.5 text-xs font-bold text-white shadow-sm">
                {unreadCount} new
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-0.5 sm:mt-1">Stay on top of platform activity and alerts</p>
        </div>
        <button
          onClick={markAllAsRead}
          disabled={unreadCount === 0}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 transition-colors shrink-0"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5" />
          </svg>
          <span className="hidden sm:inline">Mark all read</span>
          <span className="sm:hidden">Read all</span>
        </button>
      </div>

      {/* Filters */}
      <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="inline-flex gap-1.5 rounded-xl border border-neutral-200 bg-neutral-50 p-1 dark:border-neutral-800 dark:bg-neutral-900 min-w-max">
          {FILTERS.map((f) => (
            <button
              key={f.label}
              onClick={() => { setActiveFilter(f.value !== 'all' ? f.value as NotificationType : 'all' as const); setPage(1); }}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium transition-all ${
                activeFilter === f.value
                  ? 'bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-white'
                  : 'text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200'
              }`}
            >
              {f.label === 'Unread' ? `Unread (${unreadCount})` : f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-neutral-200 bg-white px-4 py-16 dark:border-neutral-700 dark:bg-neutral-900">
          <svg className="mb-4 h-10 w-10 sm:h-12 sm:w-12 text-neutral-300 dark:text-neutral-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1}>
            <path d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
          </svg>
          <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">No notifications</p>
          <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">You&apos;re all caught up</p>
        </div>
      ) : (
        <div className="space-y-2 sm:space-y-3">
          {paginated.map((notification) => {
            const typeConfig = TYPE_CONFIG[notification.type];
            return (
              <div
                key={notification.id}
                className={`rounded-xl border p-3 sm:p-5 transition-all ${
                  !notification.read
                    ? 'border-blue-200 bg-blue-50/70 dark:border-blue-800 dark:bg-blue-950/50'
                    : 'border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900'
                }`}
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className={`flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg sm:rounded-xl ${typeConfig.bg}`}>
                    {typeConfig.icon}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold text-neutral-900 dark:text-white truncate">
                            {notification.title}
                          </h3>
                          {!notification.read && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-blue-500" />
                          )}
                        </div>
                        <p className="mt-0.5 sm:mt-1 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
                          {notification.description}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 sm:mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <span className="inline-flex items-center rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] sm:text-xs font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400 capitalize">
                        {notification.type}
                      </span>
                      <span className="text-[11px] sm:text-xs text-neutral-400 dark:text-neutral-500">
                        {formatTime(notification.timestamp)}
                      </span>
                      <div className="flex-1" />
                      {!notification.read && (
                        <button
                          onClick={() => markAsRead(notification.id)}
                          className="rounded-md px-2 py-1 text-[11px] sm:text-xs font-medium text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200 transition-colors"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        totalItems={filtered.length}
        pageSize={ITEMS_PER_PAGE}
        onPageChange={setPage}
      />
    </div>
  );
}