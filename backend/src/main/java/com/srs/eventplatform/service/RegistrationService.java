package com.srs.eventplatform.service;

import com.srs.eventplatform.dto.RegistrationResponse;
import com.srs.eventplatform.model.*;
import com.srs.eventplatform.repository.EventRepository;
import com.srs.eventplatform.repository.RegistrationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class RegistrationService {

    private final RegistrationRepository registrationRepository;
    private final EventRepository eventRepository;

    @Transactional
    public RegistrationResponse register(Long eventId, User user) {
        if (user == null || user.getRole() != Role.ATTENDEE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only attendees can register for events");
        }

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));

        if (event.getStatus() != EventStatus.PUBLISHED) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Registration is only allowed for published events"
            );
        }

        long activeCount = registrationRepository.countByEventAndStatus(event, RegistrationStatus.REGISTERED);
        if (activeCount >= event.getMaxAttendees()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Registration is currently full");
        }

        Optional<Registration> existingOpt = registrationRepository.findByUserAndEvent(user, event);
        if (existingOpt.isPresent()) {
            Registration existing = existingOpt.get();
            if (existing.getStatus() == RegistrationStatus.REGISTERED) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Already registered for this event");
            }
            existing.setStatus(RegistrationStatus.REGISTERED);
            existing.setRegistrationDate(LocalDateTime.now());
            return toResponse(registrationRepository.save(existing));
        }

        Registration registration = Registration.builder()
                .user(user)
                .event(event)
                .registrationDate(LocalDateTime.now())
                .status(RegistrationStatus.REGISTERED)
                .build();

        return toResponse(registrationRepository.save(registration));
    }

    @Transactional
    public RegistrationResponse cancelRegistration(Long eventId, User user) {
        if (user == null || user.getRole() != Role.ATTENDEE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only attendees can cancel registrations");
        }

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));

        Registration registration = registrationRepository.findByUserAndEvent(user, event)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration not found"));

        if (registration.getStatus() == RegistrationStatus.CANCELLED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Registration is already cancelled");
        }

        registration.setStatus(RegistrationStatus.CANCELLED);
        return toResponse(registrationRepository.save(registration));
    }

    public List<RegistrationResponse> getMyRegistrations(User user) {
        if (user == null || user.getRole() != Role.ATTENDEE) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only attendees have registrations");
        }

        return registrationRepository.findByUserOrderByRegistrationDateDesc(user)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<RegistrationResponse> getEventRegistrations(Long eventId, User user) {
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Event not found"));

        boolean isOwner = event.getOrganizer().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == Role.ADMIN;

        if (!isOwner && !isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You do not have permission to view registrations for this event");
        }

        return registrationRepository.findByEventOrderByRegistrationDateDesc(event)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private RegistrationResponse toResponse(Registration registration) {
        Event event = registration.getEvent();
        User attendee = registration.getUser();

        return RegistrationResponse.builder()
                .id(registration.getId())
                .eventId(event.getId())
                .eventTitle(event.getTitle())
                .eventType(event.getEventType())
                .startDate(event.getStartDate())
                .endDate(event.getEndDate())
                .registrationDate(registration.getRegistrationDate())
                .status(registration.getStatus())
                .attendee(RegistrationResponse.AttendeeSummary.builder()
                        .id(attendee.getId())
                        .firstName(attendee.getFirstName())
                        .lastName(attendee.getLastName())
                        .email(attendee.getEmail())
                        .build())
                .build();
    }
}
