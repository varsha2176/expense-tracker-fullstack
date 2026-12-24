package dev.codeio.ExpenseTracker.dto;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * The single JSON shape used for every error returned by the API.
 * validationErrors is only filled for validation failures (otherwise null).
 */
public record ErrorResponse(
        LocalDateTime timestamp,
        int status,
        String error,
        String message,
        String path,
        Map<String, String> validationErrors
) {
}