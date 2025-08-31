package com.splitwise.repository;

import com.splitwise.model.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    // Find expenses where splitBetween contains userId
    List<Expense> findBySplitBetweenContaining(Long userId);

    List<Expense> findByPaidBy(Long userId);

    List<Expense> findByGroupId(Long groupId);

    List<Expense> findByGroupIdAndSplitBetweenContaining(Long groupId, Long userId);

    // Replace MongoDB $or query with JPQL @Query
    @Query("SELECT e FROM Expense e WHERE e.paidBy = :userId OR :userId MEMBER OF e.splitBetween")
    List<Expense> findByUserInvolvement(Long userId);

    @Query("SELECT e FROM Expense e WHERE e.expenseDate BETWEEN :startDate AND :endDate " +
            "AND (e.paidBy = :userId OR :userId MEMBER OF e.splitBetween)")
    List<Expense> findByDateRangeAndUserInvolvement(LocalDate startDate, LocalDate endDate, Long userId);

    List<Expense> findByExpenseDateBetween(LocalDate startDate, LocalDate endDate);
}
