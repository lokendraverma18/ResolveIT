package com.resolveit.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class TicketCommentRequest {

    @NotBlank(message = "Comment message is required")
    @Size(max =3000, message = "Comment cannot exceed 3000 characters")
    private String message;

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
