package com.splitwise.dto.response;

import lombok.*;
import java.math.BigDecimal;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SplitResponse {
    private Long id;
    private UserResponse user;
    private BigDecimal amount;
    private BigDecimal percentage;
    private Boolean isSettled;
}
