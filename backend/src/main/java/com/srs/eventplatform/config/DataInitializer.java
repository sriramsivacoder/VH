package com.srs.eventplatform.config;

import com.srs.eventplatform.model.Role;
import com.srs.eventplatform.model.User;
import com.srs.eventplatform.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    public CommandLineRunner seedAdminUser() {
        return args -> {
            String adminEmail = "admin@eventplatform.com";

            if (!userRepository.existsByEmail(adminEmail)) {
                User adminUser = User.builder()
                        .firstName("Admin")
                        .lastName("User")
                        .email(adminEmail)
                        .password(passwordEncoder.encode("Admin@1234"))
                        .role(Role.ADMIN)
                        .build();

                userRepository.save(adminUser);
            }
        };
    }
}
