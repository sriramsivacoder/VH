package com.srs.eventplatform.service;

import com.srs.eventplatform.dto.AttendeeDirectoryResponse;
import com.srs.eventplatform.dto.ConnectionRequest;
import com.srs.eventplatform.dto.ConnectionResponse;
import com.srs.eventplatform.model.*;
import com.srs.eventplatform.repository.EngagementAnalyticsRepository;
import com.srs.eventplatform.repository.EventRepository;
import com.srs.eventplatform.repository.NetworkingConnectionRepository;
import com.srs.eventplatform.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NetworkingService {

    private final NetworkingConnectionRepository connectionRepository;
    private final UserRepository userRepository;
    private final EventRepository eventRepository;
    private final EngagementAnalyticsRepository analyticsRepository;

    public List<AttendeeDirectoryResponse> getAttendeeDirectory(User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        return userRepository.findAll().stream()
                .filter(u -> !u.getId().equals(currentUser.getId()))
                .map(u -> AttendeeDirectoryResponse.builder()
                        .id(u.getId())
                        .firstName(u.getFirstName())
                        .lastName(u.getLastName())
                        .role(u.getRole())
                        .email(u.getEmail())
                        .build())
                .toList();
    }

    @Transactional
    public ConnectionResponse sendConnectionRequest(ConnectionRequest request, User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        if (request.getRecipientId() == null || request.getEventId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Recipient ID and Event ID are required");
        }

        if (currentUser.getId().equals(request.getRecipientId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot send a connection request to yourself");
        }

        User recipient = userRepository.findById(request.getRecipientId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Recipient user not found"));

        Event event = eventRepository.findById(request.getEventId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));

        var existing = connectionRepository.findActiveConnectionBetweenUsers(currentUser, recipient, event);
        if (existing.isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A pending or accepted connection already exists with this user for this event");
        }

        ConnectionType type = request.getConnectionType() != null
                ? request.getConnectionType()
                : ConnectionType.CONTACT_REQUEST;

        NetworkingConnection connection = NetworkingConnection.builder()
                .event(event)
                .requester(currentUser)
                .recipient(recipient)
                .status(ConnectionStatus.PENDING)
                .connectionType(type)
                .message(request.getMessage() != null ? request.getMessage().trim() : null)
                .createdAt(LocalDateTime.now())
                .build();

        NetworkingConnection saved = connectionRepository.save(connection);

        EngagementAnalytics analytics = EngagementAnalytics.builder()
                .event(event)
                .user(currentUser)
                .engagementType(EngagementType.NETWORKING_REQUEST)
                .timestamp(LocalDateTime.now())
                .build();
        analyticsRepository.save(analytics);

        return toConnectionResponse(saved, currentUser);
    }

    public List<ConnectionResponse> getMyConnections(User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        return connectionRepository.findByUserInvolved(currentUser).stream()
                .map(c -> toConnectionResponse(c, currentUser))
                .toList();
    }

    public List<ConnectionResponse> getPendingRequests(User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        return connectionRepository.findByRecipientAndStatusOrderByCreatedAtDesc(currentUser, ConnectionStatus.PENDING).stream()
                .map(c -> toConnectionResponse(c, currentUser))
                .toList();
    }

    @Transactional
    public ConnectionResponse acceptConnection(Long connectionId, User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        NetworkingConnection connection = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Connection request not found"));

        boolean isRecipient = connection.getRecipient().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser.getRole() == Role.ADMIN;
        if (!isRecipient && !isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the recipient can accept this connection request");
        }

        if (connection.getStatus() != ConnectionStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only pending requests can be accepted");
        }

        connection.setStatus(ConnectionStatus.ACCEPTED);
        return toConnectionResponse(connectionRepository.save(connection), currentUser);
    }

    @Transactional
    public ConnectionResponse declineConnection(Long connectionId, User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        NetworkingConnection connection = connectionRepository.findById(connectionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Connection request not found"));

        boolean isRecipient = connection.getRecipient().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser.getRole() == Role.ADMIN;
        if (!isRecipient && !isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the recipient can decline this connection request");
        }

        if (connection.getStatus() != ConnectionStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only pending requests can be declined");
        }

        connection.setStatus(ConnectionStatus.DECLINED);
        return toConnectionResponse(connectionRepository.save(connection), currentUser);
    }

    private ConnectionResponse toConnectionResponse(NetworkingConnection connection, User currentUser) {
        boolean isRequester = currentUser != null && connection.getRequester().getId().equals(currentUser.getId());
        User other = isRequester ? connection.getRecipient() : connection.getRequester();

        ConnectionResponse.UserSummary requesterSummary = ConnectionResponse.UserSummary.builder()
                .id(connection.getRequester().getId())
                .firstName(connection.getRequester().getFirstName())
                .lastName(connection.getRequester().getLastName())
                .role(connection.getRequester().getRole())
                .email(connection.getRequester().getEmail())
                .build();

        ConnectionResponse.UserSummary recipientSummary = ConnectionResponse.UserSummary.builder()
                .id(connection.getRecipient().getId())
                .firstName(connection.getRecipient().getFirstName())
                .lastName(connection.getRecipient().getLastName())
                .role(connection.getRecipient().getRole())
                .email(connection.getRecipient().getEmail())
                .build();

        ConnectionResponse.UserSummary otherSummary = ConnectionResponse.UserSummary.builder()
                .id(other.getId())
                .firstName(other.getFirstName())
                .lastName(other.getLastName())
                .role(other.getRole())
                .email(other.getEmail())
                .build();

        return ConnectionResponse.builder()
                .id(connection.getId())
                .eventId(connection.getEvent().getId())
                .eventTitle(connection.getEvent().getTitle())
                .status(connection.getStatus())
                .connectionType(connection.getConnectionType())
                .message(connection.getMessage())
                .createdAt(connection.getCreatedAt())
                .requester(requesterSummary)
                .recipient(recipientSummary)
                .otherUser(otherSummary)
                .isRequester(isRequester)
                .build();
    }
}
