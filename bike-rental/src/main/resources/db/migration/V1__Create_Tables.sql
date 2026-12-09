-- V1: create the Bike Rental tables.
-- Flyway runs this once, in order, and records it in flyway_schema_history.
-- Never edit this file after it has run: add a new V3__..., V4__... file instead.

-- ---------------------------------------------------------------------------
-- Categories (Mountain Bike, Road Bike, City Cruiser, ...)
-- ---------------------------------------------------------------------------
CREATE TABLE categories (
    id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    name        VARCHAR(100)  NOT NULL,
    description VARCHAR(255)  NULL,
    created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_categories_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Bikes (shown as BK-001, BK-002, ... from id)
-- ---------------------------------------------------------------------------
CREATE TABLE bikes (
    id          INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    category_id INT UNSIGNED  NOT NULL,
    name        VARCHAR(100)  NOT NULL,
    brand       VARCHAR(100)  NOT NULL,
    model       VARCHAR(100)  NOT NULL,
    hourly_rate DECIMAL(10,2) NOT NULL,
    daily_rate  DECIMAL(10,2) NULL,
    status      ENUM('AVAILABLE', 'RENTED', 'MAINTENANCE') NOT NULL DEFAULT 'AVAILABLE',
    created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_bikes_category (category_id),
    KEY idx_bikes_status (status),
    CONSTRAINT fk_bikes_category
        FOREIGN KEY (category_id) REFERENCES categories (id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_bikes_hourly_rate CHECK (hourly_rate > 0),
    CONSTRAINT chk_bikes_daily_rate  CHECK (daily_rate IS NULL OR daily_rate > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Rentals (shown as RNT-0001, ... from id). New rentals start as PENDING.
-- ---------------------------------------------------------------------------
CREATE TABLE rentals (
    id                   INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    bike_id              INT UNSIGNED  NOT NULL,
    customer_name        VARCHAR(150)  NOT NULL,
    rental_date          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expected_return_date DATETIME      NOT NULL,
    actual_return_date   DATETIME      NULL,
    total_amount         DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    status               ENUM('PENDING', 'ACTIVE', 'OVERDUE', 'RETURNED', 'COMPLETED') NOT NULL DEFAULT 'PENDING',
    created_at           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at           DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_rentals_bike (bike_id),
    KEY idx_rentals_status (status),
    CONSTRAINT fk_rentals_bike
        FOREIGN KEY (bike_id) REFERENCES bikes (id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_rentals_total_amount CHECK (total_amount >= 0),
    CONSTRAINT chk_rentals_expected_return CHECK (expected_return_date >= rental_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------------
-- Payments (shown as PAY-0001, ... from id). One payment per rental; settling
-- an overdue fee updates the same row (amount_paid, overdue_method, status).
-- ---------------------------------------------------------------------------
CREATE TABLE payments (
    id             INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    rental_id      INT UNSIGNED  NOT NULL,
    base_amount    DECIMAL(10,2) NOT NULL,
    overdue_fee    DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    total_amount   DECIMAL(10,2) NOT NULL,
    amount_paid    DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    payment_method ENUM('Cash', 'Bank Transfer', 'GCash') NOT NULL DEFAULT 'Cash',
    overdue_method ENUM('Cash', 'Bank Transfer', 'GCash') NULL,
    payment_status ENUM('PAID', 'PARTIAL', 'UNPAID') NOT NULL DEFAULT 'UNPAID',
    paid_at        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_payments_rental (rental_id),
    KEY idx_payments_status (payment_status),
    KEY idx_payments_method (payment_method),
    CONSTRAINT fk_payments_rental
        FOREIGN KEY (rental_id) REFERENCES rentals (id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT chk_payments_amounts CHECK (
        base_amount >= 0
        AND overdue_fee >= 0
        AND total_amount = base_amount + overdue_fee
        AND amount_paid >= 0
        AND amount_paid <= total_amount
    )
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
