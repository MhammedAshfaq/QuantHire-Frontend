// ─── API Response Wrapper ──────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  message: string;
  status: number;
  timestamp: string;
}

export interface ApiError {
  message: string;
  status: number;
  errors?: Record<string, string[]>;
  timestamp: string;
}

// ─── Pagination ───────────────────────────────────────────────────────────

export type SortDirection = 'asc' | 'desc';

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: SortDirection;
  search?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

// ─── Common UI Types ──────────────────────────────────────────────────────

export interface SelectOption<T = string> {
  label: string;
  value: T;
}

export interface TableColumn<T = Record<string, unknown>> {
  key: string;
  header: string;
  render?: (item: T) => React.ReactNode;
  sortable?: boolean;
  width?: string;
}

// ─── Tenant ───────────────────────────────────────────────────────────────

export interface TenantSummary {
  id: string;
  name: string;
  domain: string;
  plan: string;
  status: 'active' | 'inactive' | 'suspended';
  users: number;
  createdAt: string;
  updatedAt: string;
}

// ─── User (Admin View) ────────────────────────────────────────────────────

export interface AdminUserView {
  id: string;
  name: string;
  email: string;
  role: string;
  tenantId: string;
  tenantName: string;
  status: 'active' | 'inactive' | 'invited';
  lastLogin: string;
  createdAt: string;
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────

export interface DashboardStats {
  totalTenants: number;
  activeUsers: number;
  totalInterviews: number;
  revenue: number;
  tenantsChange: number;
  usersChange: number;
  interviewsChange: number;
  revenueChange: number;
}

// ─── Settings ─────────────────────────────────────────────────────────────

export interface GeneralSettings {
  appName: string;
  supportEmail: string;
}

export interface SecuritySettings {
  sessionTimeoutMinutes: number;
  mfaEnabled: boolean;
}

export interface NotificationSettings {
  newTenantRegistration: boolean;
  userAccountChanges: boolean;
  systemAlerts: boolean;
  weeklyReport: boolean;
}

export interface PlatformSettings {
  general: GeneralSettings;
  security: SecuritySettings;
  notifications: NotificationSettings;
}