package dev.codeio.ExpenseTracker.service;

import dev.codeio.ExpenseTracker.dto.ExpenseRequest;
import dev.codeio.ExpenseTracker.dto.ExpenseResponse;
import dev.codeio.ExpenseTracker.dto.ExpenseSummaryResponse;
import dev.codeio.ExpenseTracker.dto.MonthlySummaryResponse;
import dev.codeio.ExpenseTracker.dto.PageResponse;

import java.time.LocalDate;

public interface ExpenseService {

    ExpenseResponse createExpense(ExpenseRequest request);

    PageResponse<ExpenseResponse> getAllExpenses(int page, int size, String sortBy, String direction);

    ExpenseResponse getExpenseById(Long id);

    ExpenseResponse updateExpense(Long id, ExpenseRequest request);

    void deleteExpense(Long id);

    PageResponse<ExpenseResponse> searchByTitle(String title, int page, int size, String sortBy, String direction);

    PageResponse<ExpenseResponse> getByCategory(String category, int page, int size, String sortBy, String direction);

    PageResponse<ExpenseResponse> filterByDateRange(LocalDate startDate, LocalDate endDate,
                                                    int page, int size, String sortBy, String direction);

    ExpenseSummaryResponse getSummary();

    MonthlySummaryResponse getMonthlySummary(Integer year, Integer month);
}