package com.srs.eventplatform.controller;

import com.srs.eventplatform.dto.AttendeeDirectoryResponse;
import com.srs.eventplatform.dto.ConnectionRequest;
import com.srs.eventplatform.dto.ConnectionResponse;
import com.srs.eventplatform.model.User;
import com.srs.eventplatform.service.NetworkingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/networking")
@RequiredArgsConstructor
public class NetworkingController {

    private final NetworkingService networkingService;

    @GetMapping("/attendees")
    public ResponseEntity<List<AttendeeDirectoryResponse>> getAttendeeDirectory(
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(networkingService.getAttendeeDirectory(user));
    }

    @PostMapping("/connect")
    public ResponseEntity<ConnectionResponse> sendConnectionRequest(
            @Valid @RequestBody ConnectionRequest request,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(networkingService.sendConnectionRequest(request, user));
    }

    @GetMapping("/connections")
    public ResponseEntity<List<ConnectionResponse>> getMyConnections(
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(networkingService.getMyConnections(user));
    }

    @GetMapping("/requests")
    public ResponseEntity<List<ConnectionResponse>> getPendingRequests(
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(networkingService.getPendingRequests(user));
    }

    @PatchMapping("/connections/{id}/accept")
    public ResponseEntity<ConnectionResponse> acceptConnection(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(networkingService.acceptConnection(id, user));
    }

    @PatchMapping("/connections/{id}/decline")
    public ResponseEntity<ConnectionResponse> declineConnection(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.ok(networkingService.declineConnection(id, user));
    }
}
