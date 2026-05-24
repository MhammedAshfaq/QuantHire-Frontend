"use client";

import React from "react";
import type { InterviewStatus } from "../interview.types";

interface InterviewStatusBadgeProps {
  status: InterviewStatus;
}

const statusConfig: Record<
  InterviewStatus,
  { label: string; bgClass: string; textClass: string; dotClass: string }
> = {
  scheduled: {
    label: "Scheduled",
    bgClass: "bg-yellow-50 dark:bg-yellow-500/10",
    textClass: "text-yellow-800 dark:text-yellow-400",
    dotClass: "bg-yellow-400 dark:bg-yellow-400",
  },
  in_progress: {
    label: "In Progress",
    bgClass: "bg-blue-50 dark:bg-blue-500/10",
    textClass: "text-blue-800 dark:text-blue-400",
    dotClass: "bg-blue-400 dark:bg-blue-400",
  },
  completed: {
    label: "Completed",
    bgClass: "bg-green-50 dark:bg-green-500/10",
    textClass: "text-green-800 dark:text-green-400",
    dotClass: "bg-green-400 dark:bg-green-400",
  },
  cancelled: {
    label: "Cancelled",
    bgClass: "bg-neutral-100 dark:bg-neutral-700",
    textClass: "text-neutral-600 dark:text-neutral-400",
    dotClass: "bg-neutral-400 dark:bg-neutral-400",
  },
};

export const InterviewStatusBadge: React.FC<InterviewStatusBadgeProps> = ({ status }) => {
  const config = statusConfig[status] ?? statusConfig.scheduled;

  return (
    <span
      className={[
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
        config.bgClass,
        config.textClass,
      ].join(" ")}
    >
      <span className={["h-1.5 w-1.5 rounded-full", config.dotClass].join(" ")} aria-hidden="true" />
      {config.label}
    </span>
  );
};