package com.reycel.bikerental.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import com.reycel.bikerental.entity.Bike;
import com.reycel.bikerental.entity.PaymentStatus;
import com.reycel.bikerental.entity.Rental;
import com.reycel.bikerental.entity.RentalStatus;
import com.reycel.bikerental.util.Codes;
import com.reycel.bikerental.util.OverdueFees;

public final class RentalDtos {

    private RentalDtos() {
    }

    /** New rentals always start as PENDING; the total is worked out from the bike's hourly rate. */
    public record CreateRentalRequest(
            @NotNull(message = "Choose a bike.")
            Integer bikeId,

            @NotBlank(message = "Enter the customer's name.")
            @Size(max = 150, message = "Name can be at most 150 characters.")
            String customerName,

            /* Optional: defaults to now (Asia/Manila). */
            LocalDateTime rentalDate,

            @NotNull(message = "Enter the expected return date and time.")
            LocalDateTime expectedReturnDate
    ) {
    }

    public record UpdateRentalRequest(
            @NotNull(message = "Choose a bike.")
            Integer bikeId,

            @NotBlank(message = "Enter the customer's name.")
            @Size(max = 150, message = "Name can be at most 150 characters.")
            String customerName,

            @NotNull(message = "Enter the rental date and time.")
            LocalDateTime rentalDate,

            @NotNull(message = "Enter the expected return date and time.")
            LocalDateTime expectedReturnDate,

            /* Only kept for RETURNED/COMPLETED; filled with now when left empty. */
            LocalDateTime actualReturnDate,

            @NotNull(message = "Choose a status.")
            RentalStatus status
    ) {
    }

    public record RentalResponse(
            Integer id,
            String code,
            String customerName,
            Integer bikeId,
            String bikeCode,
            String bikeName,
            LocalDateTime rentalDate,
            LocalDateTime expectedReturnDate,
            LocalDateTime actualReturnDate,
            BigDecimal totalAmount,
            RentalStatus status,
            PaymentStatus paymentStatus,
            // How late the bike came back (0 if on time or not returned).
            long minutesLate
    ) {

        public static RentalResponse from(Rental rental, PaymentStatus paymentStatus) {
            Bike bike = rental.getBike();
            String bikeCode = Codes.bike(bike.getId());
            return new RentalResponse(
                    rental.getId(),
                    Codes.rental(rental.getId()),
                    rental.getCustomerName(),
                    bike.getId(),
                    bikeCode,
                    "%s (%s)".formatted(bike.getName(), bikeCode),
                    rental.getRentalDate(),
                    rental.getExpectedReturnDate(),
                    rental.getActualReturnDate(),
                    rental.getTotalAmount(),
                    rental.getStatus(),
                    paymentStatus == null ? PaymentStatus.UNPAID : paymentStatus,
                    OverdueFees.minutesLate(rental.getExpectedReturnDate(), rental.getActualReturnDate()));
        }
    }
}
