"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Table } from "@coe/ui/Table";
import { Button } from "@coe/ui/Button";
import { Input } from "@coe/ui/Input";
import { Pagination } from "@coe/ui/Pagination";
import { formatDate } from "@coe/utils/format";
import { InterviewStatusBadge } from "@/features/interview/components/InterviewStatusBadge";
import { CreateInterviewModal } from "@/features/interview/components/CreateInterviewModal";
import { useInterviewUIStore } from "@/features/interview/interview.store";
import type { TableColumn } from "@coe/ui/Table";
import type { Interview, InterviewStatus } from "@/features/interview/interview.types";

const ITEMS_PER_PAGE = 5;

const SAMPLE_INTERVIEWS: Interview[] = [
  {
    id: "int_001",
    candidateId: "cand_001",
    candidateName: "John Doe",
    position: "Senior React Developer",
    scheduledAt: "2026-05-22T10:00:00Z",
    status: "scheduled",
    questions: [
      { id: "q1", text: "Explain React hooks", type: "technical" },
      { id: "q2", text: "Describe a challenging project", type: "behavioral" },
    ],
  },
  {
    id: "int_002",
    candidateId: "cand_002",
    candidateName: "Jane Smith",
    position: "Backend Engineer",
    scheduledAt: "2026-05-21T14:00:00Z",
    status: "completed",
    score: 87,
    questions: [
      { id: "q1", text: "Design a REST API", type: "technical", score: 90 },
      { id: "q2", text: "Handle team conflict", type: "situational", score: 84 },
    ],
  },
  {
    id: "int_003",
    candidateId: "cand_003",
    candidateName: "Mike Johnson",
    position: "DevOps Specialist",
    scheduledAt: "2026-05-20T09:00:00Z",
    status: "in_progress",
    questions: [
      { id: "q1", text: "CI/CD pipeline design", type: "technical" },
      { id: "q2", text: "Infrastructure as Code", type: "technical" },
    ],
  },
  {
    id: "int_004",
    candidateId: "cand_004",
    candidateName: "Sarah Williams",
    position: "UX Designer",
    scheduledAt: "2026-05-23T11:00:00Z",
    status: "scheduled",
    questions: [
      { id: "q1", text: "Design thinking process", type: "behavioral" },
      { id: "q2", text: "Portfolio review", type: "technical" },
    ],
  },
  {
    id: "int_005",
    candidateId: "cand_005",
    candidateName: "Alex Brown",
    position: "Product Manager",
    scheduledAt: "2026-05-18T15:00:00Z",
    status: "cancelled",
    questions: [
      { id: "q1", text: "Product strategy", type: "situational" },
    ],
  },
  {
    id: "int_006",
    candidateId: "cand_006",
    candidateName: "Emily Davis",
    position: "Full Stack Developer",
    scheduledAt: "2026-05-19T13:00:00Z",
    status: "completed",
    score: 72,
    questions: [
      { id: "q1", text: "Full-stack architecture", type: "technical", score: 70 },
      { id: "q2", text: "Database design", type: "technical", score: 74 },
    ],
  },
  {
    id: "int_007",
    candidateId: "cand_007",
    candidateName: "Chris Wilson",
    position: "Data Engineer",
    scheduledAt: "2026-05-24T09:00:00Z",
    status: "scheduled",
    questions: [
      { id: "q1", text: "ETL pipeline design", type: "technical" },
    ],
  },
];

const STATUS_TABS: { label: string; value: InterviewStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Scheduled", value: "scheduled" },
  { label: "In Progress", value: "in_progress" },
  { label: "Completed", value: "completed" },
  { label: "Cancelled", value: "cancelled" },
];

export default function InterviewsPage() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const {
    selectedStatus,
    searchQuery,
    isCreateModalOpen,
    setSelectedStatus,
    setSearchQuery,
    toggleCreateModal,
  } = useInterviewUIStore();

  const filteredInterviews = useMemo(() => {
    let result = SAMPLE_INTERVIEWS;

    if (selectedStatus && selectedStatus !== "all") {
      result = result.filter((i) => i.status === selectedStatus);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (i) =>
          i.candidateName.toLowerCase().includes(query) ||
          i.position.toLowerCase().includes(query)
      );
    }

    return result;
  }, [selectedStatus, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredInterviews.length / ITEMS_PER_PAGE));
  const paginatedData = useMemo(() => {
    const start = (page - 1) * ITEMS_PER_PAGE;
    return filteredInterviews.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredInterviews, page]);

  const columns = [
    {
      key: "candidateName",
      header: "Candidate",
      render: (row: Interview) => (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-xs font-medium text-neutral-600">
            {row.candidateName.charAt(0)}
          </div>
          <span className="font-medium text-neutral-900">{row.candidateName}</span>
        </div>
      ),
    },
    {
      key: "position",
      header: "Position",
    },
    {
      key: "scheduledAt",
      header: "Date",
      render: (row: Interview) => formatDate(row.scheduledAt),
    },
    {
      key: "status",
      header: "Status",
      render: (row: Interview) => <InterviewStatusBadge status={row.status} />,
    },
    {
      key: "score",
      header: "Score",
      render: (row: Interview) =>
        row.score != null ? (
          <span
            className={[
              "text-sm font-semibold",
              row.score >= 80
                ? "text-green-600"
                : row.score >= 60
                  ? "text-yellow-600"
                  : "text-red-600",
            ].join(" ")}
          >
            {row.score}%
          </span>
        ) : (
          <span className="text-sm text-neutral-400">-</span>
        ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (row: Interview) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation();
            router.push(`/interviews/${row.id}`);
          }}
        >
          View
        </Button>
      ),
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Interviews</h1>
        <Button onClick={toggleCreateModal}>Schedule Interview</Button>
      </div>

      {/* Filters */}
      <div className="mb-6 space-y-4">
        <div className="flex flex-wrap gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setSelectedStatus(tab.value === "all" ? null : tab.value)}
              className={[
                "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors duration-150",
                (selectedStatus === tab.value || (tab.value === "all" && !selectedStatus))
                  ? "bg-blue-600 text-white dark:bg-blue-500"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-700",
              ].join(" ")}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Input
          placeholder="Search by candidate name or position..."
          value={searchQuery}
          onChange={(e) => { setSearchQuery(e.target.value); setPage(1); }}
          leftIcon={
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          }
        />
      </div>

      {/* Table */}
      <Table
        columns={columns as TableColumn<Interview>[]}
        data={paginatedData}
        emptyMessage="No interviews found."
        onRowClick={(row) => router.push(`/interviews/${row.id as string}`)}
      />

      <Pagination
        currentPage={page}
        totalPages={totalPages}
        totalItems={filteredInterviews.length}
        pageSize={ITEMS_PER_PAGE}
        onPageChange={setPage}
      />

      {/* Create Modal */}
      <CreateInterviewModal isOpen={isCreateModalOpen} onClose={toggleCreateModal} />
    </div>
  );
}