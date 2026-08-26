package com.srs.eventplatform.controller;

import com.srs.eventplatform.dto.RegistrationResponse;
import com.srs.eventplatform.model.User;
import com.srs.eventplatform.service.RegistrationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class RegistrationController {

    private final RegistrationService registrationService;

    @PostMapping("/api/events/{eventId}/register")
    @PreAuthorize("hasRole('ATTENDEE')")
    public ResponseEntity<RegistrationResponse> register(
            @PathVariable Long eventId,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(registrationService.register(eventId, user));
    }

    @DeleteMapping("/api/events/{eventId}/register")
    @PreAuthorize("hasRole('ATTENDEE')")
    public ResponseEntity<RegistrationResponse> cancelRegistration(
            @PathVariable Long eventId,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(registrationService.cancelRegistration(eventId, user));
    }

    @GetMapping("/api/users/me/registrations")
    @PreAuthorize("hasRole('ATTENDEE')")
    public ResponseEntity<List<RegistrationResponse>> getMyRegistrations(
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(registrationService.getMyRegistrations(user));
    }

    @GetMapping("/api/events/{eventId}/registrations")
    @PreAuthorize("hasRole('ORGANIZER') or hasRole('ADMIN')")
    public ResponseEntity<List<RegistrationResponse>> getEventRegistrations(
            @PathVariable Long eventId,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(registrationService.getEventRegistrations(eventId, user));
    }
}
