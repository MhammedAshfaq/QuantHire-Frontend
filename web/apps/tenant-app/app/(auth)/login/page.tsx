"use client";

import React from "react";
import Image from "next/image";
import { LoginForm } from "@/features/auth/components/LoginForm";

interface LoginPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  const params = React.use(searchParams);
  const redirectTo =
    typeof params.redirect === "string"
      ? params.redirect
      : "/dashboard";

  return (
    <div className="relative min-h-screen overflow-hidden">
      <Image
        src="/tenant-login.webp"
        alt=""
        fill
        className="object-cover"
        priority
      />

      <div className="absolute inset-0 bg-gradient-to-br from-[#0c1428]/90 via-[#0f1f3a]/85 to-[#0a1628]/90" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-blue-500/10 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-cyan-500/10 via-transparent to-transparent" />

      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
        }}
      />

      <div className="absolute -top-64 -right-64 h-[32rem] w-[32rem] animate-float rounded-full bg-blue-500/10 blur-3xl" />
      <div
        className="absolute -bottom-48 -left-48 h-80 w-80 animate-float rounded-full bg-cyan-500/10 blur-3xl"
        style={{ animationDelay: "2.5s" }}
      />

      <div
        className="absolute top-1/4 left-1/4 h-14 w-14 animate-orbit rounded-full border border-blue-400/20"
        style={{ animationDelay: "0.5s" }}
      >
        <div className="m-auto mt-1 h-2 w-2 rounded-full bg-blue-400/50" />
      </div>
      <div
        className="absolute bottom-1/3 right-1/4 h-10 w-10 animate-orbit rounded-full border border-cyan-400/20"
        style={{ animationDelay: "2s" }}
      >
        <div className="m-auto mt-1 h-1.5 w-1.5 rounded-full bg-cyan-400/50" />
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
              Smarter Hiring,
              <br />
              <span className="animate-gradient-shift bg-gradient-to-r from-blue-300 via-cyan-300 to-teal-300 bg-clip-text text-transparent">
                Better Matches
              </span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-white/50">
              Streamline your recruitment workflow with AI-driven candidate
              matching, automated scheduling, and real-time analytics.
            </p>

            <div className="mt-12 grid grid-cols-2 gap-4">
              {[
                { value: "10x", label: "Faster Screening" },
                { value: "92%", label: "Match Accuracy" },
                { value: "40%", label: "Cost Reduction" },
                { value: "24h", label: "Avg. Time to Hire" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-white/5 bg-white/[0.04] p-4 backdrop-blur-sm"
                >
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="mt-1 text-sm text-white/40">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex w-full items-center justify-center px-6 lg:w-auto lg:flex-1">
          <div className="w-full max-w-sm">
            <div className="rounded-2xl border border-white/10 bg-white/[0.06] backdrop-blur-xl p-8 shadow-2xl">
              <div className="mb-6 text-center lg:hidden">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white text-lg font-bold shadow-lg">
                  QH
                </div>
                <h1 className="text-xl font-bold text-white">QuantHire</h1>
                <p className="mt-1 text-sm text-white/50">Tenant Portal</p>
              </div>

              <div className="mb-6">
                <div className="hidden items-center gap-3 lg:flex">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 text-white text-xs font-bold">
                    QH
                  </div>
                  <div>
                    <h2 className="text-sm font-semibold text-white">Welcome back</h2>
                    <p className="text-xs text-white/40">Sign in to your dashboard</p>
                  </div>
                </div>
                <div className="lg:hidden">
                  <h2 className="text-lg font-semibold text-white">Welcome back</h2>
                  <p className="mt-1 text-sm text-white/40">Sign in to your dashboard</p>
                </div>
              </div>

              <LoginForm redirectTo={redirectTo} />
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
