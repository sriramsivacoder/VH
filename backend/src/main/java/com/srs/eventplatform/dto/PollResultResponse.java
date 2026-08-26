package com.srs.eventplatform.dto;

import com.srs.eventplatform.model.PollStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PollResultResponse {
    private Long pollId;
    private String question;
    private PollStatus status;
    private long totalVotes;
    private List<OptionResult> options;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OptionResult {
        private Long optionId;
        private String optionText;
        private long voteCount;
        private double percentage;
    }
}
