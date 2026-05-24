'use client';

import React, { useState } from 'react';

type Step = 'setup' | 'questions' | 'results';

interface Question {
  id: string;
  text: string;
  category: string;
  answer: string;
  score?: number;
}

const CATEGORIES = ['Technical', 'Behavioral', 'Problem Solving', 'Communication'];

const QUESTION_BANK: Question[] = [
  { id: 'q1', text: 'Explain the difference between REST and GraphQL APIs.', category: 'Technical', answer: '' },
  { id: 'q2', text: 'Describe a time you resolved a conflict in your team.', category: 'Behavioral', answer: '' },
  { id: 'q3', text: 'How would you design a URL shortening service like bit.ly?', category: 'Problem Solving', answer: '' },
  { id: 'q4', text: 'Walk me through how you would debug a production outage.', category: 'Technical', answer: '' },
  { id: 'q5', text: 'Tell me about a project you led from start to finish.', category: 'Behavioral', answer: '' },
  { id: 'q6', text: 'How do you approach communicating technical decisions to non-technical stakeholders?', category: 'Communication', answer: '' },
];

const SAMPLE_ANSWERS: Record<string, string> = {
  q1: 'REST uses fixed endpoints with HTTP methods, while GraphQL uses a single endpoint with queries. GraphQL lets clients request exactly the data they need, reducing over-fetching. REST relies on server-defined responses and uses caching more naturally through HTTP semantics. GraphQL provides strong typing via schemas and is ideal for complex data requirements.',
  q2: 'In my previous role, two team members disagreed on the architecture approach for a microservice migration. I facilitated a meeting where each person presented their case with pros/cons. We documented both approaches, tested a small prototype of each, and made a data-driven decision. This turned the conflict into collaboration and the team became stronger.',
  q3: 'I would design it with: (1) A hash function (e.g., Base62 encoding of a DB auto-increment ID) to generate short codes, (2) A key-value store mapping short codes to original URLs, (3) Redirect logic with 301/302 status codes, (4) Analytics tracking for click rates. For scale, I would use distributed databases and caching layers like Redis.',
  q4: 'First, I check recent deployments and monitoring dashboards. I look at error rates, latency, and traffic patterns. I reproduce the issue in a staging environment if possible. I check logs, trace requests through the system, and use metrics to isolate the component. Once identified, I either rollback the change or apply a hotfix following the runbook.',
  q5: 'I led the migration of our monolithic app to microservices over 6 months. I started by defining bounded contexts with the team, set up CI/CD pipelines, and established monitoring. We migrated one service at a time with feature flags for safety. The project reduced deployment time by 80% and improved team velocity significantly.',
  q6: 'I avoid jargon and focus on business impact. I use analogies and visual aids like diagrams or charts. I explain the "what" and "why" before the "how". I ask questions to check understanding and adjust my explanation. I document decisions with context for future reference and share updates proactively.',
};

const SCORE_TEMPLATES = [
  { label: 'Technical Accuracy', weight: 0.35, getScore: (text: string) => text.length > 100 ? 85 + Math.floor(Math.random() * 16) : 60 + Math.floor(Math.random() * 25) },
  { label: 'Clarity & Structure', weight: 0.25, getScore: () => 75 + Math.floor(Math.random() * 21) },
  { label: 'Relevance', weight: 0.25, getScore: (text: string) => text.length > 80 ? 80 + Math.floor(Math.random() * 16) : 55 + Math.floor(Math.random() * 25) },
  { label: 'Depth of Knowledge', weight: 0.15, getScore: (text: string) => text.length > 120 ? 82 + Math.floor(Math.random() * 18) : 60 + Math.floor(Math.random() * 25) },
];

export default function InterviewTestPage() {
  const [step, setStep] = useState<Step>('setup');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [candidateName, setCandidateName] = useState('');
  const [position, setPosition] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(['Technical']);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [simulating, setSimulating] = useState(false);
  const [scores, setScores] = useState<{ label: string; score: number }[]>([]);
  const [overallScore, setOverallScore] = useState(0);
  const [feedback, setFeedback] = useState('');

  const startInterview = () => {
    const filtered = QUESTION_BANK.filter((q) => selectedCategories.includes(q.category));
    const picked = filtered.length >= 3 ? filtered.slice(0, 4) : QUESTION_BANK.slice(0, 4);
    const seeded = picked.map((q) => ({ ...q, answer: SAMPLE_ANSWERS[q.id] || '' }));
    setQuestions(seeded);
    setCurrentQIndex(0);
    setStep('questions');
  };

  const simulateAnswering = () => {
    setSimulating(true);
    let idx = 0;
    const interval = setInterval(() => {
      if (idx < questions.length) {
        setCurrentQIndex(idx);
        idx++;
      } else {
        clearInterval(interval);
        setSimulating(false);
        generateResults();
      }
    }, 1200);
  };

  const generateResults = () => {
    const computed = SCORE_TEMPLATES.map((t) => ({
      label: t.label,
      score: Math.min(100, Math.max(40, t.getScore(questions.map(q => q.answer).join(' ')))),
    }));
    const total = computed.reduce((sum, s) => sum + s.score * (SCORE_TEMPLATES.find(t => t.label === s.label)?.weight ?? 0), 0);
    setScores(computed);
    setOverallScore(Math.round(total));
    const fbs = [
      'Strong candidate with excellent technical foundation. Recommended for next round.',
      'Good communication skills and solid problem-solving approach. Shows promise.',
      'Demonstrates deep knowledge in core areas. Could benefit from more system design practice.',
      'Well-structured responses with clear reasoning. Ready for senior-level discussions.',
    ];
    setFeedback(fbs[Math.floor(Math.random() * fbs.length)]!);
    setStep('results');
  };

  const reset = () => {
    setStep('setup');
    setQuestions([]);
    setScores([]);
    setOverallScore(0);
    setFeedback('');
    setCurrentQIndex(0);
    setSimulating(false);
  };

  return (
    <div className="animate-fade-in space-y-6">
      <div className="page-header">
        <h1 className="page-title">Interview Test Drive</h1>
        <p className="page-subtitle">Simulate the interview process to verify the flow works correctly.</p>
      </div>

      {step === 'setup' && (
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-card dark:border-neutral-800 dark:bg-neutral-900">
            <h2 className="mb-5 text-lg font-semibold text-neutral-900 dark:text-white">Configure Test Interview</h2>
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">Candidate Name</label>
                <input
                  type="text"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  placeholder="e.g. Jane Smith"
                  className="mt-1.5 block w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">Position</label>
                <input
                  type="text"
                  value={position}
                  onChange={(e) => setPosition(e.target.value)}
                  placeholder="e.g. Senior Frontend Engineer"
                  className="mt-1.5 block w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-800 dark:text-white dark:placeholder:text-neutral-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300">Question Categories</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategories((prev) => prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat])}
                      className={`inline-flex rounded-full px-3.5 py-1.5 text-sm font-medium transition-all ${
                        selectedCategories.includes(cat)
                          ? 'bg-brand-600 text-white shadow-sm'
                          : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-700'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <button
                onClick={startInterview}
                disabled={!candidateName.trim() || !position.trim() || selectedCategories.length === 0}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-brand-600 to-brand-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-brand-500 hover:to-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/50 disabled:cursor-not-allowed disabled:opacity-50 transition-all"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
                Start Test Interview
              </button>
            </div>
          </div>
        </div>
      )}

      {step === 'questions' && (
        <div className="mx-auto max-w-3xl space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-neutral-500 dark:text-neutral-400">
                Simulating interview for
              </span>
              <span className="rounded-md bg-brand-50 px-2 py-1 text-sm font-medium text-brand-700 dark:bg-brand-950/50 dark:text-brand-300">
                {candidateName}
              </span>
              <span className="text-sm text-neutral-400">·</span>
              <span className="text-sm text-neutral-500 dark:text-neutral-400">{position}</span>
            </div>
            {!simulating && (
              <button
                onClick={simulateAnswering}
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="5 3 19 12 5 21 5 3" />
                </svg>
                Run Simulation
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {questions.map((_, idx) => (
              <div
                key={idx}
                className={`h-2 flex-1 rounded-full transition-all ${
                  idx < currentQIndex
                    ? 'bg-emerald-500'
                    : idx === currentQIndex
                    ? 'bg-brand-500'
                    : 'bg-neutral-200 dark:bg-neutral-700'
                }`}
              />
            ))}
          </div>

          {questions.map((q, idx) => (
            <div
              key={q.id}
              className={`rounded-xl border p-6 shadow-sm transition-all ${
                idx === currentQIndex
                  ? 'border-brand-300 bg-white shadow-glow dark:border-brand-700 dark:bg-neutral-800'
                  : idx < currentQIndex
                  ? 'border-neutral-200 bg-white opacity-60 dark:border-neutral-700 dark:bg-neutral-900'
                  : 'hidden'
              }`}
            >
              <div className="mb-1 flex items-center gap-2">
                <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600 dark:bg-neutral-700 dark:text-neutral-300">
                  {q.category}
                </span>
                <span className="text-xs text-neutral-400">Question {idx + 1} of {questions.length}</span>
              </div>
              <p className="mt-2 text-base font-medium text-neutral-900 dark:text-white">{q.text}</p>
              <div className="mt-4 rounded-lg bg-neutral-50 p-4 dark:bg-neutral-800/50">
                <div className="flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400">
                  <svg className="h-4 w-4 text-brand-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                  </svg>
                  <span className="font-medium text-brand-600 dark:text-brand-400">AI Response</span>
                  {idx < currentQIndex && (
                    <span className="ml-auto rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">Completed</span>
                  )}
                  {idx === currentQIndex && simulating && (
                    <span className="ml-auto flex items-center gap-1.5 text-xs text-brand-600 dark:text-brand-400">
                      <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-brand-500" />
                      Analyzing...
                    </span>
                  )}
                </div>
                {idx < currentQIndex || (idx === currentQIndex && !simulating) ? (
                  <p className="mt-2 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{q.answer}</p>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}

      {step === 'results' && (
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-card dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex flex-col items-center text-center sm:flex-row sm:text-left sm:justify-between">
              <div>
                <h2 className="text-xl font-bold text-neutral-900 dark:text-white">Interview Complete</h2>
                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                  {candidateName} · {position}
                </p>
              </div>
              <div className="mt-4 sm:mt-0 flex items-center gap-3">
                <div className={`flex h-16 w-16 items-center justify-center rounded-full text-lg font-bold ${
                  overallScore >= 80 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400' :
                  overallScore >= 60 ? 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-400' :
                  'bg-red-100 text-red-700 dark:bg-red-950/50 dark:text-red-400'
                }`}>
                  {overallScore}
                </div>
                <div className="text-left">
                  <p className="text-xs text-neutral-400">Overall Score</p>
                  <p className="text-2xl font-bold text-neutral-900 dark:text-white">{overallScore}%</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {scores.map((s) => (
              <div key={s.label} className="rounded-xl border border-neutral-200 bg-white p-5 shadow-card dark:border-neutral-800 dark:bg-neutral-900">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">{s.label}</span>
                  <span className={`text-sm font-bold ${
                    s.score >= 80 ? 'text-emerald-600 dark:text-emerald-400' :
                    s.score >= 60 ? 'text-amber-600 dark:text-amber-400' :
                    'text-red-600 dark:text-red-400'
                  }`}>{s.score}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      s.score >= 80 ? 'bg-emerald-500' :
                      s.score >= 60 ? 'bg-amber-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${s.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white p-6 shadow-card dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/50 dark:text-brand-400">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">AI Feedback</h3>
                <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{feedback}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-white shadow-card dark:border-neutral-800 dark:bg-neutral-900">
            <div className="border-b border-neutral-200 px-6 py-4 dark:border-neutral-800">
              <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">Question Breakdown</h3>
            </div>
            <div className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {questions.map((q, idx) => (
                <div key={q.id} className="px-6 py-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400">{q.category}</span>
                        <span className="text-xs text-neutral-400">Q{idx + 1}</span>
                      </div>
                      <p className="mt-1 text-sm font-medium text-neutral-900 dark:text-white">{q.text}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-center gap-3">
            <button
              onClick={reset}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="1 4 1 10 7 10" />
                <path d="M3.51 15a9 9 0 102.13-9.36L1 10" />
              </svg>
              Run Another Test
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
