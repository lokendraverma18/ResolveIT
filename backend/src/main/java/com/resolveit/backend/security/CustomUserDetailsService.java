package com.resolveit.backend.security;

import com.resolveit.backend.entity.User;
import com.resolveit.backend.repository.UserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {
    private final UserRepository userRepository;

    public CustomUserDetailsService(UserRepository userRepository){
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email)
        throws UsernameNotFoundException{
        System.out.println("LOGIN EMAIL RECEIVED: " + email);
        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new UsernameNotFoundException(
                        "User not found with email: " + email
                )
                );

        System.out.println("USER FOUND: " + user.getEmail());
        return new CustomUserDetails(user);
    }
}
