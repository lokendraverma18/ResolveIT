// Maps to TicketStatus.java
export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

// Maps to TicketPriority.java
export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

// Kept as string until we confirm the exact constants in TicketCategory.java
export type TicketCategory = string;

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