package com.resolveit.backend.service;

import com.resolveit.backend.dto.*;
import com.resolveit.backend.entity.Ticket;
import com.resolveit.backend.entity.TicketComment;
import com.resolveit.backend.entity.User;
import com.resolveit.backend.enums.TicketStatus;
import com.resolveit.backend.repository.TicketCommentRepository;
import com.resolveit.backend.repository.TicketRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import com.resolveit.backend.enums.UserRole;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import com.resolveit.backend.repository.UserRepository;
import com.resolveit.backend.entity.TicketActivity;
import com.resolveit.backend.enums.TicketActivityType;
import com.resolveit.backend.repository.TicketActivityRepository;
import com.resolveit.backend.enums.TicketCategory;
import com.resolveit.backend.enums.TicketPriority;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;
    private final TicketCommentRepository ticketCommentRepository;
    private final TicketActivityRepository ticketActivityRepository;

    public TicketService(
            TicketRepository ticketRepository,
            UserRepository userRepository,
            TicketCommentRepository ticketCommentRepository,
            TicketActivityRepository ticketActivityRepository
    ){
        this.ticketRepository = ticketRepository;
        this.userRepository = userRepository;
        this.ticketCommentRepository = ticketCommentRepository;
        this.ticketActivityRepository = ticketActivityRepository;
    }

    @Transactional
    public TicketResponse createTicket(
            TicketCreateRequest request,
            User createdBy){

        Ticket ticket = new Ticket();

        ticket.setTitle(request.getTitle().trim());
        ticket.setDescription(request.getDescription().trim());
        ticket.setCategory(request.getCategory());
        ticket.setPriority(request.getPriority());

        ticket.setStatus(TicketStatus.OPEN);

        ticket.setCreatedBy(createdBy);
        ticket.setAssignedTo(null);

        ticket.setDueAt(calculateDueAt(ticket.getPriority()));

        Ticket savedTicket = ticketRepository.save(ticket);

        logActivity(
                savedTicket,
                createdBy,
                TicketActivityType.CREATED,
                "Ticket created"
        );

        return new TicketResponse(savedTicket);
    }

    @Transactional(readOnly = true)
    public List<TicketResponse> getMyTickets(User user){

        List<Ticket> tickets =
                ticketRepository.findAllByCreatedBy_IdOrderByCreatedAtDesc(
                        user.getId()
                );

        return tickets.stream()
                .map(TicketResponse::new)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TicketResponse getTicketById(Long ticketId, User currentUser){

        //Find ticket by ID
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() ->
                new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"
                )
        );

        //Check whether current user is an employee
        if(currentUser.getRole() == UserRole.EMPLOYEE){

            //Employee can only view their own tickets
            if(!ticket.getCreatedBy().getId().equals(currentUser.getId())){
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"
                );
            }
        }
        return new TicketResponse(ticket);
    }

    @Transactional
    public TicketResponse updateTicketStatus(
            Long ticketId,
            TicketStatusUpdateRequest request,
            User currentUser
    ){

        Ticket ticket =  ticketRepository.findById(ticketId)
                .orElseThrow(()->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Ticket not found"
                        )
                );

        TicketStatus oldStatus = ticket.getStatus();
        TicketStatus newStatus = request.getStatus();

        ticket.setStatus(newStatus);

        if(oldStatus != newStatus &&
        !isValidStatusTransition(oldStatus,newStatus)){

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid ticket status transition: "
                    + oldStatus + " -> " + newStatus
            );
        }

        Ticket updatedTicket =ticketRepository.save(ticket);

        if(oldStatus != newStatus){
            logActivity(
                    updatedTicket,
                    currentUser,
                    TicketActivityType.STATUS_CHANGED,
                    "Status changed from " + oldStatus + " to " + newStatus
            );
        }

        return new TicketResponse(updatedTicket);
    }

    @Transactional
    public TicketResponse assignTicket(
            Long ticketId,
            TicketAssignRequest request,
            User currentUser){

        // Find the ticket
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(()->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Ticket not found"
                        )
                );

        // Find the requested support agent
        User agent = userRepository.findById(request.getAgentId())
                .orElseThrow(()->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Support agent not found"
                        )
                );

        // Verify that the user is an active support agent
        if(agent.getRole() != UserRole.SUPPORT_AGENT || !agent.isActive()){
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "User is not an active support agent"
            );
        }

        User previousAgent = ticket.getAssignedTo();

        ticket.setAssignedTo(agent);

        Ticket updatedTicket = ticketRepository.save(ticket);

        if(previousAgent == null ||
        !previousAgent.getId().equals(agent.getId())){

            String description;

            if(previousAgent == null){
                description = "Ticket assigned to " + agent.getEmail();
            } else {
                description = "Ticket reassigned from "
                        + previousAgent.getEmail()
                        + " to "
                        + agent.getEmail();
            }

            logActivity(
                    updatedTicket,
                    currentUser,
                    TicketActivityType.ASSIGNED,
                    description
            );
        }
        return new TicketResponse(updatedTicket);
    }

    @Transactional(readOnly = true)
    public List<TicketResponse> getAssignedTickets(User agent){

        List<Ticket> tickets =
                ticketRepository.findAllByAssignedTo_IdOrderByCreatedAtDesc(
                        agent.getId()
                );

        return tickets.stream()
                .map(TicketResponse::new)
                .collect(Collectors.toList());
    }

    private Ticket getAuthorizedTicket(Long ticketId, User currentUser) {

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Ticket not found"
                        )
                );

        if (currentUser.getRole() == UserRole.EMPLOYEE) {

            if (!ticket.getCreatedBy().getId().equals(currentUser.getId())) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"
                );
            }
        } else if (currentUser.getRole() == UserRole.SUPPORT_AGENT) {
            if (ticket.getAssignedTo() == null ||
                    !ticket.getAssignedTo().getId().equals(currentUser.getId())) {
                throw new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ticket not found"
                );
            }
        }
        return ticket;
    }

    @Transactional
    public TicketCommentResponse addComment(
            Long ticketId,
            TicketCommentRequest request,
            User currentUser) {

        Ticket ticket = getAuthorizedTicket(ticketId, currentUser);

        TicketComment comment = new TicketComment();

        comment.setMessage(request.getMessage().trim());
        comment.setTicket(ticket);
        comment.setUser(currentUser);

        TicketComment savedComment =
                ticketCommentRepository.save(comment);

        logActivity(
                ticket,
                currentUser,
                TicketActivityType.COMMENT_ADDED,
                "Comment added"
        );

        return new TicketCommentResponse(savedComment);
    }

    @Transactional
    public List<TicketCommentResponse> getTicketComments(
            Long ticketId,
            User currentUser) {

        getAuthorizedTicket(ticketId, currentUser);

        List<TicketComment> comments =
                ticketCommentRepository
                        .findALLByTicket_IdOrderByCreatedAtAsc(ticketId);

        return comments.stream()
                .map(TicketCommentResponse::new)
                .collect(Collectors.toList());
    }

    private void logActivity(
            Ticket ticket,
            User performedBy,
            TicketActivityType activityType,
            String description
    ){
        TicketActivity activity = new TicketActivity();

        activity.setTicket(ticket);
        activity.setPerformedBy(performedBy);
        activity.setActivityType(activityType);
        activity.setDescription(description);

        ticketActivityRepository.save(activity);
    }

    @Transactional(readOnly = true)
    public List<TicketActivityResponse> getTicketActivities(
            Long ticketId,
            User currentUser
    ){
        getAuthorizedTicket(ticketId, currentUser);

        List<TicketActivity> activities =
                ticketActivityRepository
                        .findAllByTicket_IdOrderByCreatedAtAsc(ticketId);

        return activities.stream()
                .map(TicketActivityResponse::new)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<TicketResponse> searchTickets(
            User currentUser,
            String keyword,
            TicketStatus status,
            TicketPriority priority,
            TicketCategory category,
            int page,
            int size
    ){
        // Validate page number
        if (page < 0){
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Page number cannot be negative"
            );
        }

        // Validate page size
        if(size < 1 || size > 100){
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Page size must be between 1 and 100"
            );
        }

        // Normalize keyword
        String normalizedKeyword =
                (keyword == null || keyword.isBlank())
                        ? null
                        : keyword.trim();

        // Create pagination request
        Pageable pageable = PageRequest.of(page,size);

        // Fetch filtered tickets from database
        Page<Ticket> tickets = ticketRepository.searchTickets(
                currentUser.getId(),
                currentUser.getRole().name(),
                normalizedKeyword,
                status,
                priority,
                category,
                pageable
        );

        return tickets.map(TicketResponse::new);
    }

    private boolean isValidStatusTransition(
            TicketStatus currentStatus,
            TicketStatus newStatus
    ){
        return switch (currentStatus){
            case OPEN ->
                newStatus == TicketStatus.IN_PROGRESS;
            case IN_PROGRESS ->
                newStatus == TicketStatus.RESOLVED;
            case RESOLVED ->
                newStatus == TicketStatus.CLOSED;
            case CLOSED ->
                false;
        };
    }

    @Transactional(readOnly = true)
    public TicketDashboardResponse getTicketDashboard(User currentUser){

        TicketDashboardResponse response = new TicketDashboardResponse();

        // Fetch status counts
        List<Object[]> statusCounts =
                ticketRepository.countTicketsByStatusForUser(
                        currentUser.getId(),
                        currentUser.getRole().name()
                );

        // Fetch priority counts
        List<Object[]> priorityCounts =
                ticketRepository.countTicketsByPriorityForUser(
                        currentUser.getId(),
                        currentUser.getRole().name()
                );

        // Convert status results into a map
        Map<TicketStatus, Long> statusMap = new HashMap<>();

        for(Object[] row : statusCounts){
            statusMap.put(
                    (TicketStatus) row[0],
                    ((Number) row[1]).longValue()
            );
        }

        // Convert priority results into a map
        Map<TicketPriority, Long> priorityMap = new HashMap<>();

        for (Object[] row : priorityCounts){
            priorityMap.put(
                    (TicketPriority) row[0],
                    ((Number) row[1]).longValue()
            );
        }

        // Set status counts
        response.setOpenTickets(statusMap.getOrDefault(TicketStatus.OPEN, 0L));
        response.setInProgressTickets(
                statusMap.getOrDefault(TicketStatus.IN_PROGRESS, 0L)
        );

        response.setResolvedTickets(
                statusMap.getOrDefault(TicketStatus.RESOLVED, 0L)
        );

        response.setClosedTickets(
                statusMap.getOrDefault(TicketStatus.CLOSED, 0L)
        );

        // Set priority counts
        response.setLowPriorityTickets(
                priorityMap.getOrDefault(TicketPriority.LOW, 0L)
        );

        response.setMediumPriorityTickets(
                priorityMap.getOrDefault(TicketPriority.MEDIUM, 0L)
        );

        response.setHighPriorityTickets(
                priorityMap.getOrDefault(TicketPriority.HIGH, 0L)
        );

        response.setCriticalPriorityTickets(
                priorityMap.getOrDefault(TicketPriority.CRITICAL, 0L)
        );

        // Calculate total tickets
        long totalTickets = statusCounts.stream()
                .mapToLong(row -> ((Number) row[1]).longValue())
                .sum();

        response.setTotalTickets(totalTickets);

        return response;
    }

    @Transactional(readOnly = true)
    public TicketAnalyticsResponse getTicketAnalytics(User currentUser){
        Long userId = currentUser.getId();
        String roleName = currentUser.getRole().name();

        // 1. Fetch category counts (uses userRole enum)
        List<Object[]> categoryRows = ticketRepository.countTicketsByCategoryForUser(
                userId,
                roleName
        );

        Map<String, Long> categoryMap = new LinkedHashMap<>();
        for(TicketCategory category : TicketCategory.values()){
            categoryMap.put(category.name(), 0L);
        }
        for(Object[] row : categoryRows){
            TicketCategory category = (TicketCategory) row[0];
            long count = ((Number) row[1]).longValue();
            categoryMap.put(category.name(), count);
        }

        // 2. Fetch daily creation counts (uses UserRole enum)
        List<Object[]> dailyRows = ticketRepository.countTicketsCreatedPerDayForUser(
                userId,
                roleName
        );

        List<DailyTicketCountResponse> dailyCounts = new ArrayList<>();
        for (Object[] row : dailyRows) {
            String date = row[0].toString();
            long count =((Number) row[1]) .longValue();
            dailyCounts.add(new DailyTicketCountResponse(date,count));
        }

        // 3. Fetch status counts to calculate resolution rate (uses String role)
        List<Object[]> statusRows = ticketRepository.countTicketsByStatusForUser(
                userId,
                currentUser.getRole().name()
        );

        long totalTickets = 0L;
        long resolvedOrClosed = 0L;

        for (Object[] row : statusRows){
            TicketStatus status = (TicketStatus) row [0];
            long count = ((Number) row[1]).longValue();
            totalTickets += count;

            if (status == TicketStatus.RESOLVED || status == TicketStatus.CLOSED){
                resolvedOrClosed += count;
            }
        }

        double resolutionRate = totalTickets == 0
                ? 0.0
                : Math.round((resolvedOrClosed * 100.0 / totalTickets) * 100.0) / 100.0;

        //4. Build response
        TicketAnalyticsResponse response = new TicketAnalyticsResponse();
        response.setTotalTickets(totalTickets);
        response.setResolvedOrClosedTickets(resolvedOrClosed);
        response.setResolutionRatePercentage(resolutionRate);
        response.setTicketsByCategory(categoryMap);
        response.setDailyTicketCounts(dailyCounts);

        return  response;
    }

    private LocalDateTime calculateDueAt(TicketPriority priority){
        LocalDateTime now = LocalDateTime.now();
        return switch (priority) {
            case CRITICAL -> now.plusHours(4);
            case HIGH -> now.plusHours(24);
            case MEDIUM -> now.plusHours(72);
            case LOW -> now.plusDays(7);
        };
    }
}
