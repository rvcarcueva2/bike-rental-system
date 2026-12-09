package com.reycel.bikerental.repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.reycel.bikerental.entity.Payment;
import com.reycel.bikerental.entity.PaymentStatus;

public interface PaymentRepository extends JpaRepository<Payment, Integer> {

    boolean existsByRentalId(Integer rentalId);

    Optional<Payment> findByRentalId(Integer rentalId);

    List<Payment> findAllByRentalIdIn(Collection<Integer> rentalIds);

    @Override
    @EntityGraph(attributePaths = {"rental", "rental.bike"})
    List<Payment> findAll(Sort sort);

    @EntityGraph(attributePaths = {"rental", "rental.bike"})
    List<Payment> findAllByPaymentStatus(PaymentStatus status, Sort sort);
}
