package com.reycel.bikerental.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "payments")
public class Payment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "rental_id", nullable = false, unique = true)
    private Rental rental;

    @Column(name = "base_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal baseAmount;

    // Added when a paid rental's expected return moves later: hourly rate x extra hours.
    @Column(name = "extension_fee", nullable = false, precision = 10, scale = 2)
    private BigDecimal extensionFee = new BigDecimal("0.00");

    /** How much of the extension fee has been paid (part of amountPaid). */
    @Column(name = "extension_paid", nullable = false, precision = 10, scale = 2)
    private BigDecimal extensionPaid = new BigDecimal("0.00");

    @Convert(converter = PaymentMethod.DbConverter.class)
    @Column(name = "extension_method")
    private PaymentMethod extensionMethod;

    @Column(name = "overdue_fee", nullable = false, precision = 10, scale = 2)
    private BigDecimal overdueFee = new BigDecimal("0.00");

    /** How much of the overdue fee has been paid (part of amountPaid). */
    @Column(name = "overdue_paid", nullable = false, precision = 10, scale = 2)
    private BigDecimal overduePaid = new BigDecimal("0.00");

    @Column(name = "total_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAmount;

    @Column(name = "amount_paid", nullable = false, precision = 10, scale = 2)
    private BigDecimal amountPaid = new BigDecimal("0.00");

    @Convert(converter = PaymentMethod.DbConverter.class)
    @Column(name = "payment_method", nullable = false)
    private PaymentMethod paymentMethod = PaymentMethod.CASH;

    @Convert(converter = PaymentMethod.DbConverter.class)
    @Column(name = "overdue_method")
    private PaymentMethod overdueMethod;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status", nullable = false)
    private PaymentStatus paymentStatus = PaymentStatus.UNPAID;

    @Column(name = "paid_at", nullable = false)
    private LocalDateTime paidAt;

    /** Keeps total = base + extension fee + overdue fee and the status in step with the amounts. */
    public void recalculate() {
        totalAmount = baseAmount.add(extensionFee).add(overdueFee);
        paymentStatus = PaymentStatus.of(amountPaid, totalAmount);
    }

    public BigDecimal getBalance() {
        return totalAmount.subtract(amountPaid);
    }

    public BigDecimal getExtensionBalance() {
        return extensionFee.subtract(extensionPaid);
    }

    public BigDecimal getOverdueBalance() {
        return overdueFee.subtract(overduePaid);
    }

    /** Pays the rest of the extension fee: it's added to the amount paid. */
    public void settleExtension(PaymentMethod method) {
        amountPaid = amountPaid.add(getExtensionBalance());
        extensionPaid = extensionFee;
        extensionMethod = method;
        recalculate();
    }

    /** Pays the rest of the overdue fee: it's added to the amount paid. */
    public void settleOverdue(PaymentMethod method) {
        amountPaid = amountPaid.add(getOverdueBalance());
        overduePaid = overdueFee;
        overdueMethod = method;
        recalculate();
    }

    public Integer getId() {
        return id;
    }

    public Rental getRental() {
        return rental;
    }

    public void setRental(Rental rental) {
        this.rental = rental;
    }

    public BigDecimal getBaseAmount() {
        return baseAmount;
    }

    public void setBaseAmount(BigDecimal baseAmount) {
        this.baseAmount = baseAmount;
    }

    public BigDecimal getExtensionFee() {
        return extensionFee;
    }

    public void setExtensionFee(BigDecimal extensionFee) {
        this.extensionFee = extensionFee;
    }

    public BigDecimal getExtensionPaid() {
        return extensionPaid;
    }

    public PaymentMethod getExtensionMethod() {
        return extensionMethod;
    }

    public void setExtensionMethod(PaymentMethod extensionMethod) {
        this.extensionMethod = extensionMethod;
    }

    public BigDecimal getOverdueFee() {
        return overdueFee;
    }

    public BigDecimal getOverduePaid() {
        return overduePaid;
    }

    public void setOverdueFee(BigDecimal overdueFee) {
        this.overdueFee = overdueFee;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public BigDecimal getAmountPaid() {
        return amountPaid;
    }

    public void setAmountPaid(BigDecimal amountPaid) {
        this.amountPaid = amountPaid;
    }

    public PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(PaymentMethod paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public PaymentMethod getOverdueMethod() {
        return overdueMethod;
    }

    public void setOverdueMethod(PaymentMethod overdueMethod) {
        this.overdueMethod = overdueMethod;
    }

    public PaymentStatus getPaymentStatus() {
        return paymentStatus;
    }

    public LocalDateTime getPaidAt() {
        return paidAt;
    }

    public void setPaidAt(LocalDateTime paidAt) {
        this.paidAt = paidAt;
    }
}
