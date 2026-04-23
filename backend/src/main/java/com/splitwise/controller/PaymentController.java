package com.splitwise.controller;

import com.splitwise.dto.request.PaymentVerifyRequest;
import com.splitwise.dto.request.SettlePaymentRequest;
import com.splitwise.dto.response.ApiResponse;
import com.splitwise.dto.response.PaymentOrderResponse;
import com.splitwise.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
@Tag(name = "Payments", description = "Razorpay payment integrations")
@SecurityRequirement(name = "bearerAuth")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/order")
    @Operation(summary = "Create a Razorpay order to settle a debt")
    public ResponseEntity<ApiResponse<PaymentOrderResponse>> createOrder(
            @Valid @RequestBody SettlePaymentRequest req) {
        return ResponseEntity.ok(ApiResponse.success("Payment order created",
                paymentService.createPaymentOrder(req)));
    }

    @PostMapping("/verify")
    @Operation(summary = "Verify Razorpay payment and update balances")
    public ResponseEntity<ApiResponse<Void>> verifyPayment(@RequestBody PaymentVerifyRequest req) {
        paymentService.verifyAndCompletePayment(req);
        return ResponseEntity.ok(ApiResponse.success("Payment verified and balances updated", null));
    }

    @PostMapping("/mark-paid")
    @Operation(summary = "Record a manual settlement (cash / UPI) without Razorpay")
    public ResponseEntity<ApiResponse<Void>> markAsPaid(@Valid @RequestBody SettlePaymentRequest req) {
        paymentService.markAsPaid(req);
        return ResponseEntity.ok(ApiResponse.success("Settlement recorded", null));
    }
}
