package com.reycel.bikerental.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.reycel.bikerental.entity.AppUser;

public interface AppUserRepository extends JpaRepository<AppUser, Integer> {

    /** Case-insensitive, because the column uses utf8mb4_unicode_ci. */
    Optional<AppUser> findByUsername(String username);
}
