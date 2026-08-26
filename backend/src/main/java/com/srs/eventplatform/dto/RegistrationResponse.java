package com.srs.eventplatform.dto;

import com.srs.eventplatform.model.EventType;
import com.srs.eventplatform.model.RegistrationStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RegistrationResponse {

    private Long id;
    private Long eventId;
    private String eventTitle;
    private EventType eventType;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private LocalDateTime registrationDate;
    private RegistrationStatus status;
    private AttendeeSummary attendee;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AttendeeSummary {
        private Long id;
        private String firstName;
        private String lastName;
        private String email;
    }
}
