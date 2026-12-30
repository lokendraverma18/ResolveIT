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