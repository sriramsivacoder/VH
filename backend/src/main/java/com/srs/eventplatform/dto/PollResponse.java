package com.srs.eventplatform.dto;

import com.srs.eventplatform.model.PollStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PollResponse {
    private Long id;
    private Long sessionId;
    private String question;
    private PollStatus status;
    private LocalDateTime createdAt;
    private List<PollOptionResponse> options;
    private Boolean hasVoted;
    private Long userVotedOptionId;
}
