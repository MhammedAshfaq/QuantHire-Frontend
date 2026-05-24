'use client';

import React, { useState } from 'react';
import toast from 'react-hot-toast';

type Tab = 'company' | 'branding' | 'interview' | 'notifications';

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  {
    key: 'company',
    label: 'Company Profile',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
      </svg>
    ),
  },
  {
    key: 'branding',
    label: 'Branding',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42" />
      </svg>
    ),
  },
  {
    key: 'interview',
    label: 'Interview Settings',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
      </svg>
    ),
  },
  {
    key: 'notifications',
    label: 'Notifications',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
      </svg>
    ),
  },
];

interface CompanyProfile {
  name: string;
  industry: string;
  size: string;
  website: string;
}

interface BrandingState {
  primaryColor: string;
  logo: string;
}

interface InterviewSettings {
  defaultDuration: number;
  scoreThreshold: number;
  autoSchedule: boolean;
  reminderEmail: boolean;
}

interface NotificationsState {
  newCandidate: boolean;
  interviewCompleted: boolean;
  scoreReady: boolean;
  weeklyReport: boolean;
}

function Toggle({ enabled, onChange, label, description }: { enabled: boolean; onChange: (v: boolean) => void; label: string; description: string }) {
  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="text-sm font-medium text-neutral-900 dark:text-white">{label}</p>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={() => onChange(!enabled)}
        className={[
          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500/20',
          enabled ? 'bg-blue-600' : 'bg-neutral-200 dark:bg-neutral-700',
        ].join(' ')}
      >
        <span
          className={[
            'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200',
            enabled ? 'translate-x-5' : 'translate-x-0',
          ].join(' ')}
        />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('company');

  const [company, setCompany] = useState<CompanyProfile>({
    name: 'Acme Corp',
    industry: 'Technology',
    size: '50-200',
    website: 'https://acmecorp.com',
  });

  const [branding, setBranding] = useState<BrandingState>({
    primaryColor: '#2563eb',
    logo: '',
  });

  const [interviewSettings, setInterviewSettings] = useState<InterviewSettings>({
    defaultDuration: 60,
    scoreThreshold: 70,
    autoSchedule: true,
    reminderEmail: true,
  });

  const [notifications, setNotifications] = useState<NotificationsState>({
    newCandidate: true,
    interviewCompleted: true,
    scoreReady: false,
    weeklyReport: true,
  });

  const handleSaveCompany = () => toast.success('Company profile saved successfully.');
  const handleSaveBranding = () => toast.success('Branding settings saved successfully.');
  const handleSaveInterview = () => toast.success('Interview settings saved successfully.');
  const handleSaveNotifications = () => toast.success('Notification preferences saved successfully.');

  const formFieldClass = 'w-full rounded-xl border border-neutral-200 bg-white px-4 py-2.5 text-sm text-neutral-900 shadow-sm transition-all focus:border-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:focus:border-blue-500';
  const labelClass = 'block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5';
  const sectionCardClass = 'rounded-xl border border-neutral-200 bg-white p-6 shadow-sm dark:border-neutral-800 dark:bg-neutral-900';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">Settings</h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">Manage your workspace configuration</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="lg:w-56 shrink-0">
          <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={[
                  'flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all whitespace-nowrap',
                  activeTab === tab.key
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400'
                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-200',
                ].join(' ')}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex-1 min-w-0 space-y-6">
          {activeTab === 'company' && (
            <div className={sectionCardClass}>
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-white mb-1">Company Profile</h2>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6">Update your company information</p>
              <div className="space-y-4">
                <div>
                  <label className={labelClass} htmlFor="company-name">Company Name</label>
                  <input
                    id="company-name"
                    type="text"
                    value={company.name}
                    onChange={(e) => setCompany({ ...company, name: e.target.value })}
                    className={formFieldClass}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="company-industry">Industry</label>
                  <select
                    id="company-industry"
                    value={company.industry}
                    onChange={(e) => setCompany({ ...company, industry: e.target.value })}
                    className={formFieldClass}
                  >
                    <option>Technology</option>
                    <option>Healthcare</option>
                    <option>Finance</option>
                    <option>Education</option>
                    <option>Manufacturing</option>
                    <option>Retail</option>
                    <option>Media</option>
                    <option>Consulting</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass} htmlFor="company-size">Company Size</label>
                  <select
                    id="company-size"
                    value={company.size}
                    onChange={(e) => setCompany({ ...company, size: e.target.value })}
                    className={formFieldClass}
                  >
                    <option>1-10</option>
                    <option>10-50</option>
                    <option>50-200</option>
                    <option>200-1000</option>
                    <option>1000+</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass} htmlFor="company-website">Website URL</label>
                  <input
                    id="company-website"
                    type="url"
                    value={company.website}
                    onChange={(e) => setCompany({ ...company, website: e.target.value })}
                    className={formFieldClass}
                    placeholder="https://example.com"
                  />
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleSaveCompany}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-blue-600 hover:to-blue-700 hover:shadow-md"
                  >
                    Save Profile
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'branding' && (
            <div className={sectionCardClass}>
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-white mb-1">Branding</h2>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6">Customize your tenant appearance</p>
              <div className="space-y-6">
                <div>
                  <label className={labelClass} htmlFor="branding-color">Primary Color</label>
                  <div className="flex items-center gap-3">
                    <input
                      id="branding-color"
                      type="color"
                      value={branding.primaryColor}
                      onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                      className="h-10 w-16 cursor-pointer rounded-lg border border-neutral-300 bg-white p-0.5 dark:border-neutral-700 dark:bg-neutral-800"
                    />
                    <span className="text-sm font-mono text-neutral-500 dark:text-neutral-400">{branding.primaryColor}</span>
                  </div>
                </div>
                <div>
                  <label className={labelClass} htmlFor="branding-logo">Logo URL</label>
                  <input
                    id="branding-logo"
                    type="url"
                    value={branding.logo}
                    onChange={(e) => setBranding({ ...branding, logo: e.target.value })}
                    className={formFieldClass}
                    placeholder="https://example.com/logo.png"
                  />
                </div>
                <div>
                  <p className={labelClass}>Preview</p>
                  <div className="overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-700">
                    <div className="px-5 py-3.5" style={{ backgroundColor: branding.primaryColor }}>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-white">QuantHire</span>
                        <span className="rounded-md bg-white/20 px-2 py-0.5 text-xs text-white">Preview</span>
                      </div>
                    </div>
                    <div className="space-y-4 p-5 bg-white dark:bg-neutral-800">
                      <button
                        type="button"
                        className="rounded-lg px-4 py-2 text-sm font-medium text-white shadow-sm"
                        style={{ backgroundColor: branding.primaryColor }}
                      >
                        Primary Button
                      </button>
                      <div>
                        <span
                          className="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium"
                          style={{
                            backgroundColor: `${branding.primaryColor}20`,
                            color: branding.primaryColor,
                          }}
                        >
                          Badge Preview
                        </span>
                      </div>
                      <div className="h-2 rounded-full" style={{ backgroundColor: `${branding.primaryColor}20` }}>
                        <div
                          className="h-full w-3/5 rounded-full transition-all"
                          style={{ backgroundColor: branding.primaryColor }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleSaveBranding}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-blue-600 hover:to-blue-700 hover:shadow-md"
                  >
                    Save Branding
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'interview' && (
            <div className={sectionCardClass}>
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-white mb-1">Interview Settings</h2>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6">Configure default interview behavior</p>
              <div className="space-y-4">
                <div>
                  <label className={labelClass} htmlFor="interview-duration">Default Duration (minutes)</label>
                  <input
                    id="interview-duration"
                    type="number"
                    min={15}
                    max={180}
                    value={interviewSettings.defaultDuration}
                    onChange={(e) => setInterviewSettings({ ...interviewSettings, defaultDuration: parseInt(e.target.value, 10) || 60 })}
                    className={formFieldClass}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="interview-threshold">Score Threshold (%)</label>
                  <input
                    id="interview-threshold"
                    type="number"
                    min={0}
                    max={100}
                    value={interviewSettings.scoreThreshold}
                    onChange={(e) => setInterviewSettings({ ...interviewSettings, scoreThreshold: parseInt(e.target.value, 10) || 70 })}
                    className={formFieldClass}
                  />
                </div>
                <Toggle
                  enabled={interviewSettings.autoSchedule}
                  onChange={(v) => setInterviewSettings({ ...interviewSettings, autoSchedule: v })}
                  label="Auto Schedule"
                  description="Automatically schedule interviews when candidates apply"
                />
                <Toggle
                  enabled={interviewSettings.reminderEmail}
                  onChange={(v) => setInterviewSettings({ ...interviewSettings, reminderEmail: v })}
                  label="Reminder Email"
                  description="Send reminder emails to candidates before interviews"
                />
                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={handleSaveInterview}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-blue-600 hover:to-blue-700 hover:shadow-md"
                  >
                    Save Settings
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className={sectionCardClass}>
              <h2 className="text-lg font-semibold text-neutral-900 dark:text-white mb-1">Notifications</h2>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6">Choose what notifications to receive</p>
              <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
                <Toggle
                  enabled={notifications.newCandidate}
                  onChange={(v) => setNotifications({ ...notifications, newCandidate: v })}
                  label="New Candidate Application"
                  description="Get notified when a new candidate applies for a position"
                />
                <Toggle
                  enabled={notifications.interviewCompleted}
                  onChange={(v) => setNotifications({ ...notifications, interviewCompleted: v })}
                  label="Interview Completed"
                  description="Receive a notification when an interview is marked as completed"
                />
                <Toggle
                  enabled={notifications.scoreReady}
                  onChange={(v) => setNotifications({ ...notifications, scoreReady: v })}
                  label="Score Ready"
                  description="Get notified when AI scoring is complete for an interview"
                />
                <Toggle
                  enabled={notifications.weeklyReport}
                  onChange={(v) => setNotifications({ ...notifications, weeklyReport: v })}
                  label="Weekly Report"
                  description="Receive a weekly summary of recruitment activity"
                />
              </div>
              <div className="flex justify-end pt-6">
                <button
                  type="button"
                  onClick={handleSaveNotifications}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:from-blue-600 hover:to-blue-700 hover:shadow-md"
                >
                  Save Preferences
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
