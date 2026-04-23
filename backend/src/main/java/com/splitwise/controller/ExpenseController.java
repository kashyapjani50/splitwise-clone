package com.splitwise.controller;

import com.splitwise.dto.request.AddExpenseRequest;
import com.splitwise.dto.response.ApiResponse;
import com.splitwise.dto.response.ExpenseResponse;
import com.splitwise.service.ExpenseService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Expenses", description = "Expense management APIs")
@SecurityRequirement(name = "bearerAuth")
public class ExpenseController {

    private final ExpenseService expenseService;

    @PostMapping("/expenses")
    @Operation(summary = "Add a new expense")
    public ResponseEntity<ApiResponse<ExpenseResponse>> create(@Valid @RequestBody AddExpenseRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Expense created", expenseService.createExpense(req)));
    }

    @GetMapping("/groups/{groupId}/expenses")
    @Operation(summary = "Get all expenses in a group")
    public ResponseEntity<ApiResponse<List<ExpenseResponse>>> getGroupExpenses(@PathVariable Long groupId) {
        return ResponseEntity.ok(ApiResponse.success(expenseService.getGroupExpenses(groupId)));
    }

    @GetMapping("/expenses/{expenseId}")
    @Operation(summary = "Get expense by ID")
    public ResponseEntity<ApiResponse<ExpenseResponse>> getById(@PathVariable Long expenseId) {
        return ResponseEntity.ok(ApiResponse.success(expenseService.getExpenseById(expenseId)));
    }

    @PutMapping("/expenses/{expenseId}")
    @Operation(summary = "Update an expense")
    public ResponseEntity<ApiResponse<ExpenseResponse>> update(
            @PathVariable Long expenseId, @Valid @RequestBody AddExpenseRequest req) {
        return ResponseEntity.ok(ApiResponse.success("Expense updated",
                expenseService.updateExpense(expenseId, req)));
    }

    @DeleteMapping("/expenses/{expenseId}")
    @Operation(summary = "Delete an expense")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long expenseId) {
        expenseService.deleteExpense(expenseId);
        return ResponseEntity.ok(ApiResponse.success("Expense deleted", null));
    }
}
