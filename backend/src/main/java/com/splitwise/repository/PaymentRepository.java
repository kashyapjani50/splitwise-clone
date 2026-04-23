package com.splitwise.repository;

import com.splitwise.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByRazorpayOrderId(String orderId);
    List<Payment> findByPayerIdOrderByCreatedAtDesc(Long payerId);
    List<Payment> findByPayeeIdOrderByCreatedAtDesc(Long payeeId);
    List<Payment> findByGroupIdOrderByCreatedAtDesc(Long groupId);

    @Query("""
        SELECT COALESCE(SUM(p.amount), 0) FROM Payment p
        WHERE p.payer.id = :payerId AND p.payee.id = :payeeId
        AND p.group.id = :groupId AND p.status = 'COMPLETED'
    """)
    BigDecimal sumCompletedPayments(Long payerId, Long payeeId, Long groupId);
}
