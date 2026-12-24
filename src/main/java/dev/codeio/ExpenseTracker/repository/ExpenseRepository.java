package dev.codeio.ExpenseTracker.repository;

import dev.codeio.ExpenseTracker.dto.CategoryTotalResponse;
import dev.codeio.ExpenseTracker.entity.Expense;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    // ----- Derived queries: Spring Data builds the SQL from the method name -----

    Page<Expense> findByTitleContainingIgnoreCase(String title, Pageable pageable);

    Page<Expense> findByCategoryIgnoreCase(String category, Pageable pageable);

    Page<Expense> findByDateBetween(LocalDate startDate, LocalDate endDate, Pageable pageable);

    long countByDateBetween(LocalDate startDate, LocalDate endDate);

    // ----- Custom JPQL queries for reports -----

    // Returns null when the table is empty (the service converts that to zero)
    @Query("SELECT SUM(e.amount) FROM Expense e")
    BigDecimal sumAllAmounts();

    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.date BETWEEN :startDate AND :endDate")
    BigDecimal sumAmountBetween(@Param("startDate") LocalDate startDate,
                                @Param("endDate") LocalDate endDate);

    @Query("SELECT new dev.codeio.ExpenseTracker.dto.CategoryTotalResponse(e.category, SUM(e.amount)) "
            + "FROM Expense e GROUP BY e.category ORDER BY SUM(e.amount) DESC")
    List<CategoryTotalResponse> sumAmountGroupedByCategory();

    @Query("SELECT new dev.codeio.ExpenseTracker.dto.CategoryTotalResponse(e.category, SUM(e.amount)) "
            + "FROM Expense e WHERE e.date BETWEEN :startDate AND :endDate "
            + "GROUP BY e.category ORDER BY SUM(e.amount) DESC")
    List<CategoryTotalResponse> sumAmountGroupedByCategoryBetween(@Param("startDate") LocalDate startDate,
                                                                  @Param("endDate") LocalDate endDate);
}