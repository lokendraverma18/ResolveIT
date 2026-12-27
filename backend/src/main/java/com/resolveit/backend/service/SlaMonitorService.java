package com.resolveit.backend.service;

import com.resolveit.backend.dto.TicketActivityResponse;
import com.resolveit.backend.entity.Ticket;
import com.resolveit.backend.entity.TicketActivity;
import com.resolveit.backend.entity.User;
import com.resolveit.backend.enums.TicketActivityType;
import com.resolveit.backend.enums.TicketStatus;
import com.resolveit.backend.repository.TicketActivityRepository;
import com.resolveit.backend.repository.TicketRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class SlaMonitorService {

    private static final Logger log = LoggerFactory.getLogger(SlaMonitorService.class);

    private final TicketRepository ticketRepository;
    private final TicketActivityRepository ticketActivityRepository;

    public SlaMonitorService(
            TicketRepository ticketRepository,
            TicketActivityRepository ticketActivityRepository
    ){
        this.ticketRepository = ticketRepository;
        this.ticketActivityRepository = ticketActivityRepository;
    }

    @Scheduled(fixedRate = 60000) // runs every 60 seconds
    @Transactional
    public void checkSlaBreaches(){
        List<TicketStatus> activeStatuses = List.of(TicketStatus.OPEN, TicketStatus.IN_PROGRESS);
        List<Ticket> overdueTickets = ticketRepository
                .findAllByStatusInAndSlaBreachedFalseAndDueAtBefore(activeStatuses, LocalDateTime.now());

        if (overdueTickets.isEmpty()) {
            return;
        }

        for( Ticket ticket : overdueTickets) {
            ticket.setSlaBreached(true);
            ticketRepository.save(ticket);

            // performed_by is non-null in ticket_activities, so associate with assigned agent or creator
            User actor = ticket.getAssignedTo() != null ? ticket.getAssignedTo() : ticket.getCreatedBy();

            TicketActivity activity = new TicketActivity();
            activity.setTicket(ticket);
            activity.setPerformedBy(actor);
            activity.setActivityType(TicketActivityType.SLA_BREACHED);
            activity.setDescription("SLA deadline breached (due at: " + ticket.getDueAt() + ")");
            ticketActivityRepository.save(activity);

            log.warn("SLA breached for ticket ID: {}", ticket.getId());
        }
    }
}
