package com.resolveit.backend.dto;

import com.resolveit.backend.entity.TicketComment;

import java.time.LocalDateTime;

public class TicketCommentResponse {

    private Long id;
    private String message;
    private Long userId;
    private String userEmail;
    private LocalDateTime createdAt;


    public TicketCommentResponse(TicketComment comment){
        this.id = comment.getId();
        this.message = comment.getMessage();
        this.userId = comment.getUser().getId();
        this.userEmail = comment.getUser().getEmail();
        this.createdAt = comment.getCreatedAt();
    }

    public Long getId() {
        return id;
    }

    public String getMessage() {
        return message;
    }

    public Long getUserId() {
        return userId;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
