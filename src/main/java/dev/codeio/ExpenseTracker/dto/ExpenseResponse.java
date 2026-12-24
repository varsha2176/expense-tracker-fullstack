package dev.codeio.ExpenseTracker.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Data the API returns to the client for a single expense.
 */
public record ExpenseResponse(
        Long id,
        String title,
        String description,
        BigDecimal amount,
        String category,
        LocalDate date,
        String paymentMethod,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}