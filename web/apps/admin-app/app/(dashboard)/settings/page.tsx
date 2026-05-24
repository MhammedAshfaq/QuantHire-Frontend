'use client';

import React, { useState } from 'react';
import toast from 'react-hot-toast';

type Tab = 'general' | 'security' | 'notifications' | 'api';

const TABS: { key: Tab; label: string }[] = [
  { key: 'general', label: 'General' },
  { key: 'security', label: 'Security' },
  { key: 'notifications', label: 'Notifications' },
  { key: 'api', label: 'API' },
];

function Toggle({ enabled, onChange }: { enabled: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:focus:ring-offset-neutral-900 ${
        enabled ? 'bg-brand-600' : 'bg-neutral-200 dark:bg-neutral-700'
      }`}
      role="switch"
      aria-checked={enabled}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
          enabled ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('general');
  const [saving, setSaving] = useState<string | null>(null);

  const [generalForm, setGeneralForm] = useState({ appName: 'QuantHire Platform', supportEmail: 'support@quanthire.com', language: 'en' });
  const [securityForm, setSecurityForm] = useState({ sessionTimeout: '60', mfaEnabled: false });
  const [notifications, setNotifications] = useState([
    { label: 'New tenant registration', desc: 'Notify when a new organization signs up', enabled: true },
    { label: 'User account changes', desc: 'Notify on role changes and account updates', enabled: true },
    { label: 'System alerts', desc: 'Critical platform alerts and warnings', enabled: false },
    { label: 'Weekly report', desc: 'Weekly summary of platform activity', enabled: true },
  ]);
  const [apiForm, setApiForm] = useState({ webhookUrl: 'https://api.quanthire.com/webhooks' });

  const simulateSave = (section: string) => {
    setSaving(section);
    setTimeout(() => {
      setSaving(null);
      toast.success(`${section} settings saved`);
    }, 800);
  };

  const handleRegenerateKey = () => {
    toast.success('API key regenerated successfully');
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Page header */}
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage platform-wide configuration</p>
      </div>

      {/* Tabs */}
      <div className="overflow-x-auto rounded-xl border border-neutral-200 bg-neutral-50 p-1 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="flex gap-1 min-w-max">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-medium transition-all ${
                activeTab === tab.key
                  ? 'bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-white'
                  : 'text-neutral-500 hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="rounded-xl border border-neutral-200 bg-white shadow-card dark:border-neutral-800 dark:bg-neutral-900">
        {/* General */}
        {activeTab === 'general' && (
          <div>
            <div className="border-b border-neutral-200 px-6 py-5 dark:border-neutral-800">
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">General</h2>
              <p className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400">Basic platform information and branding</p>
            </div>
            <div className="space-y-5 px-6 py-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Application Name</label>
                <input
                  type="text"
                  value={generalForm.appName}
                  onChange={(e) => setGeneralForm({ ...generalForm, appName: e.target.value })}
                  className="block w-full max-w-md rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Support Email</label>
                <input
                  type="email"
                  value={generalForm.supportEmail}
                  onChange={(e) => setGeneralForm({ ...generalForm, supportEmail: e.target.value })}
                  className="block w-full max-w-md rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Default Language</label>
                <select
                  value={generalForm.language}
                  onChange={(e) => setGeneralForm({ ...generalForm, language: e.target.value })}
                  className="block w-full max-w-md rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="fr">French</option>
                  <option value="de">German</option>
                </select>
              </div>
            </div>
            <div className="flex items-center justify-end border-t border-neutral-200 bg-neutral-50 px-6 py-4 dark:border-neutral-800 dark:bg-neutral-900">
              <button
                onClick={() => simulateSave('General')}
                disabled={saving === 'General'}
                className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
              >
                {saving === 'General' && (
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                )}
                {saving === 'General' ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </div>
        )}

        {/* Security */}
        {activeTab === 'security' && (
          <div>
            <div className="border-b border-neutral-200 px-6 py-5 dark:border-neutral-800">
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">Security</h2>
              <p className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400">Session and authentication settings</p>
            </div>
            <div className="space-y-5 px-6 py-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Session Timeout</label>
                <select
                  value={securityForm.sessionTimeout}
                  onChange={(e) => setSecurityForm({ ...securityForm, sessionTimeout: e.target.value })}
                  className="block w-full max-w-md rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                >
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="120">2 hours</option>
                  <option value="480">8 hours</option>
                </select>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
                <div>
                  <p className="text-sm font-medium text-neutral-900 dark:text-white">Multi-Factor Authentication</p>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">Require MFA for all admin users</p>
                </div>
                <Toggle
                  enabled={securityForm.mfaEnabled}
                  onChange={(v) => setSecurityForm({ ...securityForm, mfaEnabled: v })}
                />
              </div>
              <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900">
                <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Password Policy</p>
                <ul className="mt-2 space-y-1 text-xs text-neutral-500 dark:text-neutral-400">
                  <li className="flex items-center gap-2">
                    <svg className="h-3.5 w-3.5 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Minimum 8 characters
                  </li>
                  <li className="flex items-center gap-2">
                    <svg className="h-3.5 w-3.5 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    At least one uppercase letter
                  </li>
                  <li className="flex items-center gap-2">
                    <svg className="h-3.5 w-3.5 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    At least one number and special character
                  </li>
                  <li className="flex items-center gap-2">
                    <svg className="h-3.5 w-3.5 text-emerald-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Expires every 90 days
                  </li>
                </ul>
              </div>
            </div>
            <div className="flex items-center justify-end border-t border-neutral-200 bg-neutral-50 px-6 py-4 dark:border-neutral-800 dark:bg-neutral-900">
              <button
                onClick={() => simulateSave('Security')}
                disabled={saving === 'Security'}
                className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
              >
                {saving === 'Security' && (
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                )}
                {saving === 'Security' ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </div>
        )}

        {/* Notifications */}
        {activeTab === 'notifications' && (
          <div>
            <div className="border-b border-neutral-200 px-6 py-5 dark:border-neutral-800">
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">Notifications</h2>
              <p className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400">Configure email notification preferences</p>
            </div>
            <div className="space-y-1 px-6 py-5">
              {notifications.map((n, i) => (
                <div
                  key={n.label}
                  className="flex items-center justify-between rounded-lg border border-neutral-100 p-4 transition-colors hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-800/50"
                >
                  <div>
                    <p className="text-sm font-medium text-neutral-900 dark:text-white">{n.label}</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">{n.desc}</p>
                  </div>
                  <Toggle
                    enabled={n.enabled}
                    onChange={(v) => {
                      const updated = [...notifications];
                      updated[i] = { label: n.label, desc: n.desc, enabled: v };
                      setNotifications(updated);
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="flex items-center justify-end border-t border-neutral-200 bg-neutral-50 px-6 py-4 dark:border-neutral-800 dark:bg-neutral-900">
              <button
                onClick={() => simulateSave('Notifications')}
                disabled={saving === 'Notifications'}
                className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
              >
                {saving === 'Notifications' && (
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                )}
                {saving === 'Notifications' ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </div>
        )}

        {/* API */}
        {activeTab === 'api' && (
          <div>
            <div className="border-b border-neutral-200 px-6 py-5 dark:border-neutral-800">
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-white">API</h2>
              <p className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400">Manage API keys and webhook configuration</p>
            </div>
            <div className="space-y-5 px-6 py-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">API Key</label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1 min-w-0 rounded-lg border border-neutral-300 bg-neutral-50 px-3.5 py-2.5 font-mono text-sm text-neutral-500 truncate dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-400">
                    qh_sk_••••••••••••••••a1b2
                  </div>
                  <button
                    onClick={handleRegenerateKey}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800 transition-colors"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="23 4 23 10 17 10" />
                      <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
                    </svg>
                    Regenerate
                  </button>
                </div>
                <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400">Keep this key secret. It provides full access to your account.</p>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-700 dark:text-neutral-300">Webhook URL</label>
                <input
                  type="url"
                  value={apiForm.webhookUrl}
                  onChange={(e) => setApiForm({ ...apiForm, webhookUrl: e.target.value })}
                  placeholder="https://..."
                  className="block w-full max-w-lg rounded-lg border border-neutral-300 px-3.5 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white"
                />
                <p className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400">Receive real-time events via POST requests to this URL.</p>
              </div>
            </div>
            <div className="flex items-center justify-end border-t border-neutral-200 bg-neutral-50 px-6 py-4 dark:border-neutral-800 dark:bg-neutral-900">
              <button
                onClick={() => simulateSave('API')}
                disabled={saving === 'API'}
                className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors"
              >
                {saving === 'API' && (
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                )}
                {saving === 'API' ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
