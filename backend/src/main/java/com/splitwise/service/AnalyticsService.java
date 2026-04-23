package com.splitwise.service;

import com.splitwise.dto.response.AnalyticsSummaryResponse;
import com.splitwise.dto.response.MonthlyTrendResponse;
import com.splitwise.entity.Expense;
import com.splitwise.entity.ExpenseSplit;
import com.splitwise.repository.ExpenseRepository;
import com.splitwise.repository.ExpenseSplitRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final ExpenseRepository expenseRepository;
    private final ExpenseSplitRepository expenseSplitRepository;

    public AnalyticsSummaryResponse getSummary(Long userId, Long groupId,
                                               LocalDateTime from, LocalDateTime to) {
        if (from == null) from = LocalDateTime.now().minusMonths(12);
        if (to == null)   to = LocalDateTime.now();

        List<Expense> expenses = groupId != null
                ? expenseRepository.findByGroupIdAndDateRange(groupId, from, to)
                : expenseRepository.findByUserIdAndDateRange(userId, from, to);

        // Total you paid
        BigDecimal totalSpent = expenses.stream()
                .filter(e -> e.getPaidBy().getId().equals(userId))
                .map(Expense::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Category breakdown (your share of each expense)
        Map<String, BigDecimal> categoryBreakdown = new LinkedHashMap<>();
        for (Expense expense : expenses) {
            expenseSplitRepository.findByExpenseId(expense.getId()).stream()
                .filter(s -> s.getUser().getId().equals(userId))
                .forEach(split -> categoryBreakdown.merge(
                        expense.getCategory().toString(), split.getAmount(), BigDecimal::add));
        }

        // Monthly trends
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM");
        Map<String, List<Expense>> byMonth = expenses.stream()
                .collect(Collectors.groupingBy(e -> e.getCreatedAt().format(fmt)));

        List<MonthlyTrendResponse> monthlyTrends = byMonth.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entry -> MonthlyTrendResponse.builder()
                        .month(entry.getKey())
                        .amount(entry.getValue().stream().map(Expense::getTotalAmount)
                                .reduce(BigDecimal.ZERO, BigDecimal::add))
                        .expenseCount(entry.getValue().size())
                        .build())
                .collect(Collectors.toList());

        return AnalyticsSummaryResponse.builder()
                .totalSpent(totalSpent)
                .totalOwed(BigDecimal.ZERO)
                .totalOwing(BigDecimal.ZERO)
                .categoryBreakdown(categoryBreakdown)
                .monthlyTrends(monthlyTrends)
                .perUserSpending(new HashMap<>())
                .build();
    }
}
