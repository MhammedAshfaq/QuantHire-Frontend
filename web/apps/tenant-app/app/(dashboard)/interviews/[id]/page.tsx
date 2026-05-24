"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@coe/ui/Card";
import { Button } from "@coe/ui/Button";
import { InterviewStatusBadge } from "@/features/interview/components/InterviewStatusBadge";
import type { Interview, InterviewQuestion } from "@/features/interview/interview.types";

const SAMPLE_INTERVIEW: Interview = {
  id: "int_002",
  candidateId: "cand_002",
  candidateName: "Jane Smith",
  position: "Backend Engineer",
  scheduledAt: "2026-05-21T14:00:00Z",
  status: "completed",
  score: 87,
  questions: [
    {
      id: "q1",
      text: "Design a REST API for a task management system. Consider endpoints, authentication, and error handling.",
      type: "technical",
      score: 90,
      answer:
        "Jane proposed a well-structured API with proper resource naming, JWT authentication, comprehensive error responses, and rate limiting.",
    },
    {
      id: "q2",
      text: "Describe a situation where you had to handle a conflict within your development team.",
      type: "behavioral",
      score: 84,
      answer:
        "Jane shared an example of mediating a disagreement about tech stack choice, facilitating a structured discussion that led to consensus.",
    },
    {
      id: "q3",
      text: "How would you optimize a slow-performing database query in production?",
      type: "situational",
      score: undefined,
      answer: undefined,
    },
  ],
  feedback: {
    overallScore: 87,
    strengths: ["Strong API design skills", "Excellent communication", "Good problem-solving approach"],
    weaknesses: ["Could improve on database optimization", "Needs more experience with distributed systems"],
    notes: "Jane is a strong candidate with solid backend fundamentals. Would benefit from mentoring on advanced database topics.",
    recommendation: "hire",
  },
};

export default function InterviewDetailPage() {
  const router = useRouter();
  const interview = SAMPLE_INTERVIEW;

  const questionTypeBadge = (type: InterviewQuestion["type"]) => {
    const config: Record<InterviewQuestion["type"], { label: string; className: string }> = {
      technical: { label: "Technical", className: "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400" },
      behavioral: { label: "Behavioral", className: "bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-400" },
      situational: { label: "Situational", className: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400" },
    };
    const c = config[type];
    return (
      <span className={["inline-flex rounded-full px-2 py-0.5 text-xs font-medium", c.className].join(" ")}>
        {c.label}
      </span>
    );
  };

  return (
    <div className="page-container max-w-4xl">
      {/* Back button */}
      <button
        type="button"
        onClick={() => router.back()}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-neutral-700 transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
        Back
      </button>

      {/* Interview Header */}
      <Card padding="md" className="mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-neutral-900 dark:text-white">
              Interview: {interview.candidateName}
            </h1>
            <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">{interview.position}</p>
          </div>
          <div className="flex items-center gap-3">
            <InterviewStatusBadge status={interview.status} />
            {interview.score != null && (
              <span className="text-lg font-bold text-green-600">{interview.score}%</span>
            )}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-sm text-neutral-500 dark:text-neutral-400">
          <span>
            Scheduled: {new Date(interview.scheduledAt).toLocaleDateString('en-US', {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </span>
          <span>Candidate ID: {interview.candidateId}</span>
        </div>
      </Card>

      {/* Questions */}
      <Card title="Questions" padding="md" className="mb-6">
        <div className="space-y-4">
          {interview.questions.map((question, index) => (
            <div
              key={question.id}
              className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-700 dark:bg-neutral-800/50"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-xs font-semibold text-neutral-600 dark:bg-neutral-700 dark:text-neutral-300">
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    {questionTypeBadge(question.type)}
                    {question.score != null && (
                      <span className="text-sm font-semibold text-neutral-700">
                        Score: {question.score}/100
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-neutral-700">{question.text}</p>
                  {question.answer && (
                    <div className="mt-3 rounded-lg bg-neutral-50 p-3 dark:bg-neutral-800">
                      <p className="text-xs font-medium text-neutral-500 mb-1">
                        Candidate Answer:
                      </p>
                      <p className="text-sm text-neutral-700">{question.answer}</p>
                    </div>
                  )}
                  {!question.score && interview.status === "in_progress" && (
                    <div className="mt-3">
                      <Button variant="outline" size="sm">
                        Add Score
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Feedback (if completed) */}
      {interview.feedback && (
        <Card title="Interview Feedback" padding="md" className="mb-6">
          <div className="space-y-5">
            <div>
              <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Overall Score</p>
              <p className="mt-1 text-3xl font-bold text-neutral-900 dark:text-white">
                {interview.feedback.overallScore}%
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-green-700 dark:text-green-400 mb-2">Strengths</p>
                <ul className="space-y-1">
                  {interview.feedback.strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-neutral-600 dark:text-neutral-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-green-400" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-sm font-medium text-amber-700 dark:text-amber-400 mb-2">Areas for Improvement</p>
                <ul className="space-y-1">
                  {interview.feedback.weaknesses.map((w, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-neutral-600 dark:text-neutral-300">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-1">Notes</p>
              <p className="text-sm text-neutral-600 bg-neutral-50 rounded-lg p-3 dark:bg-neutral-800 dark:text-neutral-300">
                {interview.feedback.notes}
              </p>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-neutral-100">
              <span className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Recommendation:</span>
              <span
                className={[
                  "inline-flex rounded-full px-3 py-1 text-sm font-semibold",
                  interview.feedback.recommendation === "hire"
                    ? "bg-green-100 text-green-800 dark:bg-green-500/10 dark:text-green-400"
                    : interview.feedback.recommendation === "reconsider"
                      ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-500/10 dark:text-yellow-400"
                      : "bg-red-100 text-red-800 dark:bg-red-500/10 dark:text-red-400",
                ].join(" ")}
              >
                {interview.feedback.recommendation.charAt(0).toUpperCase() +
                  interview.feedback.recommendation.slice(1)}
              </span>
            </div>
          </div>
        </Card>
      )}

      {/* Status Management */}
      <div className="flex flex-wrap items-center gap-3">
        {interview.status === "scheduled" && (
          <>
            <Button>Start Interview</Button>
            <Button variant="outline">Reschedule</Button>
          </>
        )}
        {interview.status === "in_progress" && (
          <Button>Complete Interview</Button>
        )}
        {(interview.status === "scheduled" || interview.status === "in_progress") && (
          <Button variant="danger">Cancel Interview</Button>
        )}
      </div>
    </div>
  );
}