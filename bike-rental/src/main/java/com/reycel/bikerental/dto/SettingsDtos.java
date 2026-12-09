package com.reycel.bikerental.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import com.reycel.bikerental.entity.Settings;

public final class SettingsDtos {

    private SettingsDtos() {
    }

    public record SettingsRequest(
            @NotNull(message = "Enter the overdue fee amount.")
            @DecimalMin(value = "0.00", message = "The fee can't be negative.")
            @DecimalMax(value = "100000.00", message = "The fee can be at most ₱100,000.00.")
            @Digits(integer = 6, fraction = 2, message = "Use at most 2 decimal places.")
            BigDecimal overdueFeeAmount,

            @NotNull(message = "Enter how many minutes each fee covers.")
            @Min(value = 1, message = "Use at least 1 minute.")
            @Max(value = 1440, message = "Use at most 1440 minutes (24 hours).")
            Integer overdueFeeIntervalMinutes
    ) {
    }

    public record SettingsResponse(BigDecimal overdueFeeAmount, Integer overdueFeeIntervalMinutes) {

        public static SettingsResponse from(Settings settings) {
            return new SettingsResponse(settings.getOverdueFeeAmount(), settings.getOverdueFeeIntervalMinutes());
        }
    }
}
