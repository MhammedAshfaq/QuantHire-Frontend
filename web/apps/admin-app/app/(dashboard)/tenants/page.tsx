'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Pagination } from '@coe/ui/Pagination';

interface Tenant {
  id: string;
  name: string;
  domain: string;
  plan: string;
  status: 'active' | 'inactive' | 'suspended';
  users: number;
  createdAt: string;
}

const ITEMS_PER_PAGE = 2;

const SAMPLE_TENANTS: Tenant[] = [
  { id: '1', name: 'Acme Corp', domain: 'acme.example.com', plan: 'Enterprise', status: 'active', users: 245, createdAt: '2025-01-15' },
  { id: '2', name: 'Globex Inc', domain: 'globex.example.com', plan: 'Business', status: 'inactive', users: 98, createdAt: '2025-02-20' },
  { id: '3', name: 'Initech', domain: 'initech.example.com', plan: 'Enterprise', status: 'active', users: 512, createdAt: '2025-03-10' },
  { id: '4', name: 'Umbrella Co', domain: 'umbrella.example.com', plan: 'Starter', status: 'active', users: 45, createdAt: '2025-04-01' },
  { id: '5', name: 'Stark Industries', domain: 'stark.example.com', plan: 'Enterprise', status: 'suspended', users: 180, createdAt: '2025-04-15' },
  { id: '6', name: 'Wayne Enterprises', domain: 'wayne.example.com', plan: 'Business', status: 'active', users: 320, createdAt: '2025-04-20' },
  { id: '7', name: 'Oscorp', domain: 'oscorp.example.com', plan: 'Starter', status: 'active', users: 28, createdAt: '2025-05-01' },
  { id: '8', name: 'LexCorp', domain: 'lexcorp.example.com', plan: 'Enterprise', status: 'inactive', users: 95, createdAt: '2025-05-05' },
];

const PLAN_BADGES: Record<string, string> = {
  Enterprise: 'bg-purple-100 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300',
  Business: 'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
  Starter: 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300',
};

const STATUS_BADGES: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400',
  inactive: 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400',
  suspended: 'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400',
};

const FILTER_PILLS = ['All', 'Active', 'Inactive', 'Suspended'] as const;

export default function TenantsPage() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('All');
  const [showAddPanel, setShowAddPanel] = useState(false);
  const [tenants, setTenants] = useState(SAMPLE_TENANTS);
  const [form, setForm] = useState({ name: '', domain: '', plan: 'Starter' });
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return tenants.filter((t) => {
      const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase()) || t.domain.toLowerCase().includes(search.toLowerCase());
      const matchesFilter = filter === 'All' || t.status === (filter.toLowerCase() as typeof t.status);
      return matchesSearch && matchesFilter;
    });
  }, [tenants, search, filter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    return filtered.slice(start, start + ITEMS_PER_PAGE);
  }, [filtered, page]);

  const stats = {
    total: tenants.length,
    active: tenants.filter((t) => t.status === 'active').length,
    inactive: tenants.filter((t) => t.status === 'inactive').length,
    suspended: tenants.filter((t) => t.status === 'suspended').length,
  };

  const handleSearch = (val: string) => { setSearch(val); setPage(1); };
  const handleFilter = (val: string) => { setFilter(val); setPage(1); };

  const handleAddTenant = () => {
    if (!form.name || !form.domain) {
      toast.error('Please fill in all required fields');
      return;
    }
    const newTenant: Tenant = {
      id: String(Date.now()),
      name: form.name,
      domain: form.domain,
      plan: form.plan,
      status: 'active',
      users: 0,
      createdAt: new Date().toISOString().split('T')[0] ?? '',
    };
    setTenants([newTenant, ...tenants]);
    setShowAddPanel(false);
    setForm({ name: '', domain: '', plan: 'Starter' });
    toast.success(`Tenant "${form.name}" created successfully`);
  };

  const handleDelete = (id: string, name: string) => {
    setTenants(tenants.filter((t) => t.id !== id));
    toast.success(`Tenant "${name}" deleted`);
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="page-header mb-0">
          <h1 className="page-title">Tenants</h1>
          <p className="page-subtitle">Manage organizations on the platform</p>
        </div>
        <button
          onClick={() => setShowAddPanel(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-brand-700 hover:to-brand-800 hover:shadow-md"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Tenant
        </button>
      </div>

      {/* Add Tenant Panel */}
      {showAddPanel && (
        <div className="animate-slide-up rounded-xl border border-neutral-200 bg-white p-6 shadow-modal dark:border-neutral-800 dark:bg-neutral-900">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">New Tenant</h3>
            <button
              onClick={() => setShowAddPanel(false)}
              className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Tenant Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Acme Corp"
                className="block w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm shadow-sm placeholder:text-neutral-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Domain</label>
              <input
                type="text"
                value={form.domain}
                onChange={(e) => setForm({ ...form, domain: e.target.value })}
                placeholder="e.g. acme.com"
                className="block w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm shadow-sm placeholder:text-neutral-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Plan</label>
              <select
                value={form.plan}
                onChange={(e) => setForm({ ...form, plan: e.target.value })}
                className="block w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
              >
                <option value="Starter">Starter</option>
                <option value="Business">Business</option>
                <option value="Enterprise">Enterprise</option>
              </select>
            </div>
          </div>
          <div className="mt-5 flex items-center justify-end gap-3">
            <button
              onClick={() => setShowAddPanel(false)}
              className="rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              Cancel
            </button>
            <button
              onClick={handleAddTenant}
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 transition-colors"
            >
              Create Tenant
            </button>
          </div>
        </div>
      )}

      {/* Stats bar */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-neutral-500 dark:text-neutral-400">
        <span className="font-medium text-neutral-900 dark:text-white">{stats.total} Total</span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          {stats.active} Active
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-neutral-400" />
          {stats.inactive} Inactive
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-red-500" />
          {stats.suspended} Suspended
        </span>
      </div>

      {/* Search and filter */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-sm flex-1">
          <svg
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            placeholder="Search tenants..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="block w-full rounded-lg border border-neutral-300 py-2.5 pl-10 pr-3.5 text-sm shadow-sm placeholder:text-neutral-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-500"
          />
        </div>
        <div className="flex gap-1.5">
          {FILTER_PILLS.map((pill) => (
            <button
              key={pill}
              onClick={() => handleFilter(pill)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-all ${
                filter === pill
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-700'
              }`}
            >
              {pill}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-card dark:border-neutral-800 dark:bg-neutral-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900">
                {['Name', 'Domain', 'Plan', 'Status', 'Users', 'Created', 'Actions'].map((h) => (
                  <th key={h} className="px-6 py-3.5 text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {paginated.map((tenant) => (
                <tr key={tenant.id} className="transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-400 to-brand-600 text-xs font-bold text-white shadow-sm">
                        {tenant.name.charAt(0)}
                      </div>
                      <span className="font-medium text-neutral-900 dark:text-white">{tenant.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-neutral-500 dark:text-neutral-400">{tenant.domain}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${PLAN_BADGES[tenant.plan]}`}>
                      {tenant.plan}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGES[tenant.status]}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${
                        tenant.status === 'active' ? 'bg-emerald-500' : tenant.status === 'inactive' ? 'bg-neutral-400' : 'bg-red-500'
                      }`} />
                      {tenant.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-neutral-600 dark:text-neutral-400">{tenant.users}</td>
                  <td className="px-6 py-4 text-neutral-500 dark:text-neutral-500">{tenant.createdAt}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/tenants/${tenant.id}`}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-950/50"
                      >
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                        View
                      </Link>
                      <button
                        onClick={() => handleDelete(tenant.id, tenant.name)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                      >
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                        </svg>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center text-sm text-neutral-500 dark:text-neutral-400">
                    <div className="flex flex-col items-center gap-2">
                      <svg className="h-10 w-10 text-neutral-300 dark:text-neutral-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                      </svg>
                      <p>No tenants found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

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
