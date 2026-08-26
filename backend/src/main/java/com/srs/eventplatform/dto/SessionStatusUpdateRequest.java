package com.srs.eventplatform.dto;

import com.srs.eventplatform.model.SessionStatus;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SessionStatusUpdateRequest {

    @NotNull(message = "Status is required")
    private SessionStatus status;
}
