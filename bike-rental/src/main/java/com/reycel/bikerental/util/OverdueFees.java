package com.reycel.bikerental.util;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;

/**
 * Late-return rule: the fee amount for every full interval past the expected return.
 * The amount and interval come from Settings (default P50 per 30 minutes). With those,
 * 8:01 for an 8:00 return is late (Overdue) but costs nothing, 8:30 costs P50 and 9:00 costs P100.
 */
public final class OverdueFees {

    private OverdueFees() {
    }

    /** Whole minutes between the expected and actual return, or 0 if not returned or on time. */
    public static long minutesLate(LocalDateTime expectedReturn, LocalDateTime actualReturn) {
        if (actualReturn == null || !actualReturn.isAfter(expectedReturn)) {
            return 0;
        }
        return Duration.between(expectedReturn, actualReturn).toMinutes();
    }

    public static BigDecimal feeFor(long minutesLate, BigDecimal feeAmount, int intervalMinutes) {
        long fullIntervals = minutesLate / intervalMinutes;
        return Codes.money(feeAmount.multiply(BigDecimal.valueOf(fullIntervals)));
    }
}
