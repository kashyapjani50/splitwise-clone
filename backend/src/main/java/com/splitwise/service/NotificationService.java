package com.splitwise.service;

import com.splitwise.dto.response.NotificationResponse;
import com.splitwise.entity.*;
import com.splitwise.entity.enums.NotificationType;
import com.splitwise.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final RealTimeService realTimeService;
    private final EmailService emailService;

    @Transactional
    public void notifyExpenseAdded(Expense expense, Group group) {
        expense.getSplits().forEach(split -> {
            if (!split.getUser().getId().equals(expense.getCreatedBy().getId())) {
                String msg = expense.getCreatedBy().getName() + " added \"" + expense.getDescription()
                        + "\" ₹" + expense.getTotalAmount();
                Notification n = save(split.getUser(), NotificationType.EXPENSE_ADDED,
                        "New expense added", msg, expense.getId(), "EXPENSE");
                realTimeService.sendPersonalNotification(split.getUser().getId(), mapToResponse(n));
                emailService.sendExpenseNotification(split.getUser(), expense);
            }
        });
    }

    @Transactional
    public void notifyGroupAdded(User user, Group group, User addedBy) {
        String msg = addedBy.getName() + " added you to \"" + group.getName() + "\"";
        Notification n = save(user, NotificationType.MEMBER_ADDED, "Added to group", msg, group.getId(), "GROUP");
        realTimeService.sendPersonalNotification(user.getId(), mapToResponse(n));
    }

    @Transactional
    public void notifyPaymentReceived(Payment payment) {
        String msg = payment.getPayer().getName() + " paid you ₹" + payment.getAmount();
        Notification n = save(payment.getPayee(), NotificationType.PAYMENT_RECEIVED,
                "Payment received", msg, payment.getId(), "PAYMENT");
        realTimeService.sendPersonalNotification(payment.getPayee().getId(), mapToResponse(n));
        emailService.sendPaymentNotification(payment);
    }

    @Transactional
    public void notifyRecurringExpenseCreated(Expense template) {
        template.getSplits().forEach(split -> save(split.getUser(),
                NotificationType.RECURRING_EXPENSE_CREATED, "Recurring expense created",
                "Monthly expense \"" + template.getDescription() + "\" auto-created",
                template.getId(), "EXPENSE"));
    }

    public void sendRecurringReminder(User user, Expense expense) {
        emailService.sendRecurringReminder(user, expense);
    }

    public List<NotificationResponse> getUserNotifications(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(this::mapToResponse).toList();
    }

    @Transactional
    public void markAsRead(Long notificationId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            n.setIsRead(true);
            notificationRepository.save(n);
        });
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        List<Notification> unread = notificationRepository.findByUserIdAndIsReadFalse(userId);
        unread.forEach(n -> n.setIsRead(true));
        notificationRepository.saveAll(unread);
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    private Notification save(User user, NotificationType type, String title,
                              String message, Long refId, String refType) {
        return notificationRepository.save(Notification.builder()
                .user(user).type(type).title(title).message(message)
                .referenceId(refId).referenceType(refType).build());
    }

    public NotificationResponse mapToResponse(Notification n) {
        return NotificationResponse.builder()
                .id(n.getId()).type(n.getType()).title(n.getTitle()).message(n.getMessage())
                .referenceId(n.getReferenceId()).referenceType(n.getReferenceType())
                .isRead(n.getIsRead()).createdAt(n.getCreatedAt()).build();
    }
}
