package com.reycel.bikerental.util;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** Display codes and money helpers shared by the services. */
public final class Codes {

    private Codes() {
    }

    public static String bike(Integer id) {
        return "BK-%03d".formatted(id);
    }

    public static String rental(Integer id) {
        return "RNT-%04d".formatted(id);
    }

    public static String payment(Integer id) {
        return "PAY-%04d".formatted(id);
    }

    public static BigDecimal money(BigDecimal amount) {
        return amount.setScale(2, RoundingMode.HALF_UP);
    }

    public static String peso(BigDecimal amount) {
        return "₱%,.2f".formatted(amount);
    }
}
