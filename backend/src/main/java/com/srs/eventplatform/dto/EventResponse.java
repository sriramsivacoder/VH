package com.srs.eventplatform.dto;

import com.srs.eventplatform.model.EventStatus;
import com.srs.eventplatform.model.EventType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EventResponse {

    private Long id;
    private String title;
    private String description;
    private EventType eventType;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private EventStatus status;
    private Integer maxAttendees;
    private Integer registeredCount;
    private Integer availableSeats;
    private Boolean isRegistered;
    private OrganizerSummary organizer;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrganizerSummary {
        private Long id;
        private String firstName;
        private String lastName;
        private String email;
    }
}
