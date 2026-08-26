package com.srs.eventplatform.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PollCreateRequest {

    @NotBlank(message = "Question cannot be blank")
    private String question;

    @NotEmpty(message = "Options are required")
    @Size(min = 2, message = "At least two options are required")
    private List<String> options;
}
