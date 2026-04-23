package com.splitwise.repository;

import com.splitwise.entity.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    List<Expense> findByGroupIdOrderByCreatedAtDesc(Long groupId);

    @Query("SELECT e FROM Expense e JOIN e.splits s WHERE s.user.id = :userId ORDER BY e.createdAt DESC")
    List<Expense> findByParticipantUserId(Long userId);

    @Query("SELECT e FROM Expense e WHERE e.isRecurring = true")
    List<Expense> findAllRecurringExpenses();

    @Query("SELECT e FROM Expense e WHERE e.group.id = :groupId AND e.createdAt BETWEEN :start AND :end ORDER BY e.createdAt")
    List<Expense> findByGroupIdAndDateRange(Long groupId, LocalDateTime start, LocalDateTime end);

    @Query("SELECT e FROM Expense e JOIN e.splits s WHERE s.user.id = :userId AND e.createdAt BETWEEN :start AND :end ORDER BY e.createdAt")
    List<Expense> findByUserIdAndDateRange(Long userId, LocalDateTime start, LocalDateTime end);

    @Query("SELECT COALESCE(SUM(e.totalAmount), 0) FROM Expense e WHERE e.group.id = :groupId AND e.paidBy.id = :userId")
    BigDecimal sumTotalPaidByUserInGroup(Long groupId, Long userId);
}
