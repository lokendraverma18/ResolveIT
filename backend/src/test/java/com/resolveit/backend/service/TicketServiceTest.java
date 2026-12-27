package com.resolveit.backend.service;

import com.resolveit.backend.dto.TicketActivityResponse;
import com.resolveit.backend.dto.TicketAssignRequest;
import com.resolveit.backend.dto.TicketResponse;
import com.resolveit.backend.dto.TicketStatusUpdateRequest;
import com.resolveit.backend.entity.Ticket;
import com.resolveit.backend.entity.TicketActivity;
import com.resolveit.backend.entity.User;
import com.resolveit.backend.enums.TicketCategory;
import com.resolveit.backend.enums.TicketPriority;
import com.resolveit.backend.enums.TicketStatus;
import com.resolveit.backend.enums.UserRole;
import com.resolveit.backend.repository.TicketActivityRepository;
import com.resolveit.backend.repository.TicketCommentRepository;
import com.resolveit.backend.repository.TicketRepository;
import com.resolveit.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class TicketServiceTest {

    @Mock
    private TicketRepository ticketRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private TicketCommentRepository ticketCommentRepository;

    @Mock
    private TicketActivityRepository ticketActivityRepository;

    @InjectMocks
    private TicketService ticketService;

    private User createTestUser(Long id, String name,UserRole role, boolean active){
        User user = new User();
        ReflectionTestUtils.setField(user, "id", id);
        user.setFullName(name);
        user.setEmail(name.toLowerCase().replace(" ","") + "@resolveit.com");
        user.setRole(role);
        user.setActive(active);
        return user;
    }

    private Ticket createTestTicket(Long id, TicketStatus status, User creator){
        Ticket ticket = new Ticket();
        ReflectionTestUtils.setField(ticket, "id", id);
        ticket.setTitle("VPN not connecting");
        ticket.setDescription("Cannot connect from home");
        ticket.setCategory(TicketCategory.NETWORK);
        ticket.setPriority(TicketPriority.HIGH);
        ticket.setStatus(status);
        ticket.setCreatedBy(creator);
        return ticket;
    }

    @Test
    void updateTicketStatus_shouldSucceed_forValidTransition() {
        // Arrange
        User employee = createTestUser(1L, "Emp One", UserRole.EMPLOYEE, true);
        User agent = createTestUser(2L, "Agent One", UserRole.SUPPORT_AGENT, true);
        Ticket ticket = createTestTicket(10L, TicketStatus.OPEN, employee);

        TicketStatusUpdateRequest request = new TicketStatusUpdateRequest();
        request.setStatus(TicketStatus.IN_PROGRESS);

        when(ticketRepository.findById(10L)).thenReturn(Optional.of(ticket));
        when(ticketRepository.save(any(Ticket.class))).thenAnswer(inv -> inv.getArgument(0));

        // Act
        TicketResponse response = ticketService.updateTicketStatus(10L, request, agent);

        // Assert
        assertEquals(TicketStatus.IN_PROGRESS, response.getStatus());
        verify(ticketRepository, times(1)).save(ticket);
        verify(ticketActivityRepository, times(1)).save(any(TicketActivity.class));
    }

    @Test
    void updateTicketStatus_shouldThrowBadRequest_whenReopeningClosedTicket(){
        // Arrange
        User employee = createTestUser(1L, "Emp One", UserRole.EMPLOYEE, true);
        User admin = createTestUser(3L, "Admin One", UserRole.ADMIN, true);
        Ticket closedTicket = createTestTicket(11L, TicketStatus.CLOSED, employee);

        TicketStatusUpdateRequest request = new TicketStatusUpdateRequest();
        request.setStatus(TicketStatus.OPEN);

        when(ticketRepository.findById(11L)).thenReturn(Optional.of(closedTicket));

        // Act & Assert
        ResponseStatusException ex = assertThrows(
                ResponseStatusException.class,
                () -> ticketService.updateTicketStatus(11L, request, admin)
        );
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        verify(ticketRepository, never()).save(any(Ticket.class));
    }

    @Test
    void assignTicket_shouldThrowBadRequest_whenTargetUserIsNotSupportAgent(){
        // Arrange
        User employee = createTestUser(1L, "Emp One", UserRole.EMPLOYEE, true);
        User admin = createTestUser(3L, "Admin One", UserRole.ADMIN, true);
        Ticket ticket = createTestTicket(12L, TicketStatus.OPEN, employee);

        TicketAssignRequest request = new TicketAssignRequest();
        request.setAgentId(1L);

        when(ticketRepository.findById(12L)).thenReturn(Optional.of(ticket));
        when(userRepository.findById(1L)).thenReturn(Optional.of(employee));

        // Act && Assert
        ResponseStatusException ex =assertThrows(
                ResponseStatusException.class,
                () -> ticketService.assignTicket(12L, request, admin)
        );
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatusCode());
        verify(ticketRepository, never()).save(any(Ticket.class));
    }

}
