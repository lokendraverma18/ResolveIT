package com.resolveit.backend.dto;

import com.resolveit.backend.entity.Ticket;
import com.resolveit.backend.enums.TicketCategory;
import com.resolveit.backend.enums.TicketPriority;
import com.resolveit.backend.enums.TicketStatus;

import java.time.LocalDateTime;

public class TicketResponse {

    private Long id;
    private String title;
    private String description;
    private TicketCategory category;
    private TicketPriority priority;
    private TicketStatus status;
    private Long createdById;
    private String createdByEmail;
    private Long assignedToId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime dueAt;
    private boolean slaBreached;

    public TicketResponse(Ticket ticket) {
        this.id = ticket.getId();
        this.title = ticket.getTitle();
        this.description = ticket.getDescription();
        this.category = ticket.getCategory();
        this.priority = ticket.getPriority();
        this.status = ticket.getStatus();

        this.createdById = ticket.getCreatedBy().getId();
        this.createdByEmail = ticket.getCreatedBy().getEmail();

        this.assignedToId = ticket.getAssignedTo() != null
                ? ticket.getAssignedTo().getId()
                : null;

        this.createdAt = ticket.getCreatedAt();
        this.updatedAt = ticket.getUpdatedAt();
        this.dueAt = ticket.getDueAt();
        this.slaBreached = ticket.isSlaBreached();
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public TicketCategory getCategory() {
        return category;
    }

    public TicketPriority getPriority() {
        return priority;
    }

    public TicketStatus getStatus() {
        return status;
    }

    public Long getCreatedById() {
        return createdById;
    }

    public String getCreatedByEmail() {
        return createdByEmail;
    }

    public Long getAssignedToId() {
        return assignedToId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public LocalDateTime getDueAt() {
        return dueAt;
    }

    public void setDueAt(LocalDateTime dueAt) {
        this.dueAt = dueAt;
    }

    public boolean isSlaBreached() {
        return slaBreached;
    }

    public void setSlaBreached(boolean slaBreached) {
        this.slaBreached = slaBreached;
    }
}