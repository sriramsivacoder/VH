package com.srs.eventplatform.service;

import com.srs.eventplatform.dto.EventRequest;
import com.srs.eventplatform.dto.EventResponse;
import com.srs.eventplatform.model.Event;
import com.srs.eventplatform.model.EventStatus;
import com.srs.eventplatform.model.Role;
import com.srs.eventplatform.model.RegistrationStatus;
import com.srs.eventplatform.model.User;
import com.srs.eventplatform.repository.EventRepository;
import com.srs.eventplatform.repository.RegistrationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EventService {

    private final EventRepository eventRepository;
    private final RegistrationRepository registrationRepository;

    public List<EventResponse> getPublishedEvents() {
        return eventRepository.findByStatus(EventStatus.PUBLISHED)
                .stream()
                .map(e -> toResponse(e, null))
                .toList();
    }

    public List<EventResponse> getMyEvents(User user) {
        if (user.getRole() == Role.ADMIN) {
            return eventRepository.findAll()
                    .stream()
                    .map(e -> toResponse(e, user))
                    .toList();
        }
        return eventRepository.findByOrganizer(user)
                .stream()
                .map(e -> toResponse(e, user))
                .toList();
    }

    public EventResponse getEventById(Long id, User currentUser) {
        Event event = findEventOrThrow(id);

        if (event.getStatus() == EventStatus.DRAFT) {
            if (currentUser == null) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found");
            }
            boolean isOwner = event.getOrganizer().getId().equals(currentUser.getId());
            boolean isAdmin = currentUser.getRole() == Role.ADMIN;
            if (!isOwner && !isAdmin) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found");
            }
        }

        return toResponse(event, currentUser);
    }

    public EventResponse createEvent(EventRequest request, User organizer) {
        validateDates(request);

        Event event = Event.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .eventType(request.getEventType())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .maxAttendees(request.getMaxAttendees())
                .organizer(organizer)
                .build();

        return toResponse(eventRepository.save(event), organizer);
    }

    public EventResponse updateEvent(Long id, EventRequest request, User currentUser) {
        Event event = findEventOrThrow(id);
        verifyOwnership(event, currentUser);
        validateDates(request);

        event.setTitle(request.getTitle());
        event.setDescription(request.getDescription());
        event.setEventType(request.getEventType());
        event.setStartDate(request.getStartDate());
        event.setEndDate(request.getEndDate());
        event.setMaxAttendees(request.getMaxAttendees());

        return toResponse(eventRepository.save(event), currentUser);
    }

    public void deleteEvent(Long id, User currentUser) {
        Event event = findEventOrThrow(id);
        verifyOwnership(event, currentUser);
        eventRepository.delete(event);
    }

    public EventResponse publishEvent(Long id, User currentUser) {
        Event event = findEventOrThrow(id);
        verifyOwnership(event, currentUser);

        if (event.getStatus() != EventStatus.DRAFT) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only DRAFT events can be published");
        }

        event.setStatus(EventStatus.PUBLISHED);
        return toResponse(eventRepository.save(event), currentUser);
    }

    private Event findEventOrThrow(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));
    }

    private void verifyOwnership(Event event, User currentUser) {
        boolean isOwner = event.getOrganizer().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser.getRole() == Role.ADMIN;
        if (!isOwner && !isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not have permission to modify this event");
        }
    }

    private void validateDates(EventRequest request) {
        if (request.getStartDate() != null && request.getEndDate() != null
                && !request.getStartDate().isBefore(request.getEndDate())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Start date must be before end date");
        }
    }

    private EventResponse toResponse(Event event, User currentUser) {
        User organizer = event.getOrganizer();
        int registeredCount = (int) registrationRepository.countByEventAndStatus(event, RegistrationStatus.REGISTERED);
        int availableSeats = Math.max(0, event.getMaxAttendees() - registeredCount);
        Boolean isRegistered = null;
        if (currentUser != null && currentUser.getRole() == Role.ATTENDEE) {
            isRegistered = registrationRepository.existsByUserAndEventAndStatus(
                    currentUser, event, RegistrationStatus.REGISTERED
            );
        }

        return EventResponse.builder()
                .id(event.getId())
                .title(event.getTitle())
                .description(event.getDescription())
                .eventType(event.getEventType())
                .startDate(event.getStartDate())
                .endDate(event.getEndDate())
                .status(event.getStatus())
                .maxAttendees(event.getMaxAttendees())
                .registeredCount(registeredCount)
                .availableSeats(availableSeats)
                .isRegistered(isRegistered)
                .organizer(EventResponse.OrganizerSummary.builder()
                        .id(organizer.getId())
                        .firstName(organizer.getFirstName())
                        .lastName(organizer.getLastName())
                        .email(organizer.getEmail())
                        .build())
                .createdAt(event.getCreatedAt())
                .updatedAt(event.getUpdatedAt())
                .build();
    }
}
