package com.splitwise.service;

import com.splitwise.dto.request.AddExpenseRequest;
import com.splitwise.entity.Expense;
import com.splitwise.entity.ExpenseSplit;
import com.splitwise.entity.User;
import com.splitwise.exception.BadRequestException;
import com.splitwise.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
@RequiredArgsConstructor
public class SplitCalculatorService {

    private final UserRepository userRepository;

    public List<ExpenseSplit> calculateSplits(AddExpenseRequest request, Expense expense) {
        return switch (request.getSplitType()) {
            case EQUAL -> calculateEqualSplit(request, expense);
            case UNEQUAL -> calculateUnequalSplit(request, expense);
            case PERCENTAGE -> calculatePercentageSplit(request, expense);
        };
    }

    private List<ExpenseSplit> calculateEqualSplit(AddExpenseRequest request, Expense expense) {
        List<Long> userIds = request.getSplitUserIds();
        if (userIds == null || userIds.isEmpty()) {
            throw new BadRequestException("At least one user required for equal split");
        }

        BigDecimal total = expense.getTotalAmount();
        int n = userIds.size();
        BigDecimal share = total.divide(BigDecimal.valueOf(n), 2, RoundingMode.HALF_DOWN);
        BigDecimal remainder = total.subtract(share.multiply(BigDecimal.valueOf(n)));

        List<ExpenseSplit> splits = new ArrayList<>();
        for (int i = 0; i < userIds.size(); i++) {
            User user = findUser(userIds.get(i));
            BigDecimal amount = (i == 0) ? share.add(remainder) : share;
            splits.add(ExpenseSplit.builder().expense(expense).user(user).amount(amount).build());
        }
        return splits;
    }

    private List<ExpenseSplit> calculateUnequalSplit(AddExpenseRequest request, Expense expense) {
        Map<Long, BigDecimal> unequalSplits = request.getUnequalSplits();
        if (unequalSplits == null || unequalSplits.isEmpty()) {
            throw new BadRequestException("Split amounts are required for unequal split");
        }

        BigDecimal totalSplit = unequalSplits.values().stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        if (totalSplit.compareTo(expense.getTotalAmount()) != 0) {
            throw new BadRequestException(
                    "Split amounts (" + totalSplit + ") must sum to total (" + expense.getTotalAmount() + ")");
        }

        List<ExpenseSplit> splits = new ArrayList<>();
        for (Map.Entry<Long, BigDecimal> e : unequalSplits.entrySet()) {
            splits.add(ExpenseSplit.builder()
                    .expense(expense).user(findUser(e.getKey()))
                    .amount(e.getValue().setScale(2, RoundingMode.HALF_UP)).build());
        }
        return splits;
    }

    private List<ExpenseSplit> calculatePercentageSplit(AddExpenseRequest request, Expense expense) {
        Map<Long, BigDecimal> percentageSplits = request.getPercentageSplits();
        if (percentageSplits == null || percentageSplits.isEmpty()) {
            throw new BadRequestException("Percentage splits are required");
        }

        BigDecimal totalPct = percentageSplits.values().stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        if (totalPct.compareTo(new BigDecimal("100")) != 0) {
            throw new BadRequestException("Percentages must sum to 100. Got: " + totalPct);
        }

        BigDecimal total = expense.getTotalAmount();
        BigDecimal allocated = BigDecimal.ZERO;
        List<Map.Entry<Long, BigDecimal>> entries = new ArrayList<>(percentageSplits.entrySet());
        List<ExpenseSplit> splits = new ArrayList<>();

        for (int i = 0; i < entries.size(); i++) {
            Map.Entry<Long, BigDecimal> e = entries.get(i);
            BigDecimal amount = (i == entries.size() - 1)
                    ? total.subtract(allocated)
                    : total.multiply(e.getValue()).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_DOWN);
            allocated = allocated.add(amount);
            splits.add(ExpenseSplit.builder()
                    .expense(expense).user(findUser(e.getKey()))
                    .amount(amount).percentage(e.getValue()).build());
        }
        return splits;
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new BadRequestException("User not found: " + userId));
    }
}
