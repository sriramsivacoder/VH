package com.srs.eventplatform.service;

import com.srs.eventplatform.dto.SessionRequest;
import com.srs.eventplatform.dto.SessionResponse;
import com.srs.eventplatform.model.Event;
import com.srs.eventplatform.model.Role;
import com.srs.eventplatform.model.Session;
import com.srs.eventplatform.model.SessionStatus;
import com.srs.eventplatform.model.User;
import com.srs.eventplatform.repository.EventRepository;
import com.srs.eventplatform.repository.SessionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SessionService {

    private final SessionRepository sessionRepository;
    private final EventRepository eventRepository;

    @Transactional
    public SessionResponse createSession(Long eventId, SessionRequest request, User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));

        verifyEventOwnership(event, currentUser);
        validateSessionTiming(request, event);

        Session session = Session.builder()
                .event(event)
                .title(request.getTitle())
                .description(request.getDescription())
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .speakerName(request.getSpeakerName())
                .status(SessionStatus.SCHEDULED)
                .build();

        return toResponse(sessionRepository.save(session));
    }

    public List<SessionResponse> getSessionsByEvent(Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));

        return sessionRepository.findByEventOrderByStartTimeAsc(event)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public SessionResponse getSessionById(Long sessionId) {
        Session session = findSessionOrThrow(sessionId);
        return toResponse(session);
    }

    @Transactional
    public SessionResponse updateSession(Long sessionId, SessionRequest request, User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        Session session = findSessionOrThrow(sessionId);
        verifyEventOwnership(session.getEvent(), currentUser);
        validateSessionTiming(request, session.getEvent());

        session.setTitle(request.getTitle());
        session.setDescription(request.getDescription());
        session.setStartTime(request.getStartTime());
        session.setEndTime(request.getEndTime());
        session.setSpeakerName(request.getSpeakerName());

        return toResponse(sessionRepository.save(session));
    }

    @Transactional
    public void deleteSession(Long sessionId, User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        Session session = findSessionOrThrow(sessionId);
        verifyEventOwnership(session.getEvent(), currentUser);
        sessionRepository.delete(session);
    }

    @Transactional
    public SessionResponse updateSessionStatus(Long sessionId, SessionStatus status, User currentUser) {
        if (currentUser == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        Session session = findSessionOrThrow(sessionId);
        verifyEventOwnership(session.getEvent(), currentUser);

        session.setStatus(status);
        return toResponse(sessionRepository.save(session));
    }

    private Session findSessionOrThrow(Long id) {
        return sessionRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Session not found"));
    }

    private void verifyEventOwnership(Event event, User currentUser) {
        boolean isOwner = event.getOrganizer().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser.getRole() == Role.ADMIN;
        if (!isOwner && !isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not have permission to manage sessions for this event");
        }
    }

    private void validateSessionTiming(SessionRequest request, Event event) {
        if (request.getStartTime() == null || request.getEndTime() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Start time and end time are required");
        }

        if (!request.getStartTime().isBefore(request.getEndTime())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Start time must be before end time");
        }

        if (event.getStartDate() != null && event.getEndDate() != null) {
            if (request.getStartTime().isBefore(event.getStartDate()) || request.getEndTime().isAfter(event.getEndDate())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Session time must be within the event schedule");
            }
        }
    }

    private SessionResponse toResponse(Session session) {
        return SessionResponse.builder()
                .id(session.getId())
                .eventId(session.getEvent().getId())
                .eventTitle(session.getEvent().getTitle())
                .title(session.getTitle())
                .description(session.getDescription())
                .startTime(session.getStartTime())
                .endTime(session.getEndTime())
                .speakerName(session.getSpeakerName())
                .status(session.getStatus())
                .createdAt(session.getCreatedAt())
                .build();
    }
}
