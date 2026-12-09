package com.reycel.bikerental.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.reycel.bikerental.entity.Settings;

public interface SettingsRepository extends JpaRepository<Settings, Integer> {
}
