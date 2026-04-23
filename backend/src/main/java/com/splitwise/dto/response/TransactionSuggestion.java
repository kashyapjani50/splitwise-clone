package com.splitwise.dto.response;

import lombok.*;
import java.math.BigDecimal;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class TransactionSuggestion {
    private UserResponse from;
    private UserResponse to;
    private BigDecimal amount;
}
