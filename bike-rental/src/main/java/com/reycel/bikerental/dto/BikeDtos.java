package com.reycel.bikerental.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import com.reycel.bikerental.entity.Bike;
import com.reycel.bikerental.entity.BikeStatus;
import com.reycel.bikerental.util.Codes;

public final class BikeDtos {

    private BikeDtos() {
    }

    public record BikeRequest(
            @NotNull(message = "Choose a category.")
            Integer categoryId,

            @NotBlank(message = "Enter a bike name.")
            @Size(max = 100, message = "Name can be at most 100 characters.")
            String name,

            @NotBlank(message = "Enter a brand.")
            @Size(max = 100, message = "Brand can be at most 100 characters.")
            String brand,

            @NotBlank(message = "Enter a model.")
            @Size(max = 100, message = "Model can be at most 100 characters.")
            String model,

            @NotNull(message = "Enter an hourly rate.")
            @DecimalMin(value = "0.01", message = "Hourly rate must be more than 0.")
            @Digits(integer = 8, fraction = 2, message = "Use at most 2 decimal places.")
            BigDecimal hourlyRate,

            @DecimalMin(value = "0.01", message = "Daily rate must be more than 0.")
            @Digits(integer = 8, fraction = 2, message = "Use at most 2 decimal places.")
            BigDecimal dailyRate,

            /* Optional on create (defaults to AVAILABLE). RENTED is managed by rentals. */
            BikeStatus status
    ) {
    }

    public record BikeResponse(
            Integer id,
            String code,
            Integer categoryId,
            String categoryName,
            String name,
            String brand,
            String model,
            BigDecimal hourlyRate,
            BigDecimal dailyRate,
            BikeStatus status
    ) {

        public static BikeResponse from(Bike bike) {
            return new BikeResponse(
                    bike.getId(),
                    Codes.bike(bike.getId()),
                    bike.getCategory().getId(),
                    bike.getCategory().getName(),
                    bike.getName(),
                    bike.getBrand(),
                    bike.getModel(),
                    bike.getHourlyRate(),
                    bike.getDailyRate(),
                    bike.getStatus());
        }
    }
}
