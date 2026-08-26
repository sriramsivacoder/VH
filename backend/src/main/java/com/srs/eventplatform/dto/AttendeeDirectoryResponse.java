package com.srs.eventplatform.dto;

import com.srs.eventplatform.model.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AttendeeDirectoryResponse {
    private Long id;
    private String firstName;
    private String lastName;
    private Role role;
    private String email;
}
