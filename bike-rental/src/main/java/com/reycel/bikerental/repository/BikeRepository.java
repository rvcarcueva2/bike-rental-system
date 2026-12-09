package com.reycel.bikerental.repository;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import com.reycel.bikerental.entity.Bike;

public interface BikeRepository extends JpaRepository<Bike, Integer>, JpaSpecificationExecutor<Bike> {

    boolean existsByCategoryId(Integer categoryId);

    @Override
    @EntityGraph(attributePaths = "category")
    List<Bike> findAll(Specification<Bike> spec, Sort sort);
}
