package com.reycel.bikerental.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** The single settings row (id = 1). */
@Entity
@Table(name = "settings")
public class Settings {

    public static final int ID = 1;

    // Always the one row. Hibernate writes this field by reflection when loading, so it must stay
    // a non-final field (JPA doesn't allow final persistent fields) even though IntelliJ can't see that.
    @Id
    @SuppressWarnings({"FieldMayBeFinal", "FieldCanBeLocal"})
    private Integer id = ID;

    @Column(name = "overdue_fee_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal overdueFeeAmount;

    @Column(name = "overdue_fee_interval_minutes", nullable = false)
    private Integer overdueFeeIntervalMinutes;

    public Integer getId() {
        return id;
    }

    public BigDecimal getOverdueFeeAmount() {
        return overdueFeeAmount;
    }

    public void setOverdueFeeAmount(BigDecimal overdueFeeAmount) {
        this.overdueFeeAmount = overdueFeeAmount;
    }

    public Integer getOverdueFeeIntervalMinutes() {
        return overdueFeeIntervalMinutes;
    }

    public void setOverdueFeeIntervalMinutes(Integer overdueFeeIntervalMinutes) {
        this.overdueFeeIntervalMinutes = overdueFeeIntervalMinutes;
    }
}
