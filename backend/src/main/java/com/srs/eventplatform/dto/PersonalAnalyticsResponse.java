package com.srs.eventplatform.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PersonalAnalyticsResponse {
    private Long userId;
    private long eventsRegistered;
    private long sessionsViewed;
    private long pollVotes;
    private long questionsSubmitted;
    private long connectionsMade;
}
