package dev.codeio.ExpenseTracker.controller;

import dev.codeio.ExpenseTracker.dto.ExpenseRequest;
import dev.codeio.ExpenseTracker.dto.ExpenseResponse;
import dev.codeio.ExpenseTracker.dto.ExpenseSummaryResponse;
import dev.codeio.ExpenseTracker.dto.MonthlySummaryResponse;
import dev.codeio.ExpenseTracker.dto.PageResponse;
import dev.codeio.ExpenseTracker.service.ExpenseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/v1/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;

    // POST /api/v1/expenses  -> 201 Created
    @PostMapping
    public ResponseEntity<ExpenseResponse> createExpense(@Valid @RequestBody ExpenseRequest request) {
        ExpenseResponse created = expenseService.createExpense(request);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(created.id())
                .toUri();
        return ResponseEntity.created(location).body(created);
    }

    // GET /api/v1/expenses?page=0&size=10&sortBy=date&direction=desc  -> 200 OK
    @GetMapping
    public ResponseEntity<PageResponse<ExpenseResponse>> getAllExpenses(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "date") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
        return ResponseEntity.ok(expenseService.getAllExpenses(page, size, sortBy, direction));
    }

    // GET /api/v1/expenses/{id}  -> 200 OK or 404
    @GetMapping("/{id}")
    public ResponseEntity<ExpenseResponse> getExpenseById(@PathVariable Long id) {
        return ResponseEntity.ok(expenseService.getExpenseById(id));
    }

    // PUT /api/v1/expenses/{id}  -> 200 OK or 404
    @PutMapping("/{id}")
    public ResponseEntity<ExpenseResponse> updateExpense(@PathVariable Long id,
                                                         @Valid @RequestBody ExpenseRequest request) {
        return ResponseEntity.ok(expenseService.updateExpense(id, request));
    }

    // DELETE /api/v1/expenses/{id}  -> 204 No Content or 404
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteExpense(@PathVariable Long id) {
        expenseService.deleteExpense(id);
        return ResponseEntity.noContent().build();
    }

    // GET /api/v1/expenses/search?title=grocery
    @GetMapping("/search")
    public ResponseEntity<PageResponse<ExpenseResponse>> searchByTitle(
            @RequestParam String title,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "date") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
        return ResponseEntity.ok(expenseService.searchByTitle(title, page, size, sortBy, direction));
    }

    // GET /api/v1/expenses/category/Food
    @GetMapping("/category/{category}")
    public ResponseEntity<PageResponse<ExpenseResponse>> getByCategory(
            @PathVariable String category,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "date") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
        return ResponseEntity.ok(expenseService.getByCategory(category, page, size, sortBy, direction));
    }

    // GET /api/v1/expenses/filter?startDate=2026-12-01&endDate=2026-12-31
    @GetMapping("/filter")
    public ResponseEntity<PageResponse<ExpenseResponse>> filterByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "date") String sortBy,
            @RequestParam(defaultValue = "desc") String direction) {
        return ResponseEntity.ok(
                expenseService.filterByDateRange(startDate, endDate, page, size, sortBy, direction));
    }

    // GET /api/v1/expenses/summary
    @GetMapping("/summary")
    public ResponseEntity<ExpenseSummaryResponse> getSummary() {
        return ResponseEntity.ok(expenseService.getSummary());
    }

    // GET /api/v1/expenses/monthly-summary?year=2026&month=12  (both optional, default = current month)
    @GetMapping("/monthly-summary")
    public ResponseEntity<MonthlySummaryResponse> getMonthlySummary(
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month) {
        return ResponseEntity.ok(expenseService.getMonthlySummary(year, month));
    }
}