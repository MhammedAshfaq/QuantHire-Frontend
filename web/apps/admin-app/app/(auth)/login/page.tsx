'use client';

import React, { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/features/auth/auth.store';

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const isLoading = useAuthStore((s) => s.isLoading);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const validate = (): boolean => {
    const next: typeof errors = {};
    if (!email.trim()) next.email = 'Email is required';
    if (!password) next.password = 'Password is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      await login(email, password);
      toast.success('Welcome back!');
      router.push('/dashboard');
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Invalid email or password';
      toast.error(message);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      <Image
        src="/admin-login.png"
        alt=""
        fill
        className="object-cover"
        priority
      />

      <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a1a]/95 via-[#0f0f2e]/85 to-[#1a0533]/90" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-600/15 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-blue-600/15 via-transparent to-transparent" />

      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      <div className="absolute -top-48 -left-48 h-96 w-96 animate-float rounded-full bg-purple-600/20 blur-3xl" />
      <div
        className="absolute -bottom-48 -right-48 h-[30rem] w-[30rem] animate-float rounded-full bg-blue-600/15 blur-3xl"
        style={{ animationDelay: '2s' }}
      />
      <div
        className="absolute top-1/3 right-1/4 h-16 w-16 animate-orbit rounded-full border border-purple-500/20"
        style={{ animationDelay: '1s' }}
      >
        <div className="m-auto mt-1 h-2 w-2 rounded-full bg-purple-400/60" />
      </div>
      <div
        className="absolute bottom-1/4 left-1/3 h-12 w-12 animate-orbit rounded-full border border-blue-500/20"
        style={{ animationDelay: '3s' }}
      >
        <div className="m-auto mt-1 h-2 w-2 rounded-full bg-blue-400/60" />
      </div>

      <div className="relative z-10 flex min-h-screen">
        <div className="hidden flex-1 flex-col justify-between p-12 lg:flex">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-white/10 backdrop-blur-md">
              <span className="text-sm font-bold text-white">QH</span>
            </div>
            <span className="text-sm font-medium text-white/70">QuantHire</span>
          </div>

          <div className="max-w-xl">
            <h1 className="text-5xl font-bold leading-tight text-white">
              AI-Powered
              <br />
              <span className="animate-gradient-shift bg-gradient-to-r from-blue-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
                Recruitment Intelligence
              </span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/50">
              Centralized command center for managing your entire recruitment
              ecosystem — tenants, users, and platform-wide operations.
            </p>
            <div className="mt-10 flex items-center gap-6">
              <div className="flex -space-x-2">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="h-9 w-9 rounded-full border-2 border-[#0f0f2e] bg-gradient-to-br from-blue-400 to-purple-500"
                  />
                ))}
              </div>
              <div>
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <svg
                      key={i}
                      className="h-4 w-4 text-yellow-500"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                </div>
                <p className="mt-1 text-xs text-white/40">Trusted by 2,000+ teams</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-1 items-center justify-center px-6">
          <div className="w-full max-w-sm">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-xl p-8 shadow-2xl">
              <div className="mb-8 text-center lg:hidden">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 text-white text-lg font-bold shadow-lg">
                  QH
                </div>
                <h1 className="text-xl font-bold text-white">QuantHire</h1>
                <p className="mt-1 text-sm text-white/50">Admin Panel</p>
              </div>

              <div className="mb-8">
                <div className="hidden items-center gap-3 lg:flex">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 text-white text-xs font-bold">
                    QH
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-white">Welcome back</h2>
                    <p className="text-xs text-white/40">Sign in to your account</p>
                  </div>
                </div>
                <div className="lg:hidden">
                  <h2 className="text-lg font-semibold text-white">Welcome back</h2>
                  <p className="mt-1 text-sm text-white/40">Sign in to your account</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-white/70">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@example.com"
                    className={`mt-1.5 block w-full rounded-lg border bg-white/5 px-3.5 py-2.5 text-sm text-white placeholder:text-white/25 transition-all focus:outline-none focus:ring-2 focus:ring-offset-0 ${
                      errors.email
                        ? 'border-red-400/50 focus:border-red-400 focus:ring-red-500/30'
                        : 'border-white/10 focus:border-blue-400/50 focus:ring-blue-500/30'
                    }`}
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-white/70">
                    Password
                  </label>
                  <div className="relative mt-1.5">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className={`block w-full rounded-lg border bg-white/5 px-3.5 py-2.5 pr-10 text-sm text-white placeholder:text-white/25 transition-all focus:outline-none focus:ring-2 focus:ring-offset-0 ${
                        errors.password
                          ? 'border-red-400/50 focus:border-red-400 focus:ring-red-500/30'
                          : 'border-white/10 focus:border-blue-400/50 focus:ring-blue-500/30'
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                      tabIndex={-1}
                    >
                      {showPassword ? (
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                          <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="mt-1.5 text-xs text-red-400">{errors.password}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-purple-600/20 transition-all hover:from-blue-500 hover:to-purple-500 hover:shadow-purple-500/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:ring-offset-2 focus:ring-offset-[#0f0f2e] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isLoading && (
                    <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  )}
                  {isLoading ? 'Signing in...' : 'Sign in'}
                </button>
              </form>
            </div>

            <p className="mt-6 text-center text-xs text-white/20">
              &copy; {new Date().getFullYear()} QuantHire. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
