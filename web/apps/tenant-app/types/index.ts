export interface ApiResponse<T> {
  data: T;
  message?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SelectOption {
  label: string;
  value: string;
}

export interface TableColumn<T> {
  key: keyof T | string;
  header: string;
  sortable?: boolean;
  width?: string;
  render?: (item: T) => React.ReactNode;
}

export interface DashboardStats {
  activeInterviews: number;
  totalCandidates: number;
  completedInterviews: number;
  upcomingInterviews: number;
  averageScore: number;
}

export interface InterviewSummary {
  id: string;
  candidateName: string;
  position: string;
  scheduledAt: string;
  status: string;
  score?: number;
}

export interface CandidateSummary {
  id: string;
  name: string;
  email: string;
  phone?: string;
  status: string;
  appliedFor: string;
  createdAt: string;
}