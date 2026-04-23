package com.splitwise.service;

import com.splitwise.dto.request.AddExpenseRequest;
import com.splitwise.dto.response.ExpenseResponse;
import com.splitwise.dto.response.SplitResponse;
import com.splitwise.entity.*;
import com.splitwise.exception.ResourceNotFoundException;
import com.splitwise.exception.UnauthorizedException;
import com.splitwise.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final ExpenseSplitRepository expenseSplitRepository;
    private final GroupRepository groupRepository;
    private final UserRepository userRepository;
    private final UserService userService;
    private final GroupService groupService;
    private final SplitCalculatorService splitCalculator;
    private final RealTimeService realTimeService;
    private final NotificationService notificationService;

    @Transactional
    public ExpenseResponse createExpense(AddExpenseRequest request) {
        User currentUser = userService.getCurrentUser();
        groupService.validateMembership(request.getGroupId());

        Group group = groupRepository.findById(request.getGroupId())
                .orElseThrow(() -> new ResourceNotFoundException("Group", request.getGroupId()));
        User paidBy = userRepository.findById(request.getPaidById())
                .orElseThrow(() -> new ResourceNotFoundException("User", request.getPaidById()));

        Expense expense = Expense.builder()
                .group(group).paidBy(paidBy).description(request.getDescription())
                .totalAmount(request.getTotalAmount()).category(request.getCategory())
                .splitType(request.getSplitType()).isPrivate(request.getIsPrivate())
                .isRecurring(request.getIsRecurring()).recurrenceRule(request.getRecurrenceRule())
                .notes(request.getNotes()).createdBy(currentUser).build();

        expense = expenseRepository.save(expense);
        List<ExpenseSplit> splits = splitCalculator.calculateSplits(request, expense);
        expenseSplitRepository.saveAll(splits);
        expense.setSplits(splits);

        notificationService.notifyExpenseAdded(expense, group);
        realTimeService.broadcastExpenseUpdate(group.getId(), mapToResponse(expense));
        return mapToResponse(expense);
    }

    public List<ExpenseResponse> getGroupExpenses(Long groupId) {
        groupService.validateMembership(groupId);
        User currentUser = userService.getCurrentUser();
        return expenseRepository.findByGroupIdOrderByCreatedAtDesc(groupId).stream()
                .filter(e -> !e.getIsPrivate() || isParticipant(e, currentUser.getId()))
                .map(this::mapToResponse).toList();
    }

    public ExpenseResponse getExpenseById(Long expenseId) {
        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense", expenseId));
        groupService.validateMembership(expense.getGroup().getId());
        User currentUser = userService.getCurrentUser();
        if (expense.getIsPrivate() && !isParticipant(expense, currentUser.getId())) {
            throw new UnauthorizedException("You don't have access to this private expense");
        }
        return mapToResponse(expense);
    }

    @Transactional
    public ExpenseResponse updateExpense(Long expenseId, AddExpenseRequest request) {
        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense", expenseId));
        User currentUser = userService.getCurrentUser();
        if (!expense.getCreatedBy().getId().equals(currentUser.getId())) {
            groupService.validateAdminAccess(expense.getGroup().getId());
        }

        expense.setDescription(request.getDescription());
        expense.setTotalAmount(request.getTotalAmount());
        expense.setCategory(request.getCategory());
        expense.setSplitType(request.getSplitType());
        expense.setIsPrivate(request.getIsPrivate());
        expense.setNotes(request.getNotes());

        expenseSplitRepository.deleteAll(expense.getSplits());
        expense.getSplits().clear();
        List<ExpenseSplit> splits = splitCalculator.calculateSplits(request, expense);
        expenseSplitRepository.saveAll(splits);
        expense.setSplits(splits);
        expense = expenseRepository.save(expense);

        realTimeService.broadcastExpenseUpdate(expense.getGroup().getId(), mapToResponse(expense));
        return mapToResponse(expense);
    }

    @Transactional
    public void deleteExpense(Long expenseId) {
        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new ResourceNotFoundException("Expense", expenseId));
        User currentUser = userService.getCurrentUser();
        if (!expense.getCreatedBy().getId().equals(currentUser.getId())) {
            groupService.validateAdminAccess(expense.getGroup().getId());
        }
        Long groupId = expense.getGroup().getId();
        expenseRepository.delete(expense);
        realTimeService.broadcastExpenseDeleted(groupId, expenseId);
    }

    private boolean isParticipant(Expense expense, Long userId) {
        return expense.getPaidBy().getId().equals(userId) ||
               expense.getSplits().stream().anyMatch(s -> s.getUser().getId().equals(userId));
    }

    public ExpenseResponse mapToResponse(Expense expense) {
        List<ExpenseSplit> splits = expenseSplitRepository.findByExpenseId(expense.getId());
        return ExpenseResponse.builder()
                .id(expense.getId())
                .groupId(expense.getGroup() != null ? expense.getGroup().getId() : null)
                .groupName(expense.getGroup() != null ? expense.getGroup().getName() : null)
                .paidBy(userService.mapToResponse(expense.getPaidBy()))
                .description(expense.getDescription()).totalAmount(expense.getTotalAmount())
                .category(expense.getCategory()).splitType(expense.getSplitType())
                .isPrivate(expense.getIsPrivate()).isRecurring(expense.getIsRecurring())
                .recurrenceRule(expense.getRecurrenceRule()).receiptUrl(expense.getReceiptUrl())
                .notes(expense.getNotes())
                .splits(splits.stream().map(s -> SplitResponse.builder()
                        .id(s.getId()).user(userService.mapToResponse(s.getUser()))
                        .amount(s.getAmount()).percentage(s.getPercentage())
                        .isSettled(s.getIsSettled()).build()).toList())
                .createdAt(expense.getCreatedAt()).updatedAt(expense.getUpdatedAt()).build();
    }
}
