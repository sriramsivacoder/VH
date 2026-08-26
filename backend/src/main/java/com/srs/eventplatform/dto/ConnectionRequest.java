package com.srs.eventplatform.dto;

import com.srs.eventplatform.model.ConnectionType;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConnectionRequest {

    @NotNull(message = "Recipient ID is required")
    private Long recipientId;

    @NotNull(message = "Event ID is required")
    private Long eventId;

    private String message;

    private ConnectionType connectionType;
}
