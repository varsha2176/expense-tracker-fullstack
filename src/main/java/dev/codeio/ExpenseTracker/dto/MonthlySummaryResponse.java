package dev.codeio.ExpenseTracker.dto;

import java.math.BigDecimal;
import java.util.List;

public record MonthlySummaryResponse(
        int year,
        int month,
        String monthName,
        BigDecimal totalExpenses,
        long totalCount,
        List<CategoryTotalResponse> categoryWiseSpending
) {
}