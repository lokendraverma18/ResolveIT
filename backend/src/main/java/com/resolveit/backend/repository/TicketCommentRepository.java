package com.resolveit.backend.repository;

import com.resolveit.backend.entity.TicketComment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TicketCommentRepository extends JpaRepository<TicketComment, Long> {

    List<TicketComment> findALLByTicket_IdOrderByCreatedAtAsc(
            Long ticketId
    );
}
