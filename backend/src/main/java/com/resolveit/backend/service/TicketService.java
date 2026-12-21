package com.resolveit.backend.service;

import com.resolveit.backend.dto.TicketCreateRequest;
import com.resolveit.backend.dto.TicketResponse;
import com.resolveit.backend.dto.TicketStatusUpdateRequest;
import com.resolveit.backend.entity.Ticket;
import com.resolveit.backend.entity.User;
import com.resolveit.backend.enums.TicketStatus;
import com.resolveit.backend.repository.TicketRepository;
import com.resolveit.backend.security.CustomUserDetails;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;
import com.resolveit.backend.enums.UserRole;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.server.ResponseStatusException;
import com.resolveit.backend.dto.TicketAssignRequest;
import com.resolveit.backend.repository.UserRepository;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;

    public TicketService(
            TicketRepository ticketRepository,
            UserRepository userRepository
    ){
        this.ticketRepository = ticketRepository;
        this.userRepository = userRepository;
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

        Ticket savedTicket = ticketRepository.save(ticket);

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
            TicketStatusUpdateRequest request){

        Ticket ticket =  ticketRepository.findById(ticketId)
                .orElseThrow(()->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Ticket not found"
                        )
                );

        ticket.setStatus(request.getStatus());

        Ticket updatedTicket =ticketRepository.save(ticket);

        return new TicketResponse(updatedTicket);
    }

    @Transactional
    public TicketResponse assignTicket(
            Long ticketId,
            TicketAssignRequest request){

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

        // Assign ticket
        ticket.setAssignedTo(agent);

        Ticket updatedTicket = ticketRepository.save(ticket);

        return new TicketResponse(updatedTicket);
    }

    @Transactional(readOnly = true)
    public List<TicketResponse> getAssignedTickets(User agent){

        List<Ticket> tickets =
                ticketRepository.findALLByAssignedTo_IdOrderByCreatedAtDesc(
                        agent.getId()
                );

        return tickets.stream()
                .map(TicketResponse::new)
                .collect(Collectors.toList());
    }
}
