package com.splitwise.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class SettlementResponse {
    private List<TransactionSuggestion> suggestions;
    private Integer totalTransactionsRequired;
    private BigDecimal totalAmountToSettle;
}
