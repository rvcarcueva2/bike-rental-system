package com.reycel.bikerental.service;

import java.math.BigDecimal;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.reycel.bikerental.dto.SettingsDtos.SettingsRequest;
import com.reycel.bikerental.dto.SettingsDtos.SettingsResponse;
import com.reycel.bikerental.entity.Settings;
import com.reycel.bikerental.exception.ApiException;
import com.reycel.bikerental.repository.SettingsRepository;
import com.reycel.bikerental.util.Codes;
import com.reycel.bikerental.util.OverdueFees;

@Service
@Transactional
public class SettingsService {

    private final SettingsRepository settings;

    public SettingsService(SettingsRepository settings) {
        this.settings = settings;
    }

    @Transactional(readOnly = true)
    public SettingsResponse get() {
        return SettingsResponse.from(getEntity());
    }

    public SettingsResponse update(SettingsRequest request) {
        Settings current = getEntity();
        current.setOverdueFeeAmount(Codes.money(request.overdueFeeAmount()));
        current.setOverdueFeeIntervalMinutes(request.overdueFeeIntervalMinutes());
        return SettingsResponse.from(current);
    }

    /** The fee for a late return, using the saved amount and interval. */
    @Transactional(readOnly = true)
    public BigDecimal overdueFeeFor(long minutesLate) {
        Settings current = getEntity();
        return OverdueFees.feeFor(minutesLate, current.getOverdueFeeAmount(), current.getOverdueFeeIntervalMinutes());
    }

    private Settings getEntity() {
        return settings.findById(Settings.ID)
                .orElseThrow(() -> ApiException.notFound("Settings are missing. Run the V3 migration."));
    }
}
