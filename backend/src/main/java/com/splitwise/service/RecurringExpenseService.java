package com.splitwise.service;

import com.splitwise.dto.request.AddExpenseRequest;
import com.splitwise.entity.Expense;
import com.splitwise.repository.ExpenseRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class RecurringExpenseService {

    private final ExpenseRepository expenseRepository;
    private final ExpenseService expenseService;
    private final NotificationService notificationService;

    /** Runs at midnight on the 1st of every month */
    @Scheduled(cron = "0 0 0 1 * *")
    public void processMonthlyRecurring() {
        List<Expense> recurring = expenseRepository.findAllRecurringExpenses();
        log.info("Processing {} recurring expenses", recurring.size());

        for (Expense template : recurring) {
            try {
                AddExpenseRequest req = buildRequest(template);
                expenseService.createExpense(req);
                notificationService.notifyRecurringExpenseCreated(template);
                log.info("Auto-created recurring: {}", template.getDescription());
            } catch (Exception e) {
                log.error("Failed to create recurring expense {}: {}", template.getId(), e.getMessage());
            }
        }
    }

    /** Daily reminders at 9 AM */
    @Scheduled(cron = "0 0 9 * * *")
    public void sendReminders() {
        List<Expense> recurring = expenseRepository.findAllRecurringExpenses();
        recurring.forEach(exp -> exp.getSplits().forEach(
                split -> notificationService.sendRecurringReminder(split.getUser(), exp)));
    }

    private AddExpenseRequest buildRequest(Expense template) {
        AddExpenseRequest req = new AddExpenseRequest();
        req.setGroupId(template.getGroup().getId());
        req.setDescription("[Auto] " + template.getDescription());
        req.setTotalAmount(template.getTotalAmount());
        req.setPaidById(template.getPaidBy().getId());
        req.setCategory(template.getCategory());
        req.setSplitType(template.getSplitType());
        req.setIsPrivate(false);
        req.setIsRecurring(false);
        req.setSplitUserIds(template.getSplits().stream()
                .map(s -> s.getUser().getId()).toList());
        return req;
    }
}
