package com.resolveit.backend.controller;

import com.resolveit.backend.dto.UserRegistrationRequest;
import com.resolveit.backend.dto.UserResponse;
import com.resolveit.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.resolveit.backend.security.CustomUserDetails;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import com.resolveit.backend.dto.ProfileUpdateRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import java.util.List;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class  UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/count")
    public Map<String, Long> getTotalUsers() {

        long totalUsers = userService.getTotalUsers();

        return Map.of("totalUsers", totalUsers);
    }

    @PostMapping("/register")
    public ResponseEntity<UserResponse> registerUser(
            @Valid @RequestBody UserRegistrationRequest request){
        UserResponse response = userService.registerUser(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser(
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        UserResponse response = userService.getCurrentUser(userDetails.getUser());

        return ResponseEntity.ok(response);
    }

    @PutMapping("/me")
    public ResponseEntity<UserResponse> updateCurrentUser(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody ProfileUpdateRequest request) {

        UserResponse response = userService.updateCurrentUser(
                userDetails.getUser(),
                request
        );

        return ResponseEntity.ok(response);
    }

    @GetMapping("/agents")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserResponse>> getSupportAgents(){
        return ResponseEntity.ok(userService.getSupportAgents());
    }
}

