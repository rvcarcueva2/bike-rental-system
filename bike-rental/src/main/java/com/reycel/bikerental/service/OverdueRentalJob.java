package com.reycel.bikerental.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Every minute, Active rentals past their expected return are marked Overdue. */
@Component
public class OverdueRentalJob {

    private static final Logger log = LoggerFactory.getLogger(OverdueRentalJob.class);

    private final RentalService rentalService;

    public OverdueRentalJob(RentalService rentalService) {
        this.rentalService = rentalService;
    }

    @Scheduled(fixedDelay = 60_000, initialDelay = 5_000)
    public void markOverdueRentals() {
        int changed = rentalService.markOverdue();
        if (changed > 0) {
            log.info("Marked {} rental(s) Overdue", changed);
        }
    }
}
