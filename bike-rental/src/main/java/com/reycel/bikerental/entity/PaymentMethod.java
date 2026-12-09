package com.reycel.bikerental.entity;

import java.util.Arrays;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

/** Stored and sent as the label the UI shows: "Cash", "Bank Transfer", "GCash". */
public enum PaymentMethod {
    CASH("Cash"),
    BANK_TRANSFER("Bank Transfer"),
    GCASH("GCash");

    private final String label;

    PaymentMethod(String label) {
        this.label = label;
    }

    @JsonValue
    public String getLabel() {
        return label;
    }

    /** Accepts the label ("Bank Transfer") or the constant name ("BANK_TRANSFER"). */
    @JsonCreator
    public static PaymentMethod from(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return Arrays.stream(values())
                .filter(m -> m.label.equalsIgnoreCase(trimmed) || m.name().equalsIgnoreCase(trimmed))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException(
                        "Unknown payment method \"%s\". Use Cash, Bank Transfer or GCash.".formatted(value)));
    }

    /** Used by {@code @Convert} on the Payment fields. */
    @Converter
    public static class DbConverter implements AttributeConverter<PaymentMethod, String> {

        @Override
        public String convertToDatabaseColumn(PaymentMethod method) {
            return method == null ? null : method.label;
        }

        @Override
        public PaymentMethod convertToEntityAttribute(String value) {
            return from(value);
        }
    }
}
