package com.srs.eventplatform.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EventAnalyticsResponse {
    private Long eventId;
    private String eventTitle;
    private long totalRegistrations;
    private long totalSessions;
    private long totalPolls;
    private long totalPollVotes;
    private long totalQuestions;
    private long totalNetworkingRequests;
    private long uniqueParticipants;
    private List<SessionAnalyticsResponse> sessionBreakdown;
}
