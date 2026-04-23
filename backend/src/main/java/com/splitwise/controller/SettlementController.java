package com.splitwise.controller;

import com.splitwise.dto.response.ApiResponse;
import com.splitwise.dto.response.BalanceResponse;
import com.splitwise.dto.response.SettlementResponse;
import com.splitwise.service.GroupService;
import com.splitwise.service.SettlementService;
import com.splitwise.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/groups/{groupId}")
@RequiredArgsConstructor
@Tag(name = "Settlements", description = "Balance and settlement suggestion APIs")
@SecurityRequirement(name = "bearerAuth")
public class SettlementController {

    private final SettlementService settlementService;
    private final GroupService groupService;
    private final UserService userService;

    @GetMapping("/settlements")
    @Operation(summary = "Get smart settlement suggestions (minimum transactions to clear debts)")
    public ResponseEntity<ApiResponse<SettlementResponse>> getSettlements(@PathVariable Long groupId) {
        groupService.validateMembership(groupId);
        return ResponseEntity.ok(ApiResponse.success(settlementService.getSettlementSuggestions(groupId)));
    }

    @GetMapping("/balances")
    @Operation(summary = "Get your balance in this group")
    public ResponseEntity<ApiResponse<BalanceResponse>> getBalances(@PathVariable Long groupId) {
        groupService.validateMembership(groupId);
        Long userId = userService.getCurrentUser().getId();
        return ResponseEntity.ok(ApiResponse.success(
                settlementService.getUserBalanceInGroup(groupId, userId)));
    }
}
