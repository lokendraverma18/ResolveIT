package com.resolveit.backend.repository;

import com.resolveit.backend.entity.TicketActivity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TicketActivityRepository extends JpaRepository<TicketActivity, Long> {

    List<TicketActivity> findAllByTicket_IdOrderByCreatedAtAsc(
            Long ticketId
    );
}
