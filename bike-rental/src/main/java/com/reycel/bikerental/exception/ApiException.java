package com.reycel.bikerental.exception;

import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpStatus;

/**
 * Business-rule error returned to the client as a ProblemDetail.
 * When {@code field} is set, the response also carries {@code errors: {field: message}}
 * so the frontend can show the message under that input.
 */
public class ApiException extends RuntimeException {

    private final HttpStatus status;
    private final @Nullable String field;

    public ApiException(HttpStatus status, String message, @Nullable String field) {
        super(message);
        this.status = status;
        this.field = field;
    }

    public static ApiException notFound(String message) {
        return new ApiException(HttpStatus.NOT_FOUND, message, null);
    }

    public static ApiException badRequest(String field, String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, message, field);
    }

    /** Pass {@code null} as the field when the conflict isn't about one input. */
    public static ApiException conflict(@Nullable String field, String message) {
        return new ApiException(HttpStatus.CONFLICT, message, field);
    }

    public HttpStatus getStatus() {
        return status;
    }

    public @Nullable String getField() {
        return field;
    }
}
