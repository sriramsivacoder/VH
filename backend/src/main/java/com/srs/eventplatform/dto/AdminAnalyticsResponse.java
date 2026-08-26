package com.srs.eventplatform.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminAnalyticsResponse {
    private long totalUsers;
    private long totalEvents;
    private long totalRegistrations;
    private long totalSessions;
    private long totalPolls;
    private long totalPollVotes;
    private long totalQuestions;
    private long totalConnections;
}
