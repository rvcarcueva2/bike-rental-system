package com.reycel.bikerental.entity;

public enum RentalStatus {
    PENDING,
    ACTIVE,
    OVERDUE,
    RETURNED,
    COMPLETED;

    /** The bike stays RENTED from the moment a rental is created until it is COMPLETED. */
    public boolean holdsBike() {
        return this != COMPLETED;
    }

    /** RETURNED and COMPLETED rentals have an actual return time; the others don't. */
    public boolean isReturned() {
        return this == RETURNED || this == COMPLETED;
    }
}
