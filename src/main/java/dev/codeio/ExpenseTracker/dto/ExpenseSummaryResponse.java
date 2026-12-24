package dev.codeio.ExpenseTracker.dto;

import java.math.BigDecimal;
import java.util.List;

public record ExpenseSummaryResponse(
        BigDecimal totalExpenses,
        long totalCount,
        List<CategoryTotalResponse> categoryWiseSpending
) {
}