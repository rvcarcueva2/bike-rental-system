package com.reycel.bikerental.entity;

import java.math.BigDecimal;

public enum PaymentStatus {
    PAID,
    PARTIAL,
    UNPAID;

    /** Same rule as the Add Payment drawer. */
    public static PaymentStatus of(BigDecimal amountPaid, BigDecimal totalAmount) {
        if (amountPaid.compareTo(totalAmount) >= 0) {
            return PAID;
        }
        return amountPaid.signum() > 0 ? PARTIAL : UNPAID;
    }
}
