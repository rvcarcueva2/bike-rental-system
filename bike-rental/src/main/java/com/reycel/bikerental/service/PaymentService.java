package com.reycel.bikerental.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.reycel.bikerental.dto.PaymentDtos.CreatePaymentRequest;
import com.reycel.bikerental.dto.PaymentDtos.PaymentResponse;
import com.reycel.bikerental.dto.PaymentDtos.SettleExtensionRequest;
import com.reycel.bikerental.dto.PaymentDtos.SettleOverdueRequest;
import com.reycel.bikerental.dto.PaymentDtos.UpdatePaymentRequest;
import com.reycel.bikerental.entity.Payment;
import com.reycel.bikerental.entity.PaymentStatus;
import com.reycel.bikerental.entity.Rental;
import com.reycel.bikerental.entity.RentalStatus;
import com.reycel.bikerental.exception.ApiException;
import com.reycel.bikerental.repository.PaymentRepository;
import com.reycel.bikerental.repository.RentalRepository;
import com.reycel.bikerental.util.Codes;

@Service
@Transactional
public class PaymentService {

    private final PaymentRepository payments;
    private final RentalRepository rentals;

    public PaymentService(PaymentRepository payments, RentalRepository rentals) {
        this.payments = payments;
        this.rentals = rentals;
    }

    /** Newest first, like the Payments table. */
    @Transactional(readOnly = true)
    public List<PaymentResponse> findAll(PaymentStatus status) {
        Sort newestFirst = Sort.by(Sort.Direction.DESC, "id");
        List<Payment> found = status == null
                ? payments.findAll(newestFirst)
                : payments.findAllByPaymentStatus(status, newestFirst);
        return found.stream().map(PaymentResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public PaymentResponse findById(Integer id) {
        return PaymentResponse.from(getEntity(id));
    }

    /** Paying a PENDING rental starts it: the rental becomes ACTIVE. */
    public PaymentResponse create(CreatePaymentRequest request) {
        Rental rental = rentals.findById(request.rentalId())
                .orElseThrow(() -> ApiException.badRequest("rentalId", "Choose a rental that exists."));
        if (payments.existsByRentalId(rental.getId())) {
            throw ApiException.conflict("rentalId",
                    "%s already has a payment.".formatted(Codes.rental(rental.getId())));
        }
        if (rental.getStatus() != RentalStatus.PENDING) {
            throw ApiException.badRequest("rentalId", "Only pending rentals can be paid here.");
        }

        Payment payment = new Payment();
        payment.setRental(rental);
        payment.setBaseAmount(rental.getTotalAmount());
        payment.setOverdueFee(new BigDecimal("0.00"));
        payment.setAmountPaid(Codes.money(request.amountPaid()));
        payment.setPaymentMethod(request.paymentMethod());
        payment.setPaidAt(LocalDateTime.now(RentalService.MANILA).truncatedTo(ChronoUnit.MINUTES));
        payment.recalculate();
        requireNotOverpaid(payment);

        rental.setStatus(RentalStatus.ACTIVE);
        return PaymentResponse.from(payments.save(payment));
    }

    public PaymentResponse update(Integer id, UpdatePaymentRequest request) {
        Payment payment = getEntity(id);
        BigDecimal amountPaid = Codes.money(request.amountPaid());
        // Settled fees stay paid: the amount can't drop below what went toward them.
        BigDecimal paidTowardFees = payment.getExtensionPaid().add(payment.getOverduePaid());
        if (amountPaid.compareTo(paidTowardFees) < 0) {
            throw ApiException.badRequest("amountPaid",
                    "Can't be less than the %s already paid toward fees.".formatted(Codes.peso(paidTowardFees)));
        }
        payment.setAmountPaid(amountPaid);
        payment.setPaymentMethod(request.paymentMethod());
        payment.recalculate();
        requireNotOverpaid(payment);
        return PaymentResponse.from(payment);
    }

    public PaymentResponse settleOverdue(Integer id, SettleOverdueRequest request) {
        Payment payment = getEntity(id);
        if (payment.getOverdueFee().signum() <= 0) {
            throw ApiException.badRequest("overdueFee", "This payment has no overdue fee to settle.");
        }
        if (payment.getOverdueBalance().signum() <= 0) {
            throw ApiException.badRequest("overdueFee", "The overdue fee is already settled.");
        }
        payment.settleOverdue(request.overdueMethod());
        return PaymentResponse.from(payment);
    }

    public PaymentResponse settleExtension(Integer id, SettleExtensionRequest request) {
        Payment payment = getEntity(id);
        if (payment.getExtensionFee().signum() <= 0) {
            throw ApiException.badRequest("extensionFee", "This payment has no extension fee to settle.");
        }
        if (payment.getExtensionBalance().signum() <= 0) {
            throw ApiException.badRequest("extensionFee", "The extension fee is already settled.");
        }
        payment.settleExtension(request.extensionMethod());
        return PaymentResponse.from(payment);
    }

    /** Undoes create: an ACTIVE rental goes back to PENDING so it can be paid again. */
    public void delete(Integer id) {
        Payment payment = getEntity(id);
        Rental rental = payment.getRental();
        if (rental.getStatus() == RentalStatus.ACTIVE) {
            rental.setStatus(RentalStatus.PENDING);
        }
        payments.delete(payment);
    }

    private Payment getEntity(Integer id) {
        return payments.findById(id)
                .orElseThrow(() -> ApiException.notFound("Payment %s was not found.".formatted(Codes.payment(id))));
    }

    private void requireNotOverpaid(Payment payment) {
        if (payment.getAmountPaid().compareTo(payment.getTotalAmount()) > 0) {
            throw ApiException.badRequest("amountPaid",
                    "Can't exceed the total of %s.".formatted(Codes.peso(payment.getTotalAmount())));
        }
    }
}
