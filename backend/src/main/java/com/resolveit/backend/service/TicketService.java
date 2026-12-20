package com.resolveit.backend.service;

import com.resolveit.backend.dto.TicketCreateRequest;
import com.resolveit.backend.dto.TicketResponse;
import com.resolveit.backend.dto.TicketStatusUpdateRequest;
import com.resolveit.backend.entity.Ticket;
import com.resolveit.backend.entity.User;
import com.resolveit.backend.enums.TicketStatus;
import com.resolveit.backend.repository.TicketRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.stream.Collectors;
import com.resolveit.backend.enums.UserRole;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TicketService {

    private final TicketRepository ticketRepository;

    public TicketService(TicketRepository ticketRepository){
        this.ticketRepository = ticketRepository;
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
}
