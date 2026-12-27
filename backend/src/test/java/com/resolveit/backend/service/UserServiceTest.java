package com.resolveit.backend.service;

import com.resolveit.backend.dto.UserRegistrationRequest;
import com.resolveit.backend.dto.UserResponse;
import com.resolveit.backend.entity.User;
import com.resolveit.backend.enums.UserRole;
import com.resolveit.backend.exception.EmailAlreadyExistsException;
import com.resolveit.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    @Test
    void registerUser_shouldSucceed_whenInputIsValid(){
        //Arrange
        UserRegistrationRequest request = new UserRegistrationRequest();
        request.setFullName(" John Doe ");
        request.setEmail("  JOHN@ResolveIT.com ");
        request.setPassword("SecurePass123!");

        when(userRepository.existsByEmail("john@resolveit.com")).thenReturn(false);
        when(passwordEncoder.encode("SecurePass123!")).thenReturn("hashed_password");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User saved = invocation.getArgument(0);
            ReflectionTestUtils.setField(saved,"id", 1L);
            return saved;
        });

        //Act
        UserResponse response = userService.registerUser(request);

        // Assert
        assertNotNull(response);
        assertEquals(1L, response.getId());
        assertEquals("John Doe", response.getFullName());
        assertEquals("john@resolveit.com", response.getEmail());
        assertEquals(UserRole.EMPLOYEE, response.getRole());
        assertTrue(response.isActive());

        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    void registerUser_shouldThrowException_whenEmailsAlready(){
        // Arrange
        UserRegistrationRequest request = new UserRegistrationRequest();
        request.setFullName("Jane Doe");
        request.setEmail("existing@resolveit.com");
        request.setPassword("SecurePass123!");

        when(userRepository.existsByEmail("existing@resolveit.com")).thenReturn(true);

        //Act & Assert
        assertThrows(EmailAlreadyExistsException.class, () -> userService.registerUser(request));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void registerUser_shouldThrowException_whenPasswordExceeds72Bytes() {
        // Arrange
        UserRegistrationRequest request = new UserRegistrationRequest();
        request.setFullName("Jane Doe");
        request.setEmail("jane@resolveit.com");
        request.setPassword("a".repeat(73));

        when(userRepository.existsByEmail("jane@resolveit.com")).thenReturn(false);

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> userService.registerUser(request));
        verify(userRepository, never()).save(any(User.class));
    }
}
