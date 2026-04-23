package com.splitwise.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ParseTextRequest {
    @NotBlank(message = "Text input is required")
    private String text;
}
