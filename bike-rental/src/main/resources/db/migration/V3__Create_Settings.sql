-- V3: app settings, edited on the Settings page.
-- One row only (id = 1). Late returns cost overdue_fee_amount for every full
-- overdue_fee_interval_minutes past the expected return (default: P50 per 30 minutes).

CREATE TABLE settings (
    id                           INT UNSIGNED     NOT NULL,
    overdue_fee_amount           DECIMAL(10,2)    NOT NULL DEFAULT 50.00,
    overdue_fee_interval_minutes INT UNSIGNED     NOT NULL DEFAULT 30,
    updated_at                   DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT chk_settings_single_row CHECK (id = 1),
    CONSTRAINT chk_settings_overdue_fee_amount CHECK (overdue_fee_amount >= 0),
    CONSTRAINT chk_settings_overdue_fee_interval CHECK (overdue_fee_interval_minutes BETWEEN 1 AND 1440)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO settings (id, overdue_fee_amount, overdue_fee_interval_minutes) VALUES (1, 50.00, 30);
