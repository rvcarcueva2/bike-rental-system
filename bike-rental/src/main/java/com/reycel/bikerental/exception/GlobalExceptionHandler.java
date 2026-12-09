package com.reycel.bikerental.exception;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;

import org.jspecify.annotations.Nullable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import tools.jackson.core.JacksonException;

/**
 * Every error is returned as RFC 9457 ProblemDetail JSON. Field-level problems add
 * {@code "errors": {"fieldName": "message"}} for inline form errors.
 */
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @SuppressWarnings("unused") // called by Spring through @ExceptionHandler
    @ExceptionHandler(ApiException.class)
    public ProblemDetail handleApiException(ApiException ex) {
        String message = Objects.requireNonNullElse(ex.getMessage(), "The request couldn't be completed.");
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(ex.getStatus(), message);
        String field = ex.getField();
        if (field != null) {
            problem.setProperty("errors", Map.of(field, message));
        }
        return problem;
    }

    @SuppressWarnings("unused") // called by Spring through @ExceptionHandler
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ProblemDetail handleDataIntegrity(DataIntegrityViolationException ex) {
        // The client gets a plain message; the database's own reason goes to the server log.
        log.warn("Data integrity violation: {}", ex.getMostSpecificCause().getMessage());
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
                "The record conflicts with existing data or is still in use.");
    }

    /** Unreadable JSON, or a value of the wrong kind such as "Paypal" for a payment method. */
    @Override
    protected @Nullable ResponseEntity<Object> handleHttpMessageNotReadable(HttpMessageNotReadableException ex,
                                                                  HttpHeaders headers,
                                                                  HttpStatusCode status,
                                                                  WebRequest request) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST,
                "The request body isn't valid JSON for this endpoint.");

        String field = null;
        for (Throwable t = ex.getCause(); t != null && field == null; t = t.getCause()) {
            if (t instanceof JacksonException jackson && !jackson.getPath().isEmpty()) {
                field = jackson.getPath().getLast().getPropertyName();
            }
        }
        if (field != null) {
            // PaymentMethod.from(...) explains the allowed values in its IllegalArgumentException.
            Throwable root = ex.getMostSpecificCause();
            String message = root instanceof IllegalArgumentException && root.getMessage() != null
                    ? root.getMessage()
                    : "This value isn't valid.";
            problem.setDetail("Some fields are invalid.");
            problem.setProperty("errors", Map.of(field, message));
        }
        return handleExceptionInternal(ex, problem, headers, status, request);
    }

    @Override
    protected @Nullable ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
                                                                  HttpHeaders headers,
                                                                  HttpStatusCode status,
                                                                  WebRequest request) {
        Map<String, String> errors = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors()
                .forEach(error -> errors.putIfAbsent(error.getField(),
                        Objects.requireNonNullElse(error.getDefaultMessage(), "This value isn't valid.")));

        ProblemDetail problem = ex.getBody();
        problem.setDetail("Some fields are invalid.");
        problem.setProperty("errors", errors);
        return handleExceptionInternal(ex, problem, headers, status, request);
    }
}
