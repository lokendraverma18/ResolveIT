package com.resolveit.backend.dto;

import com.resolveit.backend.entity.TicketActivity;
import com.resolveit.backend.enums.TicketActivityType;

import java.time.LocalDateTime;

public class TicketActivityResponse {

    private Long id;
    private TicketActivityType activityType;
    private String description;
    private Long performedById;
    private String performedByEmail;
    private LocalDateTime createdAt;

    public TicketActivityResponse(TicketActivity activity){
        this.id = activity.getId();
        this.activityType = activity.getActivityType();
        this.description = activity.getDescription();
        this.performedById = activity.getPerformedBy().getId();
        this.performedByEmail = activity.getPerformedBy().getEmail();
        this.createdAt = activity.getCreatedAt();
    }

    public Long getId() {
        return id;
    }

    public TicketActivityType getActivityType() {
        return activityType;
    }

    public String getDescription() {
        return description;
    }

    public Long getPerformedById() {
        return performedById;
    }

    public String getPerformedByEmail() {
        return performedByEmail;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
