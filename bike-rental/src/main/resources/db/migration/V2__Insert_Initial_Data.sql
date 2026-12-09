-- V2: sample data that matches the frontend mock records.
-- IDs are explicit so the screen codes match: BK-001, RNT-0001, PAY-0001, ...

-- ---------------------------------------------------------------------------
-- Categories
-- ---------------------------------------------------------------------------
INSERT INTO categories (id, name, description) VALUES
    (1, 'Mountain Bike', 'Trail and off-road bikes with suspension and rugged tires'),
    (2, 'Road Bike',     'Lightweight drop-bar bikes built for paved roads and speed'),
    (3, 'City Cruiser',  'Upright, comfortable bikes suited for casual city rides');

-- ---------------------------------------------------------------------------
-- Bikes
-- A bike stays RENTED from the moment a rental is created until that rental is
-- COMPLETED (same rule as the Rentals page). BK-006 is extra so at least one
-- bike is AVAILABLE for new rentals.
-- ---------------------------------------------------------------------------
INSERT INTO bikes (id, category_id, name, brand, model, hourly_rate, daily_rate, status) VALUES
    (1, 1, 'Trailblazer Pro', 'Trek',        'Marlin 7', 120.00, 650.00, 'RENTED'),      -- RNT-0001 (Active)
    (2, 2, 'Velocity Aero',   'Specialized', 'Allez E5', 150.00, 800.00, 'RENTED'),      -- RNT-0003 (Pending)
    (3, 1, 'Ridge Runner',    'Giant',       'Talon 2',  110.00, 600.00, 'RENTED'),      -- RNT-0002 (Overdue)
    (4, 3, 'Breeze Commuter', 'Polygon',     'Path 2',    90.00, 480.00, 'RENTED'),      -- RNT-0004 (Returned, awaiting inspection)
    (5, 1, 'Summit Hardtail', 'Cannondale',  'Trail 5',  125.00, 675.00, 'MAINTENANCE'),
    (6, 3, 'Urban Glide',     'Giant',       'Escape 3',  95.00, 500.00, 'AVAILABLE');

-- ---------------------------------------------------------------------------
-- Rentals (total_amount = hourly_rate x rented hours)
-- ---------------------------------------------------------------------------
INSERT INTO rentals (id, bike_id, customer_name, rental_date, expected_return_date, actual_return_date, total_amount, status) VALUES
    (1, 1, 'Juan Dela Cruz',   '2026-12-08 08:30:00', '2026-12-08 13:30:00', NULL,                  600.00, 'ACTIVE'),     -- 5h x 120
    (2, 3, 'Maria Clara',      '2026-12-07 09:00:00', '2026-12-07 14:00:00', NULL,                  550.00, 'OVERDUE'),    -- 5h x 110
    (3, 2, 'Jose Rizal',       '2026-12-08 10:15:00', '2026-12-08 14:15:00', NULL,                  600.00, 'PENDING'),    -- 4h x 150
    (4, 4, 'Andres Bonifacio', '2026-12-08 07:00:00', '2026-12-08 11:00:00', '2026-12-08 10:50:00', 360.00, 'RETURNED'),   -- 4h x 90
    (5, 1, 'Gabriela Silang',  '2026-12-06 13:00:00', '2026-12-06 17:00:00', '2026-12-06 16:55:00', 480.00, 'COMPLETED');  -- 4h x 120

-- ---------------------------------------------------------------------------
-- Payments (one per rental; RNT-0003 is Pending, so it has no payment yet)
-- ---------------------------------------------------------------------------
INSERT INTO payments (id, rental_id, base_amount, overdue_fee, total_amount, amount_paid, payment_method, overdue_method, payment_status, paid_at) VALUES
    (1, 1, 600.00,   0.00, 600.00, 600.00, 'GCash',         NULL, 'PAID',    '2026-12-08 08:30:00'),
    (2, 2, 550.00, 120.00, 670.00, 550.00, 'Cash',          NULL, 'PARTIAL', '2026-12-07 09:00:00'),  -- overdue fee still to settle
    (3, 4, 360.00,   0.00, 360.00, 360.00, 'Bank Transfer', NULL, 'PAID',    '2026-12-08 07:00:00'),
    (4, 5, 480.00,   0.00, 480.00, 480.00, 'Cash',          NULL, 'PAID',    '2026-12-06 13:00:00');
