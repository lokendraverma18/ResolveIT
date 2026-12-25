package com.resolveit.backend.controller;

import com.resolveit.backend.dto.*;
import com.resolveit.backend.security.CustomUserDetails;
import com.resolveit.backend.service.TicketService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.PathVariable;
import com.resolveit.backend.enums.TicketCategory;
import com.resolveit.backend.enums.TicketPriority;
import com.resolveit.backend.enums.TicketStatus;
import org.springframework.data.domain.Page;

import java.util.List;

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

    @GetMapping("/my")
    @PreAuthorize("hasRole('EMPLOYEE')")
    public ResponseEntity<List<TicketResponse>> getMyTickets(
            @AuthenticationPrincipal CustomUserDetails userDetails){

        List<TicketResponse> tickets =
                ticketService.getMyTickets(userDetails.getUser());

        return ResponseEntity.ok(tickets);
    }

    @GetMapping("/{ticketId}")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'SUPPORT_AGENT', 'ADMIN')")
    public ResponseEntity<TicketResponse> getTicketById(
            @PathVariable Long ticketId,
            @AuthenticationPrincipal CustomUserDetails userDetails){

        TicketResponse response =
                ticketService.getTicketById(
                        ticketId,
                        userDetails.getUser()
                );

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{ticketId}/status")
    @PreAuthorize("hasAnyRole('SUPPORT_AGENT', 'ADMIN')")
    public ResponseEntity<TicketResponse> updateTicketStatus(
            @PathVariable Long ticketId,
            @Valid @RequestBody TicketStatusUpdateRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails){

        TicketResponse response =
                ticketService.updateTicketStatus(
                        ticketId,
                        request,
                        userDetails.getUser()
                );

        return ResponseEntity.ok(response);
    }

    @PatchMapping("/{ticketId}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TicketResponse> assignTicket(
            @PathVariable Long ticketId,
            @Valid @RequestBody TicketAssignRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ){

        TicketResponse response =
                ticketService.assignTicket(
                        ticketId,
                        request,
                        userDetails.getUser());

        return ResponseEntity.ok(response);
    }


    @GetMapping("/assigned")
    @PreAuthorize("hasRole('SUPPORT_AGENT')")
    public ResponseEntity<List<TicketResponse>> getAssignedTickets(
            @AuthenticationPrincipal CustomUserDetails userDetails){

        List<TicketResponse> tickets =
                ticketService.getAssignedTickets(userDetails.getUser());

        return ResponseEntity.ok(tickets);
    }

    @PostMapping("/{ticketId}/comments")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'SUPPORT_AGENT', 'ADMIN')")
    public ResponseEntity<TicketCommentResponse> addComment(
            @PathVariable Long ticketId,
            @Valid @RequestBody TicketCommentRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails){

        TicketCommentResponse response =
                ticketService.addComment(
                        ticketId,
                        request,
                        userDetails.getUser()
                );

        return  ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/{ticketId}/comments")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'SUPPORT_AGENT', 'ADMIN')")
    public ResponseEntity<List<TicketCommentResponse>> getTicketComments(
            @PathVariable Long ticketId,
            @AuthenticationPrincipal CustomUserDetails userDetails){

        List<TicketCommentResponse> comments =
                ticketService.getTicketComments(
                        ticketId,
                        userDetails.getUser()
                );

        return ResponseEntity.ok(comments);
    }

    @GetMapping("/{ticketId}/activities")
    @PreAuthorize("hasAnyRole('EMPLOYEE','SUPPORT_AGENT','ADMIN')")
    public ResponseEntity<List<TicketActivityResponse>> getTicketActivities(
            @PathVariable Long ticketId,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ){
        List<TicketActivityResponse> activities =
                ticketService.getTicketActivities(
                        ticketId,
                        userDetails.getUser()
                );
        return ResponseEntity.ok(activities);
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'SUPPORT_AGENT', 'ADMIN')")
    public ResponseEntity<Page<TicketResponse>> searchTickets(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) TicketStatus status,
            @RequestParam(required = false) TicketPriority priority,
            @RequestParam(required = false) TicketCategory category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @AuthenticationPrincipal CustomUserDetails userDetails
    ){

        Page<TicketResponse> tickets = ticketService.searchTickets(
                userDetails.getUser(),
                keyword,
                status,
                priority,
                category,
                page,
                size
        );

        return ResponseEntity.ok(tickets);
    }

    @GetMapping("/dashboard")
    @PreAuthorize("hasAnyRole('EMPLOYEE', 'SUPPORT_AGENT','ADMIN')")
    public ResponseEntity<TicketDashboardResponse> getTicketDashboard(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ){
        TicketDashboardResponse dashboard =
                ticketService.getTicketDashboard(userDetails.getUser());

        return ResponseEntity.ok(dashboard);

    }

    @GetMapping("/analytics")
    @PreAuthorize("hasAnyRole('EMPLOYEE','SUPPORT_AGENT', 'ADMIN')")
    public ResponseEntity<TicketAnalyticsResponse> getTicketAnalytics(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ){
        TicketAnalyticsResponse analytics =
                 ticketService.getTicketAnalytics(userDetails.getUser());

        return  ResponseEntity.ok(analytics);
    }
}
