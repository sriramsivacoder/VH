package com.srs.eventplatform.dto;

import com.srs.eventplatform.model.QuestionStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class QuestionResponse {
    private Long id;
    private Long sessionId;
    private String questionText;
    private Long userId;
    private String userName;
    private QuestionStatus status;
    private LocalDateTime createdAt;
}
