package com.srs.eventplatform.controller;

import com.srs.eventplatform.dto.*;
import com.srs.eventplatform.model.User;
import com.srs.eventplatform.service.AnalyticsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/api/events/{eventId}/analytics")
    @PreAuthorize("hasRole('ORGANIZER') or hasRole('ADMIN')")
    public ResponseEntity<EventAnalyticsResponse> getEventAnalytics(
            @PathVariable Long eventId,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(analyticsService.getEventAnalytics(eventId, user));
    }

    @GetMapping("/api/sessions/{sessionId}/analytics")
    @PreAuthorize("hasRole('ORGANIZER') or hasRole('ADMIN')")
    public ResponseEntity<SessionAnalyticsResponse> getSessionAnalytics(
            @PathVariable Long sessionId,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(analyticsService.getSessionAnalytics(sessionId, user));
    }

    @GetMapping("/api/analytics/me")
    public ResponseEntity<PersonalAnalyticsResponse> getMyAnalytics(
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(analyticsService.getMyAnalytics(user));
    }

    @GetMapping("/api/admin/analytics")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminAnalyticsResponse> getAdminAnalytics(
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(analyticsService.getAdminAnalytics(user));
    }

    @PostMapping("/api/analytics/record")
    public ResponseEntity<Map<String, String>> recordEngagement(
            @Valid @RequestBody EngagementRecordRequest request,
            @AuthenticationPrincipal User user) {

        analyticsService.recordEngagement(request, user);
        return ResponseEntity.ok(Map.of("message", "Engagement recorded"));
    }
}
