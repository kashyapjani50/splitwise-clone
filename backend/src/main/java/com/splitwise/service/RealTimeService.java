package com.splitwise.service;

import com.splitwise.dto.response.ExpenseResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class RealTimeService {

    private final SimpMessagingTemplate messagingTemplate;

    public void broadcastExpenseUpdate(Long groupId, ExpenseResponse expense) {
        String dest = "/topic/group/" + groupId + "/expenses";
        messagingTemplate.convertAndSend(dest, Map.of("type", "EXPENSE_UPDATED", "data", expense));
        log.debug("Broadcast expense update → group {}", groupId);
    }

    public void broadcastExpenseDeleted(Long groupId, Long expenseId) {
        String dest = "/topic/group/" + groupId + "/expenses";
        messagingTemplate.convertAndSend(dest, Map.of("type", "EXPENSE_DELETED", "expenseId", expenseId));
    }

    public void broadcastBalanceUpdate(Long groupId) {
        String dest = "/topic/group/" + groupId + "/balances";
        messagingTemplate.convertAndSend(dest, Map.of("type", "BALANCE_UPDATED", "groupId", groupId));
    }

    public void sendPersonalNotification(Long userId, Object payload) {
        messagingTemplate.convertAndSendToUser(userId.toString(), "/queue/notifications", payload);
    }
}
