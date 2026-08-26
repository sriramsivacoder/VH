package com.srs.eventplatform.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SessionAnalyticsResponse {
    private Long sessionId;
    private String sessionTitle;
    private long sessionViews;
    private long sessionJoins;
    private long pollVotes;
    private long questions;
    private long uniqueParticipants;
}
