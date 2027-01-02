// Maps directly to TicketDashboardResponse.java
export interface TicketDashboardResponse {
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  resolvedTickets: number;
  closedTickets: number;
  lowPriorityTickets: number;
  mediumPriorityTickets: number;
  highPriorityTickets: number;
  criticalPriorityTickets: number;
}

// Maps directly to DailyTicketCountResponse.java
export interface DailyTicketCountResponse {
  date: string;
  count: number;
}

// Maps directly to TicketAnalyticsResponse.java
export interface TicketAnalyticsResponse {
  totalTickets: number;
  resolvedOrClosedTickets: number;
  resolutionRatePercentage: number;
  ticketsByCategory: Record<string, number>;
  dailyTicketCounts: DailyTicketCountResponse[];
}

// Maps to TicketStatus.java
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

// Maps to TicketPriority.java
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

// Maps directly to TicketCategory.java
export type TicketCategory =
  | 'HARDWARE'
  | 'SOFTWARE'
  | 'NETWORK'
  | 'EMAIL'
  | 'ACCESS'
  | 'OTHER';

// Maps directly to TicketResponse.java
export interface TicketResponse {
  id: number;
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  createdById: number;
  createdByEmail: string;
  assignedToId: number | null;
  createdAt: string;
  updatedAt: string;
  dueAt: string | null;
  slaBreached: boolean;
}

// Maps to Spring Data's default Page<T> JSON response
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number; // 0-indexed current page
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

// Maps directly to TicketCreateRequest.java
export interface TicketCreateRequest {
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
}

// Maps directly to TicketActivityType.java
export type TicketActivityType =
  | 'CREATED'
  | 'ASSIGNED'
  | 'STATUS_CHANGED'
  | 'COMMENT_ADDED'
  | 'SLA_BREACHED';

// Maps directly to TicketCommentResponse.java
export interface TicketCommentResponse {
  id: number;
  message: string;
  userId: number;
  userEmail: string;
  createdAt: string;
}

// Maps directly to TicketActivityResponse.java
export interface TicketActivityResponse {
  id: number;
  activityType: TicketActivityType;
  description: string;
  performedById: number;
  performedByEmail: string;
  createdAt: string;
}

// Maps directly to TicketStatusUpdateRequest.java
export interface TicketStatusUpdateRequest {
  status: TicketStatus;
}

// Maps directly to TicketAssignRequest.java
export interface TicketAssignRequest {
  agentId: number;
}

// Maps directly to TicketCommentRequest.java
export interface TicketCommentRequest {
  message: string;
}