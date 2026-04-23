package com.splitwise.dto.response;

import com.splitwise.entity.enums.ExpenseCategory;
import lombok.*;
import java.math.BigDecimal;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ParsedExpenseResponse {
    private String description;
    private BigDecimal amount;
    private ExpenseCategory category;
    private String confidence;
    private String originalText;
}
