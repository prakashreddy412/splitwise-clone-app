package com.splitwise.service;

import com.splitwise.model.Expense;
import com.splitwise.repository.ExpenseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ExpenseService {

    @Autowired
    private ExpenseRepository expenseRepository;

    public Expense createExpense(String description, BigDecimal amount, String category,
                                 Long paidBy, List<Long> splitBetween, Long groupId, LocalDate expenseDate) {
        Expense expense = new Expense(description, amount, category, paidBy, splitBetween);
        expense.setGroupId(groupId);
        expense.setExpenseDate(expenseDate != null ? expenseDate : LocalDate.now());
        
        // Calculate equal splits
        Map<Long, BigDecimal> splits = calculateEqualSplits(amount, splitBetween);
        expense.setSplits(splits);
        
        return expenseRepository.save(expense);
    }

    private Map<Long, BigDecimal> calculateEqualSplits(BigDecimal totalAmount, List<Long> splitBetween) {
        Map<Long, BigDecimal> splits = new HashMap<>();
        BigDecimal splitAmount = totalAmount.divide(BigDecimal.valueOf(splitBetween.size()), 2, RoundingMode.HALF_UP);
        
        for (Long userId : splitBetween) {
            splits.put(userId, splitAmount);
        }
        
        return splits;
    }

    public Optional<Expense> findById(Long id) {
        return expenseRepository.findById(id);
    }

    public List<Expense> findByUser(Long userId) {
        return expenseRepository.findByUserInvolvement(userId);
    }

    public List<Expense> findByPaidBy(Long userId) {
        return expenseRepository.findByPaidBy(userId);
    }

    public List<Expense> findBySplitBetween(Long userId) {
        return expenseRepository.findBySplitBetweenContaining(userId);
    }

    public List<Expense> findByGroup(Long groupId) {
        return expenseRepository.findByGroupId(groupId);
    }

    public List<Expense> findByGroupAndUser(Long groupId, Long userId) {
        return expenseRepository.findByGroupIdAndSplitBetweenContaining(groupId, userId);
    }

    public List<Expense> findByDateRange(LocalDate startDate, LocalDate endDate, Long userId) {
        if (userId != null) {
            return expenseRepository.findByDateRangeAndUserInvolvement(startDate, endDate, userId);
        } else {
            return expenseRepository.findByExpenseDateBetween(startDate, endDate);
        }
    }

    public Expense updateExpense(Long expenseId, String description, BigDecimal amount,
                                String category, List<Long> splitBetween, Long userId) {
        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));
        
        // Only the person who paid can update the expense
        if (!expense.getPaidBy().equals(userId)) {
            throw new RuntimeException("Only the person who paid can update this expense");
        }
        
        if (description != null) {
            expense.setDescription(description);
        }
        if (amount != null) {
            expense.setAmount(amount);
            // Recalculate splits if amount changed
            if (splitBetween != null) {
                expense.setSplitBetween(splitBetween);
            }
            Map<Long, BigDecimal> splits = calculateEqualSplits(amount, expense.getSplitBetween());
            expense.setSplits(splits);
        }
        if (category != null) {
            expense.setCategory(category);
        }
        if (splitBetween != null && amount == null) {
            expense.setSplitBetween(splitBetween);
            Map<Long, BigDecimal> splits = calculateEqualSplits(expense.getAmount(), splitBetween);
            expense.setSplits(splits);
        }
        
        return expenseRepository.save(expense);
    }

    public void deleteExpense(Long expenseId, Long userId) {
        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));
        
        // Only the person who paid can delete the expense
        if (!expense.getPaidBy().equals(userId)) {
            throw new RuntimeException("Only the person who paid can delete this expense");
        }
        
        expenseRepository.delete(expense);
    }

    public Map<Long, BigDecimal> calculateUserBalances(Long userId) {
        List<Expense> userExpenses = findByUser(userId);
        Map<Long, BigDecimal> balances = new HashMap<>();
        
        for (Expense expense : userExpenses) {
            Long paidBy = expense.getPaidBy();
            BigDecimal userShare = expense.getSplits().get(userId);
            
            if (userShare == null) {
                userShare = BigDecimal.ZERO;
            }
            
            if (paidBy.equals(userId)) {
                // User paid for this expense
                for (Map.Entry<Long, BigDecimal> split : expense.getSplits().entrySet()) {
                    Long otherId = split.getKey();
                    BigDecimal amount = split.getValue();
                    
                    if (!otherId.equals(userId)) {
                        // Others owe this user
                        balances.put(otherId, balances.getOrDefault(otherId, BigDecimal.ZERO).subtract(amount));
                    }
                }
            } else {
                // Someone else paid, user owes them
                balances.put(paidBy, balances.getOrDefault(paidBy, BigDecimal.ZERO).add(userShare));
            }
        }
        
        return balances;
    }
}