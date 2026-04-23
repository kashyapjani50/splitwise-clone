package com.splitwise.dto.response;

import com.splitwise.entity.enums.ExpenseCategory;
import com.splitwise.entity.enums.SplitType;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class ExpenseResponse {
    private Long id;
    private Long groupId;
    private String groupName;
    private UserResponse paidBy;
    private String description;
    private BigDecimal totalAmount;
    private ExpenseCategory category;
    private SplitType splitType;
    private Boolean isPrivate;
    private Boolean isRecurring;
    private String recurrenceRule;
    private String receiptUrl;
    private String notes;
    private List<SplitResponse> splits;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
