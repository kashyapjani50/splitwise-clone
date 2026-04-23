package com.splitwise.dto.request;

import com.splitwise.entity.enums.ExpenseCategory;
import com.splitwise.entity.enums.SplitType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
public class AddExpenseRequest {

    @NotNull(message = "Group ID is required")
    private Long groupId;

    @NotBlank(message = "Description is required")
    private String description;

    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be positive")
    private BigDecimal totalAmount;

    @NotNull(message = "Paid by user ID is required")
    private Long paidById;

    private ExpenseCategory category = ExpenseCategory.OTHER;

    private SplitType splitType = SplitType.EQUAL;

    private Boolean isPrivate = false;

    private Boolean isRecurring = false;

    private String recurrenceRule;

    private String notes;

    // For EQUAL split — list of user IDs
    private List<Long> splitUserIds;

    // For UNEQUAL split — userId -> amount
    private Map<Long, BigDecimal> unequalSplits;

    // For PERCENTAGE split — userId -> percentage
    private Map<Long, BigDecimal> percentageSplits;
}
