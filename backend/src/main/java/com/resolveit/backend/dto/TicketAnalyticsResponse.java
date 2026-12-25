package com.resolveit.backend.dto;

import java.util.List;
import java.util.Map;

public class TicketAnalyticsResponse {

    private long totalTickets;
    private long resolvedOrClosedTickets;
    private double resolutionRatePercentage;
    private Map<String, Long> ticketsByCategory;
    private List<DailyTicketCountResponse> dailyTicketCounts;

    public TicketAnalyticsResponse(){
    }

    public long getTotalTickets() {
        return totalTickets;
    }

    public void setTotalTickets(long totalTickets) {
        this.totalTickets = totalTickets;
    }

    public long getResolvedOrClosedTickets() {
        return resolvedOrClosedTickets;
    }

    public void setResolvedOrClosedTickets(long resolvedOrClosedTickets) {
        this.resolvedOrClosedTickets = resolvedOrClosedTickets;
    }

    public double getResolutionRatePercentage() {
        return resolutionRatePercentage;
    }

    public void setResolutionRatePercentage(double resolutionRatePercentage) {
        this.resolutionRatePercentage = resolutionRatePercentage;
    }

    public Map<String, Long> getTicketsByCategory() {
        return ticketsByCategory;
    }

    public void setTicketsByCategory(Map<String, Long> ticketsByCategory) {
        this.ticketsByCategory = ticketsByCategory;
    }

    public List<DailyTicketCountResponse> getDailyTicketCounts() {
        return dailyTicketCounts;
    }

    public void setDailyTicketCounts(List<DailyTicketCountResponse> dailyTicketCounts) {
        this.dailyTicketCounts = dailyTicketCounts;
    }
}
