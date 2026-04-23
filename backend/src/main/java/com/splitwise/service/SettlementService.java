package com.splitwise.service;

import com.splitwise.dto.response.*;
import com.splitwise.entity.User;
import com.splitwise.repository.ExpenseRepository;
import com.splitwise.repository.ExpenseSplitRepository;
import com.splitwise.repository.GroupMemberRepository;
import com.splitwise.repository.PaymentRepository;
import com.splitwise.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

/**
 * Implements the Greedy Min-Transactions debt simplification algorithm.
 *
 * Algorithm:
 *  1. For each group member: netBalance = totalPaid - totalOwed
 *  2. Use two max-heaps (by absolute value) for creditors (+) and debtors (-)
 *  3. Greedily settle largest creditor against largest debtor each iteration
 *  4. Result: minimum number of transactions to clear all debts
 */
@Service
@RequiredArgsConstructor
public class SettlementService {

    private final GroupMemberRepository groupMemberRepository;
    private final ExpenseRepository expenseRepository;
    private final ExpenseSplitRepository expenseSplitRepository;
    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final UserService userService;

    public SettlementResponse getSettlementSuggestions(Long groupId) {
        List<Long> memberIds = groupMemberRepository.findByGroupId(groupId)
                .stream().map(m -> m.getUser().getId()).toList();

        Map<Long, BigDecimal> netBalances = new HashMap<>();

        for (Long memberId : memberIds) {
            // Total amount paid by this user for group expenses
            BigDecimal paid = expenseRepository.sumTotalPaidByUserInGroup(groupId, memberId);
            if (paid == null) paid = BigDecimal.ZERO;

            // Total this user's splits (what they owe, incl. their own share of expenses they paid)
            BigDecimal owed = expenseSplitRepository.sumUnsettledAmountByGroupAndUser(groupId, memberId);
            if (owed == null) owed = BigDecimal.ZERO;

            // Net: positive = others owe you, negative = you owe others
            netBalances.put(memberId, paid.subtract(owed));
        }

        // Factor in completed payments
        for (Long payerId : memberIds) {
            for (Long payeeId : memberIds) {
                if (!payerId.equals(payeeId)) {
                    BigDecimal completed = paymentRepository.sumCompletedPayments(payerId, payeeId, groupId);
                    if (completed != null && completed.compareTo(BigDecimal.ZERO) > 0) {
                        netBalances.merge(payerId, completed, BigDecimal::add);   // payer's debt reduced
                        netBalances.merge(payeeId, completed, BigDecimal::subtract); // payee's credit reduced
                    }
                }
            }
        }

        List<TransactionSuggestion> suggestions = computeMinTransactions(netBalances);
        BigDecimal total = suggestions.stream().map(TransactionSuggestion::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return SettlementResponse.builder()
                .suggestions(suggestions)
                .totalTransactionsRequired(suggestions.size())
                .totalAmountToSettle(total)
                .build();
    }

    private List<TransactionSuggestion> computeMinTransactions(Map<Long, BigDecimal> netBalances) {
        List<TransactionSuggestion> result = new ArrayList<>();
        final BigDecimal THRESHOLD = new BigDecimal("0.01");

        // creditors: positive balance, sorted largest first
        PriorityQueue<long[]> creditors = new PriorityQueue<>(
                (a, b) -> Long.compare(b[1], a[1]) // descending by balance (stored as paise)
        );
        // debtors: negative balance, sorted most-negative first
        PriorityQueue<long[]> debtors = new PriorityQueue<>(
                (a, b) -> Long.compare(a[1], b[1]) // ascending (most negative first)
        );

        for (Map.Entry<Long, BigDecimal> e : netBalances.entrySet()) {
            long balanceCents = e.getValue().multiply(BigDecimal.valueOf(100))
                    .setScale(0, RoundingMode.HALF_UP).longValue();
            if (balanceCents > 0) creditors.offer(new long[]{e.getKey(), balanceCents});
            else if (balanceCents < 0) debtors.offer(new long[]{e.getKey(), balanceCents});
        }

        while (!creditors.isEmpty() && !debtors.isEmpty()) {
            long[] creditor = creditors.poll();
            long[] debtor = debtors.poll();

            long settle = Math.min(creditor[1], -debtor[1]);
            BigDecimal amount = BigDecimal.valueOf(settle, 2);

            if (amount.compareTo(THRESHOLD) > 0) {
                User from = userRepository.findById(debtor[0]).orElse(null);
                User to   = userRepository.findById(creditor[0]).orElse(null);
                if (from != null && to != null) {
                    result.add(TransactionSuggestion.builder()
                            .from(userService.mapToResponse(from))
                            .to(userService.mapToResponse(to))
                            .amount(amount).build());
                }
            }

            long creditorRemaining = creditor[1] - settle;
            long debtorRemaining   = debtor[1] + settle;

            if (creditorRemaining > 0) creditors.offer(new long[]{creditor[0], creditorRemaining});
            if (debtorRemaining < 0)   debtors.offer(new long[]{debtor[0], debtorRemaining});
        }

        return result;
    }

    public BalanceResponse getUserBalanceInGroup(Long groupId, Long userId) {
        BigDecimal paid = expenseRepository.sumTotalPaidByUserInGroup(groupId, userId);
        if (paid == null) paid = BigDecimal.ZERO;

        BigDecimal owed = expenseSplitRepository.sumUnsettledAmountByGroupAndUser(groupId, userId);
        if (owed == null) owed = BigDecimal.ZERO;

        BigDecimal netBalance = paid.subtract(owed);
        BigDecimal totalOwed  = owed.compareTo(paid) > 0 ? owed.subtract(paid) : BigDecimal.ZERO;
        BigDecimal totalOwing = paid.compareTo(owed) > 0 ? paid.subtract(owed) : BigDecimal.ZERO;

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new com.splitwise.exception.ResourceNotFoundException("User", userId));

        return BalanceResponse.builder()
                .userId(userId).userName(user.getName())
                .totalOwed(totalOwed).totalOwing(totalOwing)
                .netBalance(netBalance).perUserBalance(new HashMap<>())
                .build();
    }
}
