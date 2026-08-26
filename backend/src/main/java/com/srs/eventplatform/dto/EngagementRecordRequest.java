package com.srs.eventplatform.dto;

import com.srs.eventplatform.model.EngagementType;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EngagementRecordRequest {

    @NotNull(message = "Event ID is required")
    private Long eventId;

    private Long sessionId;

    @NotNull(message = "Engagement type is required")
    private EngagementType engagementType;

    private Integer durationSeconds;
}
