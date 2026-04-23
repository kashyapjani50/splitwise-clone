package com.splitwise.dto.response;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AnalyticsSummaryResponse {
    private BigDecimal totalSpent;
    private BigDecimal totalOwed;
    private BigDecimal totalOwing;
    private Map<String, BigDecimal> categoryBreakdown;
    private List<MonthlyTrendResponse> monthlyTrends;
    private Map<Long, BigDecimal> perUserSpending;
}
