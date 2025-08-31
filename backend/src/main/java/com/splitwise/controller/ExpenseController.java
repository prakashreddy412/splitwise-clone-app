package com.splitwise.controller;

import com.splitwise.dto.ExpenseRequest;
import com.splitwise.model.Expense;
import com.splitwise.security.UserPrincipal;
import com.splitwise.service.ExpenseService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/expenses")
public class ExpenseController {

    @Autowired
    private ExpenseService expenseService;

    @GetMapping
    public ResponseEntity<List<Expense>> getUserExpenses(@AuthenticationPrincipal UserPrincipal userPrincipal,
                                                       @RequestParam(required = false) Long groupId,
                                                       @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
                                                       @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        List<Expense> expenses;
        
        if (groupId != null) {
            expenses = expenseService.findByGroupAndUser(groupId, userPrincipal.getId());
        } else if (startDate != null && endDate != null) {
            expenses = expenseService.findByDateRange(startDate, endDate, userPrincipal.getId());
        } else {
            expenses = expenseService.findByUser(userPrincipal.getId());
        }
        
        return ResponseEntity.ok(expenses);
    }

    @GetMapping("/{expenseId}")
    public ResponseEntity<Expense> getExpense(@PathVariable Long expenseId,
                                            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        Expense expense = expenseService.findById(expenseId).orElse(null);
        
        if (expense == null || (!expense.getSplitBetween().contains(userPrincipal.getId()) 
                              && !expense.getPaidBy().equals(userPrincipal.getId()))) {
            return ResponseEntity.notFound().build();
        }
        
        return ResponseEntity.ok(expense);
    }

    @PostMapping
    public ResponseEntity<Expense> createExpense(@Valid @RequestBody ExpenseRequest expenseRequest,
                                               @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            // Handle "no-group" from frontend
            Long groupId = "no-group".equals(expenseRequest.getGroupId()) ? null : expenseRequest.getGroupId();
            
            Expense expense = expenseService.createExpense(
                    expenseRequest.getDescription(),
                    expenseRequest.getAmount(),
                    expenseRequest.getCategory(),
                    expenseRequest.getPaidBy(),
                    expenseRequest.getSplitBetween(),
                    groupId,
                    expenseRequest.getExpenseDate()
            );
            return ResponseEntity.ok(expense);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{expenseId}")
    public ResponseEntity<Expense> updateExpense(@PathVariable Long expenseId,
                                               @Valid @RequestBody ExpenseRequest expenseRequest,
                                               @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            Expense expense = expenseService.updateExpense(
                    expenseId,
                    expenseRequest.getDescription(),
                    expenseRequest.getAmount(),
                    expenseRequest.getCategory(),
                    expenseRequest.getSplitBetween(),
                    userPrincipal.getId()
            );
            return ResponseEntity.ok(expense);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/{expenseId}")
    public ResponseEntity<Void> deleteExpense(@PathVariable Long expenseId,
                                            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        try {
            expenseService.deleteExpense(expenseId, userPrincipal.getId());
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/balances")
    public ResponseEntity<Map<Long, BigDecimal>> getUserBalances(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        Map<Long, BigDecimal> balances = expenseService.calculateUserBalances(userPrincipal.getId());
        return ResponseEntity.ok(balances);
    }
}