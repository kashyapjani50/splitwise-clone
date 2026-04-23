package com.splitwise.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class SettlePaymentRequest {
    @NotNull(message = "Payee ID is required")
    private Long payeeId;

    @NotNull(message = "Group ID is required")
    private Long groupId;

    @NotNull @Positive
    private BigDecimal amount;

    private String notes;
}
