package com.splitwise.repository;

import com.splitwise.entity.ExpenseSplit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface ExpenseSplitRepository extends JpaRepository<ExpenseSplit, Long> {

    List<ExpenseSplit> findByExpenseId(Long expenseId);
    List<ExpenseSplit> findByUserId(Long userId);
    Optional<ExpenseSplit> findByExpenseIdAndUserId(Long expenseId, Long userId);

    @Query("""
        SELECT es FROM ExpenseSplit es JOIN es.expense e
        WHERE e.group.id = :groupId AND es.user.id = :userId AND es.isSettled = false
    """)
    List<ExpenseSplit> findUnsettledByGroupAndUser(Long groupId, Long userId);

    @Query("""
        SELECT COALESCE(SUM(es.amount), 0) FROM ExpenseSplit es JOIN es.expense e
        WHERE e.group.id = :groupId AND es.user.id = :userId AND es.isSettled = false
    """)
    BigDecimal sumUnsettledAmountByGroupAndUser(Long groupId, Long userId);
}
