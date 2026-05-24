'use client';

import React from 'react';
import Link from 'next/link';

const METRICS = [
  {
    label: 'Total Tenants',
    value: '24',
    trend: '+12.5%',
    up: true,
    icon: (cls: string) => (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    gradient: 'from-blue-500 to-blue-600',
    bgLight: 'bg-blue-50 dark:bg-blue-950/40',
  },
  {
    label: 'Active Users',
    value: '2,847',
    trend: '+8.2%',
    up: true,
    icon: (cls: string) => (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 00-3-3.87" />
        <path d="M16 3.13a4 4 0 010 7.75" />
      </svg>
    ),
    gradient: 'from-emerald-500 to-emerald-600',
    bgLight: 'bg-emerald-50 dark:bg-emerald-950/40',
  },
  {
    label: 'Interviews This Month',
    value: '1,432',
    trend: '+23.1%',
    up: true,
    icon: (cls: string) => (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 2v4" />
        <path d="M16 2v4" />
        <rect x="3" y="4" width="18" height="18" rx="2" />
        <path d="M3 10h18" />
        <path d="M8 14h.01" />
        <path d="M12 14h.01" />
        <path d="M16 14h.01" />
        <path d="M8 18h.01" />
        <path d="M12 18h.01" />
        <path d="M16 18h.01" />
      </svg>
    ),
    gradient: 'from-violet-500 to-violet-600',
    bgLight: 'bg-violet-50 dark:bg-violet-950/40',
  },
  {
    label: 'Platform Revenue',
    value: '$48,290',
    trend: '+18.7%',
    up: true,
    icon: (cls: string) => (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23" />
        <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
      </svg>
    ),
    gradient: 'from-amber-500 to-amber-600',
    bgLight: 'bg-amber-50 dark:bg-amber-950/40',
  },
];

const PIPELINE_STAGES = [
  { label: 'Applied', count: 1847, pct: 100, color: 'bg-brand-500' },
  { label: 'Screened', count: 1023, pct: 55, color: 'bg-brand-400' },
  { label: 'Interviewed', count: 542, pct: 29, color: 'bg-brand-300' },
  { label: 'Accepted', count: 198, pct: 11, color: 'bg-emerald-500' },
];

const SKILLS = [
  'React', 'Python', 'TypeScript', 'AWS', 'Docker',
  'Node.js', 'SQL', 'Machine Learning', 'Kubernetes',
  'GraphQL', 'Go', 'Java', 'Rust', 'Next.js',
];

const RECENT_ACTIVITIES = [
  { action: 'New tenant onboarded', tenant: 'Acme Corp', user: 'John Doe', time: '2 hours ago' },
  { action: 'User role updated', tenant: 'Globex Inc', user: 'Jane Smith', time: '3 hours ago' },
  { action: 'Platform settings modified', tenant: 'QuantHire', user: 'Admin', time: '5 hours ago' },
  { action: 'Tenant suspended', tenant: 'Stark Industries', user: 'Admin', time: '1 day ago' },
  { action: 'New user invited', tenant: 'Initech', user: 'Bob Wilson', time: '1 day ago' },
];

const QUICK_ACTIONS = [
  { label: 'Add Tenant', href: '/tenants', icon: (cls: string) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  )},
  { label: 'Invite User', href: '/users', icon: (cls: string) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <line x1="19" y1="8" x2="19" y2="14" />
      <line x1="22" y1="11" x2="16" y2="11" />
    </svg>
  )},
  { label: 'View Reports', href: '#', icon: (cls: string) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  )},
  { label: 'System Health', href: '#', icon: (cls: string) => (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  )},
];

export default function DashboardPage() {
  return (
    <div className="animate-fade-in space-y-6">
      {/* Page header */}
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Your AI recruitment platform at a glance</p>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {METRICS.map((m) => (
          <div
            key={m.label}
            className="group relative overflow-hidden rounded-xl border border-neutral-200 bg-white p-5 shadow-card transition-all duration-200 hover:shadow-card-hover dark:border-neutral-800 dark:bg-neutral-900"
          >
            <div className="flex items-start justify-between">
              <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${m.bgLight}`}>
                <div className={`h-5 w-5 text-white bg-gradient-to-br ${m.gradient} rounded flex items-center justify-center`}>
                  {m.icon('h-3.5 w-3.5')}
                </div>
              </div>
              <span className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-medium ${
                m.up ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400' : 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-400'
              }`}>
                <svg className={`h-3 w-3 ${m.up ? '' : 'rotate-180'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="18 15 12 9 6 15" />
                </svg>
                {m.trend}
              </span>
            </div>
            <p className="mt-4 text-2xl font-bold text-neutral-900 dark:text-white">{m.value}</p>
            <p className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400">{m.label}</p>
          </div>
        ))}
      </div>

      {/* AI Recruitment Insights */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-neutral-900 dark:text-white">AI Recruitment Insights</h2>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Candidate Pipeline */}
          <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-card dark:border-neutral-800 dark:bg-neutral-900">
            <div className="mb-5 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 dark:bg-brand-950/50">
                <svg className="h-4 w-4 text-brand-600 dark:text-brand-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 20h16" />
                  <path d="M6 16v-4" />
                  <path d="M10 16v-8" />
                  <path d="M14 16v-6" />
                  <path d="M18 16v-2" />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-neutral-900 dark:text-white">Candidate Pipeline</h3>
            </div>
            <div className="space-y-3">
              {PIPELINE_STAGES.map((stage) => (
                <div key={stage.label}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium text-neutral-700 dark:text-neutral-300">{stage.label}</span>
                    <span className="font-semibold text-neutral-900 dark:text-white">{stage.count.toLocaleString()}</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${stage.color}`}
                      style={{ width: `${stage.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Skills Demand */}
          <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-card dark:border-neutral-800 dark:bg-neutral-900">
            <div className="mb-5 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 dark:bg-violet-950/50">
                <svg className="h-4 w-4 text-violet-600 dark:text-violet-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M2 12h20" />
                  <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
                </svg>
              </div>
              <h3 className="text-base font-semibold text-neutral-900 dark:text-white">Top Skills Demand</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {SKILLS.map((skill, idx) => {
                const sizes = ['text-xs', 'text-sm', 'text-base', 'text-lg'];
                const weights = ['font-medium', 'font-semibold', 'font-bold'];
                const colors = [
                  'bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300',
                  'bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300',
                  'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
                  'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
                  'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300',
                ];
                const si = idx % sizes.length;
                const wi = Math.floor(idx / sizes.length) % weights.length;
                const ci = (idx * 3 + 1) % colors.length;
                return (
                  <span
                    key={skill}
                    className={`inline-flex rounded-full px-3 py-1.5 ${sizes[si]} ${weights[wi]} ${colors[ci]} transition-all hover:scale-105 cursor-default`}
                  >
                    {skill}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Platform Activity */}
      <div className="rounded-xl border border-neutral-200 bg-white shadow-card dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <svg className="h-5 w-5 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <h2 className="text-base font-semibold text-neutral-900 dark:text-white">Recent Platform Activity</h2>
          </div>
          <button className="text-sm font-medium text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300">View all</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-100 dark:border-neutral-800">
                <th className="px-6 py-3 text-xs font-medium uppercase tracking-wider text-neutral-400">Action</th>
                <th className="px-6 py-3 text-xs font-medium uppercase tracking-wider text-neutral-400">Tenant</th>
                <th className="px-6 py-3 text-xs font-medium uppercase tracking-wider text-neutral-400">User</th>
                <th className="px-6 py-3 text-xs font-medium uppercase tracking-wider text-neutral-400">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {RECENT_ACTIVITIES.map((act, i) => (
                <tr key={i} className="transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                  <td className="px-6 py-3.5 font-medium text-neutral-900 dark:text-white">{act.action}</td>
                  <td className="px-6 py-3.5 text-neutral-600 dark:text-neutral-400">{act.tenant}</td>
                  <td className="px-6 py-3.5 text-neutral-600 dark:text-neutral-400">{act.user}</td>
                  <td className="px-6 py-3.5 text-neutral-400 dark:text-neutral-500">{act.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-neutral-900 dark:text-white">Quick Actions</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {QUICK_ACTIONS.map((action) => (
            <Link
              key={action.label}
              href={action.href}
              className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3.5 text-sm font-medium text-neutral-700 shadow-card transition-all hover:border-brand-200 hover:text-brand-700 hover:shadow-glow dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:border-brand-800 dark:hover:text-brand-400"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400">
                {action.icon('h-4 w-4')}
              </div>
              {action.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
