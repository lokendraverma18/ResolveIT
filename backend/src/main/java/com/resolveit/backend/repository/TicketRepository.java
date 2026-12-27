
package com.resolveit.backend.repository;

import com.resolveit.backend.entity.Ticket;
import com.resolveit.backend.enums.TicketCategory;
import com.resolveit.backend.enums.TicketPriority;
import com.resolveit.backend.enums.TicketStatus;

import com.resolveit.backend.enums.UserRole;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    List<Ticket> findAllByCreatedBy_IdOrderByCreatedAtDesc(Long userId);

    List<Ticket> findAllByAssignedTo_IdOrderByCreatedAtDesc(Long agentId);

    List<Ticket> findAllByStatusInAndSlaBreachedFalseAndDueAtBefore(
            List<TicketStatus> statuses,
            LocalDateTime now
    );

    @Query("""
        SELECT t FROM Ticket t
        WHERE
        (
            (:userRole = 'ADMIN')

            OR

            (:userRole = 'EMPLOYEE'
             AND t.createdBy.id = :userId)

            OR

            (:userRole = 'SUPPORT_AGENT'
             AND t.assignedTo.id = :userId)
        )

        AND
        (:keyword IS NULL OR
         LOWER(t.title) LIKE LOWER(CONCAT('%', :keyword, '%')))

        AND
        (:status IS NULL OR t.status = :status)

        AND
        (:priority IS NULL OR t.priority = :priority)

        AND
        (:category IS NULL OR t.category = :category)

        ORDER BY t.createdAt DESC
        """)
    Page<Ticket> searchTickets(
            @Param("userId") Long userId,
            @Param("userRole") String userRole,
            @Param("keyword") String keyword,
            @Param("status") TicketStatus status,
            @Param("priority") TicketPriority priority,
            @Param("category") TicketCategory category,
            Pageable pageable
    );

    @Query("""
            SELECT t.status, COUNT(t)
            FROM Ticket t
            WHERE
            (
                (:userRole = 'ADMIN')
                OR
                (:userRole = 'EMPLOYEE' AND t.createdBy.id = :userId)
                OR
                (:userRole = 'SUPPORT_AGENT' AND t.assignedTo.id = :userId)
            )
            GROUP BY t.status
            """)
    List<Object[]> countTicketsByStatusForUser(
            @Param("userId") Long userId,
            @Param("userRole") String userRole
    );

    @Query("""
            SELECT t.priority, COUNT(t)
            FROM Ticket t
            WHERE
            (
                (:userRole = 'ADMIN')
                OR
                (:userRole = 'EMPLOYEE' AND t.createdBy.id = :userId)
                OR
                (:userRole = 'SUPPORT_AGENT' AND t.assignedTo.id = :userId)
            )
            GROUP BY t.priority
            """)
    List<Object[]> countTicketsByPriorityForUser(
            @Param("userId") Long userId,
            @Param("userRole") String userRole
    );

    @Query("""
        SELECT t.category, COUNT(t)
        FROM Ticket t
        WHERE
        (
            (:userRole = 'ADMIN')
            OR
            (:userRole = 'EMPLOYEE' AND t.createdBy.id = :userId)
            OR
            (:userRole = 'SUPPORT_AGENT' AND t.assignedTo.id = :userId)
        )
        GROUP BY t.category
        """)
    List<Object[]> countTicketsByCategoryForUser(
            @Param("userId") Long userId,
            @Param("userRole") String userRole
    );

    @Query("""
        SELECT FUNCTION('DATE', t.createdAt), COUNT(t)
        FROM Ticket t
        WHERE
        (
            (:userRole = 'ADMIN')
            OR
            (:userRole = 'EMPLOYEE' AND t.createdBy.id = :userId)
            OR
            (:userRole = 'SUPPORT_AGENT' AND t.assignedTo.id = :userId)
        )
        GROUP BY FUNCTION('DATE', t.createdAt)
        ORDER BY FUNCTION('DATE', t.createdAt) ASC
        """)
    List<Object[]> countTicketsCreatedPerDayForUser(
            @Param("userId") Long userId,
            @Param("userRole") String userRole
    );
}
