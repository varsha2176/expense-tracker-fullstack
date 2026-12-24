package dev.codeio.ExpenseTracker.exception;

/**
 * Thrown when the client sends logically invalid input
 * (bad page size, unknown sort field, end date before start date...). Mapped to HTTP 400.
 */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}