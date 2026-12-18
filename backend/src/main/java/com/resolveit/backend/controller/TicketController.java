package com.resolveit.backend.controller;

import com.resolveit.backend.dto.TicketCreateRequest;
import com.resolveit.backend.dto.TicketResponse;
import com.resolveit.backend.security.CustomUserDetails;
import com.resolveit.backend.service.TicketService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    private final TicketService ticketService;

    public TicketController(TicketService ticketService){
        this.ticketService = ticketService;
    }

    @PostMapping
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<TicketResponse> createTicket(
            @Valid @RequestBody TicketCreateRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails){

        TicketResponse response = ticketService.createTicket(
                request,
                userDetails.getUser()
        );

        return  ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }
}
