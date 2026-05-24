'use client';

import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Pagination } from '@coe/ui/Pagination';

interface Candidate {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'hired' | 'rejected' | 'on_hold';
  appliedFor: string;
  appliedDate: string;
}

const SAMPLE_CANDIDATES: Candidate[] = [
  { id: 'cand_001', name: 'John Doe', email: 'john.doe@email.com', status: 'active', appliedFor: 'Senior React Developer', appliedDate: '2026-05-15' },
  { id: 'cand_002', name: 'Jane Smith', email: 'jane.smith@email.com', status: 'hired', appliedFor: 'Backend Engineer', appliedDate: '2026-05-10' },
  { id: 'cand_003', name: 'Mike Johnson', email: 'mike.johnson@email.com', status: 'active', appliedFor: 'DevOps Specialist', appliedDate: '2026-05-18' },
  { id: 'cand_004', name: 'Sarah Williams', email: 'sarah.williams@email.com', status: 'on_hold', appliedFor: 'UX Designer', appliedDate: '2026-05-12' },
  { id: 'cand_005', name: 'Alex Brown', email: 'alex.brown@email.com', status: 'rejected', appliedFor: 'Product Manager', appliedDate: '2026-05-08' },
  { id: 'cand_006', name: 'Emily Davis', email: 'emily.davis@email.com', status: 'hired', appliedFor: 'Full Stack Developer', appliedDate: '2026-05-05' },
  { id: 'cand_007', name: 'Chris Wilson', email: 'chris.wilson@email.com', status: 'active', appliedFor: 'Data Engineer', appliedDate: '2026-05-20' },
];

const ITEMS_PER_PAGE = 5;

const STATUS_FILTERS = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Hired', value: 'hired' },
  { label: 'Rejected', value: 'rejected' },
  { label: 'On Hold', value: 'on_hold' },
] as const;

const statusConfig: Record<Candidate['status'], { label: string; classes: string }> = {
  active: { label: 'Active', classes: 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400' },
  hired: { label: 'Hired', classes: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' },
  rejected: { label: 'Rejected', classes: 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400' },
  on_hold: { label: 'On Hold', classes: 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400' },
};

export default function CandidatesPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let result = SAMPLE_CANDIDATES;
    if (statusFilter !== 'all') {
      result = result.filter((c) => c.status === statusFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.email.toLowerCase().includes(q) ||
          c.appliedFor.toLowerCase().includes(q)
      );
    }
    return result;
  }, [search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    return filtered.slice(start, start + ITEMS_PER_PAGE);
  }, [filtered, page]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">Candidates</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">Manage and review job applicants</p>
        </div>
        <button
          type="button"
          onClick={() => toast.success('Add candidate feature coming soon!')}
          className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 px-5 py-3 sm:px-4 sm:py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-blue-600 hover:to-blue-700 hover:shadow-md"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 sm:h-4 sm:w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Candidate
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <svg xmlns="http://www.w3.org/2000/svg" className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 dark:text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name, email, or position..."
            className="w-full rounded-xl border border-neutral-200 bg-white py-2.5 pl-10 pr-4 text-sm text-neutral-900 placeholder-neutral-400 shadow-sm transition-all focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder-neutral-500 dark:focus:border-blue-500"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => { setStatusFilter(f.value); setPage(1); }}
            className={[
              'rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all',
              statusFilter === f.value
                ? 'bg-blue-600 text-white shadow-sm dark:bg-blue-500'
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-700',
            ].join(' ')}
          >
            {f.label}
          </button>
        ))}
      </div>

      <p className="text-xs text-neutral-500 dark:text-neutral-400 mb-4">
        {filtered.length} candidate{filtered.length !== 1 ? 's' : ''}
      </p>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-neutral-200 bg-white py-16 dark:border-neutral-700 dark:bg-neutral-900">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-neutral-300 dark:text-neutral-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
          </svg>
          <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">No candidates found</p>
          <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">Try adjusting your search or filter criteria</p>
        </div>
      ) : (
        <div className="space-y-3">
          {paginated.map((candidate) => {
            const status = statusConfig[candidate.status];
            return (
              <div
                key={candidate.id}
                className="group flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm transition-all hover:border-neutral-300 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-purple-500 text-sm font-semibold text-white shadow-sm">
                  {candidate.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 items-center">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-neutral-900 dark:text-white truncate">
                      {candidate.name}
                    </p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                      {candidate.email}
                    </p>
                  </div>
                  <div className="min-w-0 hidden sm:block">
                    <p className="text-sm text-neutral-700 dark:text-neutral-300 truncate">
                      {candidate.appliedFor}
                    </p>
                  </div>
                  <div>
                    <span className={['inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium', status.classes].join(' ')}>
                      {status.label}
                    </span>
                  </div>
                  <div className="hidden lg:block">
                    <p className="text-xs text-neutral-400 dark:text-neutral-500">
                      Applied {new Date(candidate.appliedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    type="button"
                    onClick={() => toast.success(`Viewing ${candidate.name}'s profile`)}
                    className="rounded-lg p-2 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 dark:hover:bg-neutral-800 dark:hover:text-neutral-300"
                    aria-label={`View ${candidate.name}`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => toast.error(`Removed ${candidate.name} from candidates`)}
                    className="rounded-lg p-2 text-neutral-400 hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                    aria-label={`Remove ${candidate.name}`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                    </svg>
                  </button>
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
