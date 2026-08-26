package com.srs.eventplatform.dto;

import com.srs.eventplatform.model.ConnectionStatus;
import com.srs.eventplatform.model.ConnectionType;
import com.srs.eventplatform.model.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ConnectionResponse {
    private Long id;
    private Long eventId;
    private String eventTitle;
    private ConnectionStatus status;
    private ConnectionType connectionType;
    private String message;
    private LocalDateTime createdAt;
    private UserSummary otherUser;
    private UserSummary requester;
    private UserSummary recipient;
    private Boolean isRequester;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserSummary {
        private Long id;
        private String firstName;
        private String lastName;
        private Role role;
        private String email;
    }
}
