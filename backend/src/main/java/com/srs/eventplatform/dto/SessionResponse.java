package com.srs.eventplatform.dto;

import com.srs.eventplatform.model.SessionStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SessionResponse {

    private Long id;
    private Long eventId;
    private String eventTitle;
    private String title;
    private String description;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private String speakerName;
    private SessionStatus status;
    private LocalDateTime createdAt;
}
