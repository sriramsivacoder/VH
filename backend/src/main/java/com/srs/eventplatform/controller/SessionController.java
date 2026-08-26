package com.srs.eventplatform.controller;

import com.srs.eventplatform.dto.SessionRequest;
import com.srs.eventplatform.dto.SessionResponse;
import com.srs.eventplatform.dto.SessionStatusUpdateRequest;
import com.srs.eventplatform.model.User;
import com.srs.eventplatform.service.SessionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class SessionController {

    private final SessionService sessionService;

    @PostMapping("/api/events/{eventId}/sessions")
    @PreAuthorize("hasRole('ORGANIZER') or hasRole('ADMIN')")
    public ResponseEntity<SessionResponse> createSession(
            @PathVariable Long eventId,
            @Valid @RequestBody SessionRequest request,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(sessionService.createSession(eventId, request, user));
    }

    @GetMapping("/api/events/{eventId}/sessions")
    public ResponseEntity<List<SessionResponse>> getSessionsByEvent(
            @PathVariable Long eventId) {

        return ResponseEntity.ok(sessionService.getSessionsByEvent(eventId));
    }

    @GetMapping("/api/sessions/{sessionId}")
    public ResponseEntity<SessionResponse> getSessionById(
            @PathVariable Long sessionId) {

        return ResponseEntity.ok(sessionService.getSessionById(sessionId));
    }

    @PutMapping("/api/sessions/{sessionId}")
    @PreAuthorize("hasRole('ORGANIZER') or hasRole('ADMIN')")
    public ResponseEntity<SessionResponse> updateSession(
            @PathVariable Long sessionId,
            @Valid @RequestBody SessionRequest request,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(sessionService.updateSession(sessionId, request, user));
    }

    @DeleteMapping("/api/sessions/{sessionId}")
    @PreAuthorize("hasRole('ORGANIZER') or hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteSession(
            @PathVariable Long sessionId,
            @AuthenticationPrincipal User user) {

        sessionService.deleteSession(sessionId, user);
        return ResponseEntity.ok(Map.of("message", "Session deleted successfully"));
    }

    @PatchMapping("/api/sessions/{sessionId}/status")
    @PreAuthorize("hasRole('ORGANIZER') or hasRole('ADMIN')")
    public ResponseEntity<SessionResponse> updateSessionStatus(
            @PathVariable Long sessionId,
            @Valid @RequestBody SessionStatusUpdateRequest request,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(sessionService.updateSessionStatus(sessionId, request.getStatus(), user));
    }
}
