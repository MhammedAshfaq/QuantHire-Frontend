'use client';

import React, { useState, useMemo } from 'react';
import toast from 'react-hot-toast';
import { Pagination } from '@coe/ui/Pagination';

interface PlanPermissions {
  aiScoring: boolean;
  customBranding: boolean;
  apiAccess: boolean;
  whiteLabel: boolean;
  slaGuarantee: boolean;
  dedicatedManager: boolean;
  customIntegrations: boolean;
  prioritySupport: boolean;
  advancedAnalytics: boolean;
}

interface Plan {
  id: string;
  name: string;
  slug: string;
  description: string;
  priceMonthly: number;
  priceYearly: number;
  interviewsPerMonth: number;
  maxRecruiters: number;
  maxTeamMembers: number;
  templatesLimit: number | null;
  storageLimit: string;
  videoStorageHours: number;
  features: string[];
  permissions: PlanPermissions;
  tenantCount: number;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

const ITEMS_PER_PAGE = 2;

const SAMPLE_PLANS: Plan[] = [
  {
    id: '1', name: 'Free', slug: 'free',
    description: 'Get started with basic AI-powered interviews for small teams',
    priceMonthly: 0, priceYearly: 0,
    interviewsPerMonth: 5, maxRecruiters: 2, maxTeamMembers: 5,
    templatesLimit: 1, storageLimit: '1 GB', videoStorageHours: 2,
    features: [
      'Up to 5 interviews/month',
      '1 interview template',
      'Basic AI scoring',
      'Email support',
      'Text-based responses',
      'Basic reporting',
    ],
    permissions: { aiScoring: true, customBranding: false, apiAccess: false, whiteLabel: false, slaGuarantee: false, dedicatedManager: false, customIntegrations: false, prioritySupport: false, advancedAnalytics: false },
    tenantCount: 1245, isPublic: true, createdAt: '2025-01-01', updatedAt: '2025-05-15',
  },
  {
    id: '2', name: 'Basic', slug: 'basic',
    description: 'Essential features for growing teams to evaluate candidates',
    priceMonthly: 49, priceYearly: 490,
    interviewsPerMonth: 50, maxRecruiters: 10, maxTeamMembers: 25,
    templatesLimit: 10, storageLimit: '10 GB', videoStorageHours: 20,
    features: [
      'Up to 50 interviews/month',
      '10 interview templates',
      'Advanced AI scoring',
      'Video & audio responses',
      'Custom branding',
      'Priority email support',
      'Basic analytics',
      'API access',
    ],
    permissions: { aiScoring: true, customBranding: true, apiAccess: true, whiteLabel: false, slaGuarantee: false, dedicatedManager: false, customIntegrations: false, prioritySupport: true, advancedAnalytics: false },
    tenantCount: 876, isPublic: true, createdAt: '2025-01-01', updatedAt: '2025-05-18',
  },
  {
    id: '3', name: 'Pro', slug: 'pro',
    description: 'Powerful features for high-volume recruitment teams',
    priceMonthly: 149, priceYearly: 1490,
    interviewsPerMonth: 200, maxRecruiters: 50, maxTeamMembers: 100,
    templatesLimit: null, storageLimit: '50 GB', videoStorageHours: 100,
    features: [
      'Up to 200 interviews/month',
      'Unlimited templates',
      'Advanced AI scoring with LLM',
      'Video, audio & text responses',
      'Custom branding & domain',
      'Advanced analytics & reports',
      'API access & webhooks',
      'Priority chat support',
      'Team collaboration',
      'Custom question library',
    ],
    permissions: { aiScoring: true, customBranding: true, apiAccess: true, whiteLabel: false, slaGuarantee: false, dedicatedManager: false, customIntegrations: false, prioritySupport: true, advancedAnalytics: true },
    tenantCount: 543, isPublic: true, createdAt: '2025-01-01', updatedAt: '2025-05-20',
  },
  {
    id: '4', name: 'Enterprise Lite', slug: 'enterprise-lite',
    description: 'Lightweight enterprise plan for mid-size organizations',
    priceMonthly: 299, priceYearly: 2990,
    interviewsPerMonth: 500, maxRecruiters: 100, maxTeamMembers: 250,
    templatesLimit: 50, storageLimit: '100 GB', videoStorageHours: 200,
    features: [
      'Up to 500 interviews/month',
      '50 interview templates',
      'Advanced AI with LLM scoring',
      'All response types',
      'Custom branding & domain',
      'Advanced analytics & reports',
      'API access & webhooks',
      'Priority chat & phone support',
      'Custom question library',
    ],
    permissions: { aiScoring: true, customBranding: true, apiAccess: true, whiteLabel: false, slaGuarantee: false, dedicatedManager: true, customIntegrations: true, prioritySupport: true, advancedAnalytics: true },
    tenantCount: 156, isPublic: true, createdAt: '2025-02-01', updatedAt: '2025-05-20',
  },
  {
    id: '5', name: 'Enterprise', slug: 'enterprise',
    description: 'Enterprise-grade solution with dedicated infrastructure and support',
    priceMonthly: 499, priceYearly: 4990,
    interviewsPerMonth: 2000, maxRecruiters: 999, maxTeamMembers: 999,
    templatesLimit: null, storageLimit: '500 GB', videoStorageHours: 1000,
    features: [
      'Up to 2000 interviews/month',
      'Unlimited templates & questions',
      'Advanced AI with custom model tuning',
      'All response types',
      'White-label branding',
      'Dedicated account manager',
      'Custom integrations',
      'SLA guarantee (99.9%)',
      '24/7 phone & chat support',
      'On-premise deployment option',
      'Unlimited storage & recordings',
      'Advanced security & compliance',
      'Custom AI scoring models',
    ],
    permissions: { aiScoring: true, customBranding: true, apiAccess: true, whiteLabel: true, slaGuarantee: true, dedicatedManager: true, customIntegrations: true, prioritySupport: true, advancedAnalytics: true },
    tenantCount: 89, isPublic: true, createdAt: '2025-01-01', updatedAt: '2025-05-22',
  },
];

const PERMISSION_LABELS: Record<keyof PlanPermissions, string> = {
  aiScoring: 'AI Scoring',
  customBranding: 'Custom Branding',
  apiAccess: 'API Access',
  whiteLabel: 'White Label',
  slaGuarantee: 'SLA Guarantee',
  dedicatedManager: 'Dedicated Manager',
  customIntegrations: 'Custom Integrations',
  prioritySupport: 'Priority Support',
  advancedAnalytics: 'Advanced Analytics',
};

const PLAN_GRADIENTS: Record<string, string> = {
  Free: 'from-slate-400 to-slate-600',
  Basic: 'from-blue-400 to-blue-600',
  Pro: 'from-violet-400 to-violet-600',
  Enterprise: 'from-amber-400 to-amber-600',
};

const PLAN_BG_GRADIENTS: Record<string, string> = {
  Free: 'from-slate-50 to-slate-100 dark:from-slate-950/30 dark:to-slate-900/20',
  Basic: 'from-blue-50 to-blue-100 dark:from-blue-950/30 dark:to-blue-900/20',
  Pro: 'from-violet-50 to-violet-100 dark:from-violet-950/30 dark:to-violet-900/20',
  Enterprise: 'from-amber-50 to-amber-100 dark:from-amber-950/30 dark:to-amber-900/20',
};

const PLAN_BORDER: Record<string, string> = {
  Free: 'border-slate-200 dark:border-slate-700',
  Basic: 'border-blue-200 dark:border-blue-800',
  Pro: 'border-violet-200 dark:border-violet-800',
  Enterprise: 'border-amber-200 dark:border-amber-800',
};

const PLAN_ACCENT: Record<string, string> = {
  Free: 'bg-slate-500',
  Basic: 'bg-blue-500',
  Pro: 'bg-violet-500',
  Enterprise: 'bg-amber-500',
};

interface PlanFormState {
  name: string; slug: string; description: string;
  priceMonthly: number; priceYearly: number;
  interviewsPerMonth: number; maxRecruiters: number; maxTeamMembers: number;
  templatesLimit: string; storageLimit: string; videoStorageHours: number;
  features: string; isPublic: boolean;
}

const emptyForm = {
  name: '', slug: '', description: '',
  priceMonthly: 0, priceYearly: 0,
  interviewsPerMonth: 10, maxRecruiters: 5, maxTeamMembers: 10,
  templatesLimit: '', storageLimit: '5 GB', videoStorageHours: 5,
  features: '', isPublic: true,
};

export default function SubscriptionsPage() {
  const [search, setSearch] = useState('');
  const [plans, setPlans] = useState(SAMPLE_PLANS);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [viewingPlan, setViewingPlan] = useState<Plan | null>(null);
  const [form, setForm] = useState<PlanFormState>(emptyForm);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    return plans.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [plans, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const paginated = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    return filtered.slice(start, start + ITEMS_PER_PAGE);
  }, [filtered, page]);

  const stats = {
    total: plans.length,
    public: plans.filter((p) => p.isPublic).length,
    hidden: plans.filter((p) => !p.isPublic).length,
    totalTenants: plans.reduce((acc, p) => acc + p.tenantCount, 0),
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const openEdit = (plan: Plan) => {
    setForm({
      name: plan.name, slug: plan.slug, description: plan.description,
      priceMonthly: plan.priceMonthly, priceYearly: plan.priceYearly,
      interviewsPerMonth: plan.interviewsPerMonth, maxRecruiters: plan.maxRecruiters, maxTeamMembers: plan.maxTeamMembers,
      templatesLimit: plan.templatesLimit === null ? '' : String(plan.templatesLimit),
      storageLimit: plan.storageLimit, videoStorageHours: plan.videoStorageHours,
      features: plan.features.join(', '), isPublic: plan.isPublic,
    });
    setEditingId(plan.id);
    setShowForm(true);
  };

  const handleSave = () => {
    if (!form.name || !form.slug) {
      toast.error('Please fill in all required fields');
      return;
    }
    const features = form.features.split(',').map((f) => f.trim()).filter(Boolean);
    const base = {
      slug: form.slug, description: form.description,
      priceMonthly: form.priceMonthly, priceYearly: form.priceYearly,
      interviewsPerMonth: form.interviewsPerMonth, maxRecruiters: form.maxRecruiters, maxTeamMembers: form.maxTeamMembers,
      templatesLimit: form.templatesLimit === '' ? null : parseInt(form.templatesLimit) || null,
      storageLimit: form.storageLimit, videoStorageHours: form.videoStorageHours,
      features, isPublic: form.isPublic,
    };

    if (editingId) {
      setPlans(plans.map((p) =>
        p.id === editingId ? { ...p, name: form.name, ...base, permissions: p.permissions, updatedAt: new Date().toISOString().split('T')[0] ?? '' } : p,
      ));
      toast.success(`Plan "${form.name}" updated`);
    } else {
      const newPlan: Plan = {
        id: String(Date.now()), name: form.name, ...base,
        permissions: { aiScoring: true, customBranding: false, apiAccess: false, whiteLabel: false, slaGuarantee: false, dedicatedManager: false, customIntegrations: false, prioritySupport: false, advancedAnalytics: false },
        tenantCount: 0, createdAt: new Date().toISOString().split('T')[0] ?? '', updatedAt: new Date().toISOString().split('T')[0] ?? '',
      };
      setPlans([newPlan, ...plans]);
      toast.success(`Plan "${form.name}" created`);
    }
    resetForm();
  };

  const handleDelete = (id: string, name: string) => {
    setPlans(plans.filter((p) => p.id !== id));
    toast.success(`Plan "${name}" deleted`);
    if (viewingPlan?.id === id) setViewingPlan(null);
  };

  const toggleStatus = (id: string) => {
    setPlans(plans.map((p) => p.id === id ? { ...p, isPublic: !p.isPublic } : p));
    const plan = plans.find((p) => p.id === id);
    toast.success(`Plan "${plan?.name}" ${plan?.isPublic ? 'hidden' : 'published'}`);
    if (viewingPlan?.id === id) setViewingPlan({ ...viewingPlan, isPublic: !viewingPlan.isPublic });
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="page-header mb-0">
          <h1 className="page-title">Subscription Plans</h1>
          <p className="page-subtitle">Manage pricing plans, limits, and permissions for all tenants</p>
        </div>
        <button
          onClick={() => { resetForm(); setShowForm(true); }}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 to-brand-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-brand-700 hover:to-brand-800 hover:shadow-md"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Add Plan
        </button>
      </div>

      {/* Stats bar */}
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm text-neutral-500 dark:text-neutral-400">
        <span className="font-medium text-neutral-900 dark:text-white">{stats.total} Plans</span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />{stats.public} Published
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-neutral-400" />{stats.hidden} Hidden
        </span>
        <span className="flex items-center gap-1.5">
          <svg className="h-3.5 w-3.5 text-neutral-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
          </svg>
          {stats.totalTenants.toLocaleString()} Active tenants
        </span>
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <div className="animate-slide-up rounded-xl border border-neutral-200 bg-white p-6 shadow-modal dark:border-neutral-800 dark:bg-neutral-900">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-neutral-900 dark:text-white">
              {editingId ? 'Edit Plan' : 'New Plan'}
            </h3>
            <button onClick={resetForm} className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Plan Name</label>
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Pro" className="input-field" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Slug</label>
                <input type="text" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  placeholder="e.g. pro" className="input-field font-mono" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Status</label>
                <select value={form.isPublic ? 'true' : 'false'}
                  onChange={(e) => setForm({ ...form, isPublic: e.target.value === 'true' })}
                  className="input-field">
                  <option value="true">Published</option><option value="false">Hidden</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Description</label>
              <input type="text" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="e.g. Powerful features for high-volume recruitment teams" className="input-field" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Monthly Price ($)</label>
                <input type="number" min={0} step={0.01} value={form.priceMonthly}
                  onChange={(e) => setForm({ ...form, priceMonthly: parseFloat(e.target.value) || 0 })}
                  placeholder="0.00" className="input-field" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Yearly Price ($)</label>
                <input type="number" min={0} step={0.01} value={form.priceYearly}
                  onChange={(e) => setForm({ ...form, priceYearly: parseFloat(e.target.value) || 0 })}
                  placeholder="0.00" className="input-field" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Interviews / Month</label>
                <input type="number" min={0} value={form.interviewsPerMonth}
                  onChange={(e) => setForm({ ...form, interviewsPerMonth: parseInt(e.target.value) || 0 })}
                  placeholder="10" className="input-field" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Video Storage (hours)</label>
                <input type="number" min={0} value={form.videoStorageHours}
                  onChange={(e) => setForm({ ...form, videoStorageHours: parseInt(e.target.value) || 0 })}
                  placeholder="5" className="input-field" />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Max Recruiters</label>
                <input type="number" min={1} value={form.maxRecruiters}
                  onChange={(e) => setForm({ ...form, maxRecruiters: parseInt(e.target.value) || 1 })}
                  placeholder="5" className="input-field" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Max Team Members</label>
                <input type="number" min={1} value={form.maxTeamMembers}
                  onChange={(e) => setForm({ ...form, maxTeamMembers: parseInt(e.target.value) || 1 })}
                  placeholder="10" className="input-field" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Template Limit</label>
                <input type="text" value={form.templatesLimit}
                  onChange={(e) => setForm({ ...form, templatesLimit: e.target.value })}
                  placeholder="e.g. 10 or leave blank for unlimited" className="input-field" />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Storage Limit</label>
                <input type="text" value={form.storageLimit}
                  onChange={(e) => setForm({ ...form, storageLimit: e.target.value })}
                  placeholder="e.g. 10 GB" className="input-field" />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Features (comma-separated)</label>
              <input type="text" value={form.features}
                onChange={(e) => setForm({ ...form, features: e.target.value })}
                placeholder="e.g. Advanced AI scoring, API access, Priority support"
                className="input-field" />
            </div>
          </div>
          <div className="mt-6 flex items-center justify-end gap-3 border-t border-neutral-100 pt-5 dark:border-neutral-800">
            <button onClick={resetForm}
              className="rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800">
              Cancel
            </button>
            <button onClick={handleSave}
              className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 transition-colors">
              {editingId ? 'Update Plan' : 'Create Plan'}
            </button>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative max-w-sm">
        <svg className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400"
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input type="search" placeholder="Search plans..." value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="block w-full rounded-lg border border-neutral-300 py-2.5 pl-10 pr-3.5 text-sm shadow-sm placeholder:text-neutral-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-500" />
      </div>

      {/* Plan cards grid */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-neutral-200 bg-white py-20 shadow-card dark:border-neutral-800 dark:bg-neutral-900">
          <svg className="h-12 w-12 text-neutral-300 dark:text-neutral-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2" /><path d="M12 9v6" /><path d="M9 12h6" />
          </svg>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">No plans found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {paginated.map((plan) => {
            const gradientKey = Object.keys(PLAN_GRADIENTS).includes(plan.name) ? plan.name : 'Free';
            return (
              <div key={plan.id}
                onClick={() => setViewingPlan(plan)}
                className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-xl border bg-gradient-to-b ${PLAN_BG_GRADIENTS[gradientKey]} ${PLAN_BORDER[gradientKey]} shadow-card transition-all hover:shadow-lg hover:-translate-y-0.5`}
              >
                {/* Accent bar */}
                <div className={`h-1.5 w-full shrink-0 ${PLAN_ACCENT[gradientKey]}`} />

                {/* Card body */}
                <div className="flex flex-1 flex-col p-5">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-neutral-900 dark:text-white">{plan.name}</h3>
                      <div className="mt-1 flex items-baseline gap-1">
                        <span className="text-2xl font-bold text-neutral-900 dark:text-white">
                          {plan.priceMonthly === 0 ? 'Free' : `$${plan.priceMonthly}`}
                        </span>
                        {plan.priceMonthly > 0 && (
                          <span className="text-sm text-neutral-500 dark:text-neutral-400">/mo</span>
                        )}
                      </div>
                    </div>
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${PLAN_GRADIENTS[gradientKey]} text-sm font-bold text-white shadow-sm`}>
                      {plan.name.charAt(0)}
                    </div>
                  </div>

                  {/* Limits grid */}
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-white/60 px-3 py-2 dark:bg-neutral-900/60">
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">Interviews</p>
                      <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                        {plan.interviewsPerMonth >= 1000 ? `${(plan.interviewsPerMonth / 1000).toFixed(0)}k` : plan.interviewsPerMonth}/mo
                      </p>
                    </div>
                    <div className="rounded-lg bg-white/60 px-3 py-2 dark:bg-neutral-900/60">
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">Recruiters</p>
                      <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                        {plan.maxRecruiters >= 100 ? 'Unlimited' : plan.maxRecruiters}
                      </p>
                    </div>
                    <div className="rounded-lg bg-white/60 px-3 py-2 dark:bg-neutral-900/60">
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">Team size</p>
                      <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                        {plan.maxTeamMembers >= 100 ? 'Unlimited' : plan.maxTeamMembers}
                      </p>
                    </div>
                    <div className="rounded-lg bg-white/60 px-3 py-2 dark:bg-neutral-900/60">
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">Storage</p>
                      <p className="text-sm font-semibold text-neutral-900 dark:text-white">{plan.storageLimit}</p>
                    </div>
                  </div>

                  {/* Status + tenant count */}
                  <div className="mt-4 flex items-center justify-between">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      plan.isPublic
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                        : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${plan.isPublic ? 'bg-emerald-500' : 'bg-neutral-400'}`} />
                      {plan.isPublic ? 'Published' : 'Hidden'}
                    </span>
                    <span className="text-xs text-neutral-400 dark:text-neutral-500">
                      {plan.tenantCount} tenants
                    </span>
                  </div>

                  {/* Actions overlay */}
                  <div className="mt-4 flex items-center gap-2 border-t border-neutral-200/60 pt-3 dark:border-neutral-700/60">
                    <button onClick={(e) => { e.stopPropagation(); openEdit(plan); }}
                      className="flex-1 rounded-lg px-3 py-1.5 text-xs font-medium text-brand-600 hover:bg-brand-50 dark:text-brand-400 dark:hover:bg-brand-950/40 transition-colors">
                      Edit
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); toggleStatus(plan.id); }}
                      className={`flex-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        plan.isPublic
                          ? 'text-amber-600 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-950/30'
                          : 'text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/30'
                      }`}>
                      {plan.isPublic ? 'Hide' : 'Publish'}
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); handleDelete(plan.id, plan.name); }}
                      className="flex-1 rounded-lg px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40 transition-colors">
                      Delete
                    </button>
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

      {/* Detail side panel */}
      {viewingPlan && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30" onClick={() => setViewingPlan(null)} />
          <div className="fixed inset-y-0 right-0 z-50 w-full max-w-lg animate-slide-left border-l border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex h-full flex-col">
              {/* Panel header */}
              <div className="flex items-center justify-between border-b border-neutral-200 px-6 py-4 dark:border-neutral-800">
                <div className="flex items-center gap-3">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${
                    PLAN_GRADIENTS[viewingPlan.name] ?? 'from-brand-400 to-brand-600'
                  } text-sm font-bold text-white shadow-sm`}>
                    {viewingPlan.name.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">{viewingPlan.name}</h2>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 font-mono">/{viewingPlan.slug}</p>
                  </div>
                </div>
                <button onClick={() => setViewingPlan(null)}
                  className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800">
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              {/* Panel body */}
              <div className="flex-1 overflow-y-auto px-6 py-5">
                <div className="space-y-6">
                  {/* Description */}
                  <p className="text-sm text-neutral-600 dark:text-neutral-400">{viewingPlan.description}</p>

                  {/* Pricing */}
                  <div>
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Pricing</h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-700 dark:bg-neutral-800">
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">Monthly</p>
                        <p className="text-xl font-bold text-neutral-900 dark:text-white">
                          {viewingPlan.priceMonthly === 0 ? 'Free' : `$${viewingPlan.priceMonthly}`}
                        </p>
                      </div>
                      <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-700 dark:bg-neutral-800">
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">Yearly</p>
                        <p className="text-xl font-bold text-neutral-900 dark:text-white">
                          {viewingPlan.priceYearly === 0 ? 'Free' : `$${viewingPlan.priceYearly}`}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Limits */}
                  <div>
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Usage Limits</h4>
                    <div className="space-y-2">
                      {[
                        { label: 'Interviews per month', value: viewingPlan.interviewsPerMonth >= 1000 ? `${(viewingPlan.interviewsPerMonth / 1000).toFixed(0)}k` : String(viewingPlan.interviewsPerMonth) },
                        { label: 'Max recruiters', value: viewingPlan.maxRecruiters >= 100 ? 'Unlimited' : String(viewingPlan.maxRecruiters) },
                        { label: 'Max team members', value: viewingPlan.maxTeamMembers >= 100 ? 'Unlimited' : String(viewingPlan.maxTeamMembers) },
                        { label: 'Templates', value: viewingPlan.templatesLimit === null ? 'Unlimited' : String(viewingPlan.templatesLimit) },
                        { label: 'Storage', value: viewingPlan.storageLimit },
                        { label: 'Video storage', value: `${viewingPlan.videoStorageHours} hours` },
                      ].map((item) => (
                        <div key={item.label} className="flex items-center justify-between rounded-lg border border-neutral-100 px-4 py-2.5 dark:border-neutral-800">
                          <span className="text-sm text-neutral-600 dark:text-neutral-400">{item.label}</span>
                          <span className="text-sm font-semibold text-neutral-900 dark:text-white">{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Features */}
                  <div>
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
                      Features ({viewingPlan.features.length})
                    </h4>
                    <div className="space-y-1.5">
                      {viewingPlan.features.map((f, i) => (
                        <div key={i} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-neutral-700 dark:text-neutral-300">
                          <svg className="h-4 w-4 shrink-0 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          {f}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Permissions matrix */}
                  <div>
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Permissions</h4>
                    <div className="space-y-1">
                      {(Object.keys(viewingPlan.permissions) as (keyof PlanPermissions)[]).map((key) => (
                        <div key={key} className="flex items-center justify-between rounded-lg px-3 py-2">
                          <span className="text-sm text-neutral-600 dark:text-neutral-400">{PERMISSION_LABELS[key]}</span>
                          {viewingPlan.permissions[key] ? (
                            <svg className="h-4 w-4 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          ) : (
                            <svg className="h-4 w-4 text-neutral-300 dark:text-neutral-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Metadata */}
                  <div>
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Plan Info</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between rounded-lg border border-neutral-100 px-4 py-2.5 dark:border-neutral-800">
                        <span className="text-sm text-neutral-600 dark:text-neutral-400">Status</span>
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          viewingPlan.isPublic
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400'
                            : 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400'
                        }`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${viewingPlan.isPublic ? 'bg-emerald-500' : 'bg-neutral-400'}`} />
                          {viewingPlan.isPublic ? 'Published' : 'Hidden'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg border border-neutral-100 px-4 py-2.5 dark:border-neutral-800">
                        <span className="text-sm text-neutral-600 dark:text-neutral-400">Active tenants</span>
                        <span className="text-sm font-semibold text-neutral-900 dark:text-white">{viewingPlan.tenantCount}</span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg border border-neutral-100 px-4 py-2.5 dark:border-neutral-800">
                        <span className="text-sm text-neutral-600 dark:text-neutral-400">Created</span>
                        <span className="text-sm text-neutral-900 dark:text-white">{viewingPlan.createdAt}</span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg border border-neutral-100 px-4 py-2.5 dark:border-neutral-800">
                        <span className="text-sm text-neutral-600 dark:text-neutral-400">Last updated</span>
                        <span className="text-sm text-neutral-900 dark:text-white">{viewingPlan.updatedAt}</span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg border border-neutral-100 px-4 py-2.5 dark:border-neutral-800">
                        <span className="text-sm text-neutral-600 dark:text-neutral-400">Slug</span>
                        <span className="font-mono text-sm text-neutral-900 dark:text-white">/{viewingPlan.slug}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Panel footer */}
              <div className="flex items-center gap-3 border-t border-neutral-200 px-6 py-4 dark:border-neutral-800">
                <button onClick={() => { openEdit(viewingPlan); setViewingPlan(null); }}
                  className="flex-1 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 transition-colors">
                  Edit Plan
                </button>
                <button onClick={() => toggleStatus(viewingPlan.id)}
                  className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold shadow-sm transition-colors ${
                    viewingPlan.isPublic
                      ? 'bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-950/30 dark:text-amber-400 dark:hover:bg-amber-950/50'
                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:text-emerald-400 dark:hover:bg-emerald-950/50'
                  }`}>
                  {viewingPlan.isPublic ? 'Hide' : 'Publish'}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      <style jsx>{`
        .input-field {
          display: block;
          width: 100%;
          border-radius: 0.5rem;
          border: 1px solid #d4d4d4;
          padding: 0.625rem 0.875rem;
          font-size: 0.875rem;
          box-shadow: 0 1px 2px rgba(0,0,0,0.05);
          outline: none;
          transition: border-color 0.15s, box-shadow 0.15s;
        }
        .input-field:focus {
          border-color: #6366f1;
          box-shadow: 0 0 0 2px rgba(99,102,241,0.2);
        }
        :global(.dark) .input-field {
          background: #262626;
          border-color: #525252;
          color: white;
        }
        :global(.dark) .input-field:focus {
          border-color: #818cf8;
          box-shadow: 0 0 0 2px rgba(129,140,248,0.2);
        }
        .input-field::placeholder {
          color: #a3a3a3;
        }
        :global(.dark) .input-field::placeholder {
          color: #737373;
        }
      `}</style>
    </div>
  );
}
