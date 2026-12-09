package com.reycel.bikerental.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.reycel.bikerental.entity.Category;

public interface CategoryRepository extends JpaRepository<Category, Integer> {

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Integer id);
}
