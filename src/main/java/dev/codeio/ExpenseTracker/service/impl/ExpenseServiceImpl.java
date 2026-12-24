package dev.codeio.ExpenseTracker.service.impl;

import dev.codeio.ExpenseTracker.dto.CategoryTotalResponse;
import dev.codeio.ExpenseTracker.dto.ExpenseRequest;
import dev.codeio.ExpenseTracker.dto.ExpenseResponse;
import dev.codeio.ExpenseTracker.dto.ExpenseSummaryResponse;
import dev.codeio.ExpenseTracker.dto.MonthlySummaryResponse;
import dev.codeio.ExpenseTracker.dto.PageResponse;
import dev.codeio.ExpenseTracker.entity.Expense;
import dev.codeio.ExpenseTracker.exception.BadRequestException;
import dev.codeio.ExpenseTracker.exception.ResourceNotFoundException;
import dev.codeio.ExpenseTracker.repository.ExpenseRepository;
import dev.codeio.ExpenseTracker.service.ExpenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.Month;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.util.List;
import java.util.Locale;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ExpenseServiceImpl implements ExpenseService {

    private static final List<String> ALLOWED_SORT_FIELDS =
            List.of("id", "title", "amount", "category", "date", "createdAt");
    private static final int MAX_PAGE_SIZE = 100;

    private final ExpenseRepository expenseRepository;

    // ======================== CRUD ========================

    @Override
    @Transactional
    public ExpenseResponse createExpense(ExpenseRequest request) {
        Expense expense = new Expense();
        applyRequestToEntity(expense, request);
        Expense saved = expenseRepository.save(expense);
        return toResponse(saved);
    }

    @Override
    public PageResponse<ExpenseResponse> getAllExpenses(int page, int size, String sortBy, String direction) {
        Pageable pageable = buildPageable(page, size, sortBy, direction);
        return toPageResponse(expenseRepository.findAll(pageable));
    }

    @Override
    public ExpenseResponse getExpenseById(Long id) {
        return toResponse(findExpenseOrThrow(id));
    }

    @Override
    @Transactional
    public ExpenseResponse updateExpense(Long id, ExpenseRequest request) {
        Expense expense = findExpenseOrThrow(id);
        applyRequestToEntity(expense, request);
        // saveAndFlush sends the UPDATE immediately so updatedAt is already refreshed in the response
        Expense saved = expenseRepository.saveAndFlush(expense);
        return toResponse(saved);
    }

    @Override
    @Transactional
    public void deleteExpense(Long id) {
        Expense expense = findExpenseOrThrow(id);
        expenseRepository.delete(expense);
    }

    // ======================== Search / filter ========================

    @Override
    public PageResponse<ExpenseResponse> searchByTitle(String title, int page, int size,
                                                       String sortBy, String direction) {
        Pageable pageable = buildPageable(page, size, sortBy, direction);
        return toPageResponse(expenseRepository.findByTitleContainingIgnoreCase(title.trim(), pageable));
    }

    @Override
    public PageResponse<ExpenseResponse> getByCategory(String category, int page, int size,
                                                       String sortBy, String direction) {
        Pageable pageable = buildPageable(page, size, sortBy, direction);
        return toPageResponse(expenseRepository.findByCategoryIgnoreCase(category.trim(), pageable));
    }

    @Override
    public PageResponse<ExpenseResponse> filterByDateRange(LocalDate startDate, LocalDate endDate,
                                                           int page, int size, String sortBy, String direction) {
        if (endDate.isBefore(startDate)) {
            throw new BadRequestException("endDate must not be before startDate");
        }
        Pageable pageable = buildPageable(page, size, sortBy, direction);
        return toPageResponse(expenseRepository.findByDateBetween(startDate, endDate, pageable));
    }

    // ======================== Reports ========================

    @Override
    public ExpenseSummaryResponse getSummary() {
        BigDecimal total = zeroIfNull(expenseRepository.sumAllAmounts());
        long count = expenseRepository.count();
        List<CategoryTotalResponse> byCategory = expenseRepository.sumAmountGroupedByCategory();
        return new ExpenseSummaryResponse(total, count, byCategory);
    }

    @Override
    public MonthlySummaryResponse getMonthlySummary(Integer year, Integer month) {
        LocalDate today = LocalDate.now();
        int resolvedYear = (year != null) ? year : today.getYear();
        int resolvedMonth = (month != null) ? month : today.getMonthValue();

        if (resolvedMonth < 1 || resolvedMonth > 12) {
            throw new BadRequestException("month must be between 1 and 12");
        }
        if (resolvedYear < 1 || resolvedYear > 9999) {
            throw new BadRequestException("year must be between 1 and 9999");
        }

        YearMonth yearMonth = YearMonth.of(resolvedYear, resolvedMonth);
        LocalDate start = yearMonth.atDay(1);
        LocalDate end = yearMonth.atEndOfMonth();

        BigDecimal total = zeroIfNull(expenseRepository.sumAmountBetween(start, end));
        long count = expenseRepository.countByDateBetween(start, end);
        List<CategoryTotalResponse> byCategory = expenseRepository.sumAmountGroupedByCategoryBetween(start, end);
        String monthName = Month.of(resolvedMonth).getDisplayName(TextStyle.FULL, Locale.ENGLISH);

        return new MonthlySummaryResponse(resolvedYear, resolvedMonth, monthName, total, count, byCategory);
    }

    // ======================== Private helpers ========================

    private Expense findExpenseOrThrow(Long id) {
        return expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense not found with id: " + id));
    }

    private void applyRequestToEntity(Expense expense, ExpenseRequest request) {
        expense.setTitle(request.title().trim());
        expense.setDescription(request.description() == null ? null : request.description().trim());
        expense.setAmount(request.amount().setScale(2, RoundingMode.HALF_UP));
        expense.setCategory(request.category().trim());
        expense.setDate(request.date());
        expense.setPaymentMethod(request.paymentMethod().trim());
    }

    private ExpenseResponse toResponse(Expense expense) {
        return new ExpenseResponse(
                expense.getId(),
                expense.getTitle(),
                expense.getDescription(),
                expense.getAmount(),
                expense.getCategory(),
                expense.getDate(),
                expense.getPaymentMethod(),
                expense.getCreatedAt(),
                expense.getUpdatedAt()
        );
    }

    private PageResponse<ExpenseResponse> toPageResponse(Page<Expense> page) {
        return PageResponse.from(page.map(this::toResponse));
    }

    private Pageable buildPageable(int page, int size, String sortBy, String direction) {
        if (page < 0) {
            throw new BadRequestException("page must not be negative");
        }
        if (size < 1 || size > MAX_PAGE_SIZE) {
            throw new BadRequestException("size must be between 1 and " + MAX_PAGE_SIZE);
        }
        if (!ALLOWED_SORT_FIELDS.contains(sortBy)) {
            throw new BadRequestException(
                    "Invalid sortBy '" + sortBy + "'. Allowed values: " + ALLOWED_SORT_FIELDS);
        }

        Sort.Direction sortDirection;
        if ("asc".equalsIgnoreCase(direction)) {
            sortDirection = Sort.Direction.ASC;
        } else if ("desc".equalsIgnoreCase(direction)) {
            sortDirection = Sort.Direction.DESC;
        } else {
            throw new BadRequestException("Invalid direction '" + direction + "'. Allowed values: asc, desc");
        }

        return PageRequest.of(page, size, Sort.by(sortDirection, sortBy));
    }

    private BigDecimal zeroIfNull(BigDecimal value) {
        return value == null ? BigDecimal.ZERO.setScale(2) : value;
    }
}