package com.splitwise.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.util.Map;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class BalanceResponse {
    private Long userId;
    private String userName;
    private BigDecimal totalOwed;     // you owe others
    private BigDecimal totalOwing;    // others owe you
    private BigDecimal netBalance;    // positive = owed to you
    private Map<Long, BigDecimal> perUserBalance;
}
