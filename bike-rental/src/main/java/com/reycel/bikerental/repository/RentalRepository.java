package com.reycel.bikerental.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import com.reycel.bikerental.entity.Rental;
import com.reycel.bikerental.entity.RentalStatus;

public interface RentalRepository extends JpaRepository<Rental, Integer> {

    boolean existsByBikeId(Integer bikeId);

    @Override
    @EntityGraph(attributePaths = "bike")
    List<Rental> findAll(Sort sort);

    @EntityGraph(attributePaths = "bike")
    List<Rental> findAllByStatus(RentalStatus status, Sort sort);

    List<Rental> findAllByStatusAndExpectedReturnDateBefore(RentalStatus status, LocalDateTime time);
}
