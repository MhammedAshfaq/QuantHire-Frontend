'use client';

import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Pagination } from '@coe/ui/Pagination';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  tenant: string;
  status: 'active' | 'inactive' | 'invited';
  lastLogin: string;
}

const SAMPLE_USERS: User[] = [
  { id: '1', name: 'John Doe', email: 'john@acme.com', role: 'Super Admin', tenant: 'Acme Corp', status: 'active', lastLogin: '2025-05-19 14:22' },
  { id: '2', name: 'Jane Smith', email: 'jane@globex.com', role: 'Tenant Admin', tenant: 'Globex Inc', status: 'active', lastLogin: '2025-05-18 09:15' },
  { id: '3', name: 'Bob Wilson', email: 'bob@initech.com', role: 'Recruiter', tenant: 'Initech', status: 'inactive', lastLogin: '2025-04-30 11:00' },
  { id: '4', name: 'Alice Brown', email: 'alice@umbrella.com', role: 'Interviewer', tenant: 'Umbrella Co', status: 'active', lastLogin: '2025-05-19 16:45' },
  { id: '5', name: 'Charlie Davis', email: 'charlie@stark.com', role: 'Tenant Admin', tenant: 'Stark Industries', status: 'invited', lastLogin: '\u2014' },
  { id: '6', name: 'Diana Prince', email: 'diana@wayne.com', role: 'Super Admin', tenant: 'Wayne Enterprises', status: 'active', lastLogin: '2025-05-21 08:30' },
  { id: '7', name: 'Bruce Banner', email: 'bruce@oscorp.com', role: 'Interviewer', tenant: 'Oscorp', status: 'active', lastLogin: '2025-05-20 12:15' },
  { id: '8', name: 'Clark Kent', email: 'clark@lexcorp.com', role: 'Recruiter', tenant: 'LexCorp', status: 'inactive', lastLogin: '2025-04-25 16:00' },
];

const STATUS_BADGES: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400',
  inactive: 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400',
  invited: 'bg-blue-100 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
};

const ITEMS_PER_PAGE = 2;

const ROLE_FILTERS = ['All', 'Super Admin', 'Tenant Admin', 'Recruiter', 'Interviewer'] as const;

const AVATAR_GRADIENTS = [
  'from-brand-400 to-brand-600',
  'from-violet-400 to-violet-600',
  'from-emerald-400 to-emerald-600',
  'from-amber-400 to-amber-600',
  'from-rose-400 to-rose-600',
];

export default function UsersPage() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [users, setUsers] = useState(SAMPLE_USERS);
  const [showInvitePanel, setShowInvitePanel] = useState(false);
  const [inviteForm, setInviteForm] = useState({ name: '', email: '', role: 'Recruiter', tenant: 'Acme Corp' });
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
      const matchesRole = roleFilter === 'All' || u.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    return filtered.slice(start, start + ITEMS_PER_PAGE);
  }, [filtered, page]);

  const handleSearch = (val: string) => { setSearch(val); setPage(1); };
  const handleRoleFilter = (val: string) => { setRoleFilter(val); setPage(1); };

  const handleInvite = () => {
    if (!inviteForm.name || !inviteForm.email) {
      toast.error('Please fill in all required fields');
      return;
    }
    const newUser: User = {
      id: String(Date.now()),
      name: inviteForm.name,
      email: inviteForm.email,
      role: inviteForm.role,
      tenant: inviteForm.tenant,
      status: 'invited',
      lastLogin: '\u2014',
    };
    setUsers([newUser, ...users]);
    setShowInvitePanel(false);
    setInviteForm({ name: '', email: '', role: 'Recruiter', tenant: 'Acme Corp' });
    toast.success(`Invitation sent to ${inviteForm.email}`);
  };

  const getAvatarGradient = (id: string) => AVATAR_GRADIENTS[parseInt(id) % AVATAR_GRADIENTS.length];

  return (
    <div className="animate-fade-in space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="page-header mb-0">
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">Manage users across all tenants</p>
        </div>
        <button
          onClick={() => setShowInvitePanel(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-brand-700 hover:to-brand-800 hover:shadow-md"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <line x1="19" y1="8" x2="19" y2="14" />
            <line x1="22" y1="11" x2="16" y2="11" />
          </svg>
          Invite User
        </button>
      </div>

      {/* Invite Panel */}
      {showInvitePanel && (
        <div className="animate-slide-up rounded-xl border border-neutral-200 bg-white p-6 shadow-modal dark:border-neutral-800 dark:bg-neutral-900">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">Invite New User</h3>
            <button
              onClick={() => setShowInvitePanel(false)}
              className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Full Name</label>
              <input
                type="text"
                value={inviteForm.name}
                onChange={(e) => setInviteForm({ ...inviteForm, name: e.target.value })}
                placeholder="e.g. Jane Doe"
                className="block w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm shadow-sm placeholder:text-neutral-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Email Address</label>
              <input
                type="email"
                value={inviteForm.email}
                onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                placeholder="e.g. jane@company.com"
                className="block w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm shadow-sm placeholder:text-neutral-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Role</label>
              <select
                value={inviteForm.role}
                onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
                className="block w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
              >
                <option value="Super Admin">Super Admin</option>
                <option value="Tenant Admin">Tenant Admin</option>
                <option value="Recruiter">Recruiter</option>
                <option value="Interviewer">Interviewer</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Tenant</label>
              <select
                value={inviteForm.tenant}
                onChange={(e) => setInviteForm({ ...inviteForm, tenant: e.target.value })}
                className="block w-full rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
              >
                <option value="Acme Corp">Acme Corp</option>
                <option value="Globex Inc">Globex Inc</option>
                <option value="Initech">Initech</option>
                <option value="Umbrella Co">Umbrella Co</option>
                <option value="Stark Industries">Stark Industries</option>
              </select>
            </div>
          </div>
          <div className="mt-5 flex items-center justify-end gap-3">
            <button
              onClick={() => setShowInvitePanel(false)}
              className="rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800"
            >
              Cancel
            </button>
            <button
              onClick={handleInvite}
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 transition-colors"
            >
              Send Invitation
            </button>
          </div>
        </div>
      )}

      {/* Search and filters */}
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
            placeholder="Search users..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="block w-full rounded-lg border border-neutral-300 py-2.5 pl-10 pr-3.5 text-sm shadow-sm placeholder:text-neutral-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-neutral-500 dark:text-neutral-400">Role:</label>
          <select
            value={roleFilter}
            onChange={(e) => handleRoleFilter(e.target.value)}
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
          >
            {ROLE_FILTERS.map((role) => (
              <option key={role} value={role}>{role}</option>
            ))}
          </select>
          <span className="ml-2 text-sm text-neutral-400 dark:text-neutral-500">{filtered.length} users</span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-card dark:border-neutral-800 dark:bg-neutral-900">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900">
                {['Name', 'Email', 'Role', 'Tenant', 'Status', 'Last Login'].map((h) => (
                  <th key={h} className="px-6 py-3.5 text-xs font-medium uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {paginated.map((user) => (
                <tr key={user.id} className="transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-xs font-bold text-white shadow-sm ${getAvatarGradient(user.id)}`}>
                        {user.name.charAt(0)}
                      </div>
                      <span className="font-medium text-neutral-900 dark:text-white">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-neutral-500 dark:text-neutral-400">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className="text-neutral-700 dark:text-neutral-300">{user.role}</span>
                  </td>
                  <td className="px-6 py-4 text-neutral-600 dark:text-neutral-400">{user.tenant}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGES[user.status]}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${
                        user.status === 'active' ? 'bg-emerald-500' : user.status === 'inactive' ? 'bg-neutral-400' : 'bg-blue-500'
                      }`} />
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-neutral-500 dark:text-neutral-500 font-mono text-xs">{user.lastLogin}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-16 text-center text-sm text-neutral-500 dark:text-neutral-400">
                    <div className="flex flex-col items-center gap-2">
                      <svg className="h-10 w-10 text-neutral-300 dark:text-neutral-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
                        <circle cx="9" cy="7" r="4" />
                      </svg>
                      <p>No users found</p>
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
