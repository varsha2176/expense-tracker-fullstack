package dev.codeio.ExpenseTracker.dto;

import java.math.BigDecimal;

/**
 * One row of the "spending per category" report.
 * Also used directly by a JPQL constructor expression in ExpenseRepository.
 */
public record CategoryTotalResponse(String category, BigDecimal total) {
}