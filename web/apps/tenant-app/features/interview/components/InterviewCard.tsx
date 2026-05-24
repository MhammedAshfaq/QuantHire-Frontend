"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Card } from "@coe/ui/Card";
import { InterviewStatusBadge } from "./InterviewStatusBadge";
import type { Interview } from "../interview.types";

interface InterviewCardProps {
  interview: Interview;
}

export const InterviewCard: React.FC<InterviewCardProps> = ({ interview }) => {
  const router = useRouter();

  return (
    <Card
      hover
      onClick={() => router.push(`/interviews/${interview.id}`)}
      padding="md"
    >
      <div className="flex items-start justify-between">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-neutral-900 truncate">
            {interview.candidateName}
          </h3>
          <p className="mt-1 text-sm text-neutral-500">{interview.position}</p>
          <p className="mt-2 text-xs text-neutral-400">
            {new Date(interview.scheduledAt).toLocaleDateString('en-US', {
              year: "numeric",
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
        <div className="ml-4 shrink-0">
          <InterviewStatusBadge status={interview.status} />
        </div>
      </div>
      {interview.score != null && (
        <div className="mt-3 flex items-center gap-2">
          <div className="flex-1 h-1.5 bg-neutral-100 rounded-full overflow-hidden">
            <div
              className={[
                "h-full rounded-full transition-all duration-300",
                interview.score >= 80
                  ? "bg-green-500"
                  : interview.score >= 60
                    ? "bg-yellow-500"
                    : "bg-red-500",
              ].join(" ")}
              style={{ width: `${interview.score}%` }}
            />
          </div>
          <span className="text-xs font-medium text-neutral-600">
            {interview.score}%
          </span>
        </div>
      )}
    </Card>
  );
};