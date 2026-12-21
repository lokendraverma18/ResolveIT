package com.resolveit.backend.repository;

import com.resolveit.backend.entity.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    List<Ticket> findAllByCreatedBy_IdOrderByCreatedAtDesc(Long userId);

    List<Ticket> findALLByAssignedTo_IdOrderByCreatedAtDesc(Long agentId);
}
