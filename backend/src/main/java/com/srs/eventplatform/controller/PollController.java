package com.srs.eventplatform.controller;

import com.srs.eventplatform.dto.*;
import com.srs.eventplatform.model.User;
import com.srs.eventplatform.service.PollService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class PollController {

    private final PollService pollService;

    @PostMapping("/api/sessions/{sessionId}/polls")
    @PreAuthorize("hasRole('ORGANIZER') or hasRole('ADMIN')")
    public ResponseEntity<PollResponse> createPoll(
            @PathVariable Long sessionId,
            @Valid @RequestBody PollCreateRequest request,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(pollService.createPoll(sessionId, request, user));
    }

    @GetMapping("/api/sessions/{sessionId}/polls")
    public ResponseEntity<List<PollResponse>> getSessionPolls(
            @PathVariable Long sessionId,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(pollService.getSessionPolls(sessionId, user));
    }

    @PostMapping("/api/polls/{pollId}/vote")
    public ResponseEntity<PollResultResponse> vote(
            @PathVariable Long pollId,
            @Valid @RequestBody PollVoteRequest request,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(pollService.vote(pollId, request, user));
    }

    @GetMapping("/api/polls/{pollId}/results")
    public ResponseEntity<PollResultResponse> getPollResults(
            @PathVariable Long pollId,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(pollService.getPollResults(pollId, user));
    }

    @PatchMapping("/api/polls/{pollId}/close")
    @PreAuthorize("hasRole('ORGANIZER') or hasRole('ADMIN')")
    public ResponseEntity<PollResponse> closePoll(
            @PathVariable Long pollId,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(pollService.closePoll(pollId, user));
    }
}
