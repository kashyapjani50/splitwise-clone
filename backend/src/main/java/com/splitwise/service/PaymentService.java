package com.splitwise.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.splitwise.dto.request.PaymentVerifyRequest;
import com.splitwise.dto.request.SettlePaymentRequest;
import com.splitwise.dto.response.PaymentOrderResponse;
import com.splitwise.entity.*;
import com.splitwise.entity.enums.PaymentStatus;
import com.splitwise.exception.BadRequestException;
import com.splitwise.exception.ResourceNotFoundException;
import com.splitwise.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final UserRepository userRepository;
    private final GroupRepository groupRepository;
    private final UserService userService;
    private final RealTimeService realTimeService;
    private final NotificationService notificationService;

    @Value("${app.razorpay.key-id}")
    private String razorpayKeyId;

    @Value("${app.razorpay.key-secret}")
    private String razorpayKeySecret;

    @Transactional
    public PaymentOrderResponse createPaymentOrder(SettlePaymentRequest request) {
        User payer = userService.getCurrentUser();
        User payee = userRepository.findById(request.getPayeeId())
                .orElseThrow(() -> new ResourceNotFoundException("User", request.getPayeeId()));
        Group group = groupRepository.findById(request.getGroupId())
                .orElseThrow(() -> new ResourceNotFoundException("Group", request.getGroupId()));

        String razorpayOrderId;
        try {
            RazorpayClient razorpay = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
            JSONObject orderReq = new JSONObject();
            // Amount in paise
            orderReq.put("amount", request.getAmount().multiply(BigDecimal.valueOf(100)).intValue());
            orderReq.put("currency", "INR");
            orderReq.put("receipt", "splitwise_" + System.currentTimeMillis());
            Order order = razorpay.orders.create(orderReq);
            razorpayOrderId = order.get("id");
        } catch (Exception e) {
            log.error("Razorpay order creation failed: {}", e.getMessage());
            throw new BadRequestException("Payment service unavailable: " + e.getMessage());
        }

        Payment payment = Payment.builder()
                .payer(payer).payee(payee).group(group)
                .amount(request.getAmount()).razorpayOrderId(razorpayOrderId)
                .status(PaymentStatus.PENDING).notes(request.getNotes()).build();
        payment = paymentRepository.save(payment);

        return PaymentOrderResponse.builder()
                .paymentId(payment.getId()).razorpayOrderId(razorpayOrderId)
                .razorpayKeyId(razorpayKeyId).amount(request.getAmount())
                .currency("INR").recipientName(payee.getName()).recipientEmail(payee.getEmail())
                .build();
    }

    /**
     * Manual settlement — marks a payment as COMPLETED immediately (cash / UPI / bank transfer).
     * Does NOT involve Razorpay at all.
     */
    @Transactional
    public void markAsPaid(SettlePaymentRequest request) {
        User payer = userService.getCurrentUser();
        User payee = userRepository.findById(request.getPayeeId())
                .orElseThrow(() -> new ResourceNotFoundException("User", request.getPayeeId()));
        Group group = groupRepository.findById(request.getGroupId())
                .orElseThrow(() -> new ResourceNotFoundException("Group", request.getGroupId()));

        Payment payment = Payment.builder()
                .payer(payer).payee(payee).group(group)
                .amount(request.getAmount())
                .status(PaymentStatus.COMPLETED)
                .notes(request.getNotes() != null ? request.getNotes() : "Manual settlement")
                .build();
        payment = paymentRepository.save(payment);

        notificationService.notifyPaymentReceived(payment);
        realTimeService.broadcastBalanceUpdate(group.getId());
    }

    @Transactional
    public void verifyAndCompletePayment(PaymentVerifyRequest request) {
        Payment payment = paymentRepository.findById(request.getPaymentId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment", request.getPaymentId()));

        if (!verifySignature(request.getRazorpayOrderId(), request.getRazorpayPaymentId(), request.getRazorpaySignature())) {
            payment.setStatus(PaymentStatus.FAILED);
            paymentRepository.save(payment);
            throw new BadRequestException("Payment signature verification failed");
        }

        payment.setRazorpayPaymentId(request.getRazorpayPaymentId());
        payment.setRazorpaySignature(request.getRazorpaySignature());
        payment.setStatus(PaymentStatus.COMPLETED);
        paymentRepository.save(payment);

        notificationService.notifyPaymentReceived(payment);
        if (payment.getGroup() != null) {
            realTimeService.broadcastBalanceUpdate(payment.getGroup().getId());
        }
    }

    public void handleWebhookEvent(String payload) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(payload);
            String event = root.get("event").asText();
            log.info("Razorpay webhook event: {}", event);

            if ("payment.captured".equals(event)) {
                JsonNode entity = root.path("payload").path("payment").path("entity");
                String orderId = entity.get("order_id").asText();
                paymentRepository.findByRazorpayOrderId(orderId).ifPresent(p -> {
                    if (PaymentStatus.PENDING.equals(p.getStatus())) {
                        p.setStatus(PaymentStatus.COMPLETED);
                        p.setRazorpayPaymentId(entity.get("id").asText());
                        paymentRepository.save(p);
                        notificationService.notifyPaymentReceived(p);
                        if (p.getGroup() != null) realTimeService.broadcastBalanceUpdate(p.getGroup().getId());
                    }
                });
            } else if ("payment.failed".equals(event)) {
                String orderId = root.path("payload").path("payment").path("entity").get("order_id").asText();
                paymentRepository.findByRazorpayOrderId(orderId).ifPresent(p -> {
                    p.setStatus(PaymentStatus.FAILED);
                    paymentRepository.save(p);
                });
            }
        } catch (Exception e) {
            log.error("Error processing Razorpay webhook: {}", e.getMessage());
        }
    }

    private boolean verifySignature(String orderId, String paymentId, String signature) {
        try {
            String payload = orderId + "|" + paymentId;
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(razorpayKeySecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
            byte[] hash = mac.doFinal(payload.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash).equals(signature);
        } catch (Exception e) {
            log.error("Signature verification error: {}", e.getMessage());
            return false;
        }
    }
}
