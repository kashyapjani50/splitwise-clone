package com.splitwise.dto.response;

import lombok.*;
import java.math.BigDecimal;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class MonthlyTrendResponse {
    private String month; // "2024-01"
    private BigDecimal amount;
    private Integer expenseCount;
}
