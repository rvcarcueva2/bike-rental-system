package com.reycel.bikerental.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

import com.reycel.bikerental.entity.Bike;
import com.reycel.bikerental.entity.Payment;
import com.reycel.bikerental.entity.PaymentMethod;
import com.reycel.bikerental.entity.PaymentStatus;
import com.reycel.bikerental.entity.Rental;
import com.reycel.bikerental.util.Codes;

public final class PaymentDtos {

    private PaymentDtos() {
    }

    /** Base amount comes from the rental's total; the rental must be PENDING. */
    public record CreatePaymentRequest(
            @NotNull(message = "Choose a rental.")
            Integer rentalId,

            @NotNull(message = "Enter the amount paid.")
            @DecimalMin(value = "0.00", message = "Amount paid can't be negative.")
            @Digits(integer = 8, fraction = 2, message = "Use at most 2 decimal places.")
            BigDecimal amountPaid,

            @NotNull(message = "Choose a payment method.")
            PaymentMethod paymentMethod
    ) {
    }

    /**
     * Edits the amount paid (in total) and the method. The extension and overdue fees are
     * worked out by the server from the rental, so they aren't edited here.
     */
    public record UpdatePaymentRequest(
            @NotNull(message = "Enter the amount paid.")
            @DecimalMin(value = "0.00", message = "Amount paid can't be negative.")
            @Digits(integer = 8, fraction = 2, message = "Use at most 2 decimal places.")
            BigDecimal amountPaid,

            @NotNull(message = "Choose a payment method.")
            PaymentMethod paymentMethod
    ) {
    }

    /** The Update Payment drawer's "Settle Fee": pays off the rest of the overdue fee. */
    public record SettleOverdueRequest(
            @NotNull(message = "Select a method before settling the fee.")
            PaymentMethod overdueMethod
    ) {
    }

    /** The Update Payment drawer's "Settle Fee" for an extension: pays off the rest of the extension fee. */
    public record SettleExtensionRequest(
            @NotNull(message = "Select a method before settling the fee.")
            PaymentMethod extensionMethod
    ) {
    }

    public record PaymentResponse(
            Integer id,
            String code,
            Integer rentalId,
            String rentalCode,
            String customerName,
            Integer bikeId,
            String bikeCode,
            String bikeName,
            BigDecimal baseAmount,
            BigDecimal extensionFee,
            BigDecimal extensionPaid,
            BigDecimal overdueFee,
            BigDecimal overduePaid,
            BigDecimal totalAmount,
            BigDecimal amountPaid,
            BigDecimal balance,
            PaymentMethod paymentMethod,
            PaymentMethod extensionMethod,
            PaymentMethod overdueMethod,
            PaymentStatus paymentStatus,
            LocalDateTime paidAt
    ) {

        public static PaymentResponse from(Payment payment) {
            Rental rental = payment.getRental();
            Bike bike = rental.getBike();
            String bikeCode = Codes.bike(bike.getId());
            return new PaymentResponse(
                    payment.getId(),
                    Codes.payment(payment.getId()),
                    rental.getId(),
                    Codes.rental(rental.getId()),
                    rental.getCustomerName(),
                    bike.getId(),
                    bikeCode,
                    "%s (%s)".formatted(bike.getName(), bikeCode),
                    payment.getBaseAmount(),
                    payment.getExtensionFee(),
                    payment.getExtensionPaid(),
                    payment.getOverdueFee(),
                    payment.getOverduePaid(),
                    payment.getTotalAmount(),
                    payment.getAmountPaid(),
                    payment.getBalance(),
                    payment.getPaymentMethod(),
                    payment.getExtensionMethod(),
                    payment.getOverdueMethod(),
                    payment.getPaymentStatus(),
                    payment.getPaidAt());
        }
    }
}
