-- V4: extension fees.
-- Moving a paid rental's expected return later adds hourly rate x extra hours as an
-- extension fee on its payment. Each fee (extension, overdue) is settled on its own,
-- so the payment also records how much of each fee has been paid.
--   total_amount = base_amount + extension_fee + overdue_fee
--   amount_paid  = paid toward the base + extension_paid + overdue_paid

ALTER TABLE payments
    ADD COLUMN extension_fee    DECIMAL(10,2) NOT NULL DEFAULT 0.00 AFTER base_amount,
    ADD COLUMN extension_paid   DECIMAL(10,2) NOT NULL DEFAULT 0.00 AFTER extension_fee,
    ADD COLUMN extension_method ENUM('Cash', 'Bank Transfer', 'GCash') NULL AFTER extension_paid,
    ADD COLUMN overdue_paid     DECIMAL(10,2) NOT NULL DEFAULT 0.00 AFTER overdue_fee;

-- Until now, anything paid beyond the base amount went toward the overdue fee.
UPDATE payments
SET overdue_paid = LEAST(overdue_fee, GREATEST(amount_paid - base_amount, 0));

ALTER TABLE payments DROP CONSTRAINT chk_payments_amounts;

ALTER TABLE payments ADD CONSTRAINT chk_payments_amounts CHECK (
    base_amount >= 0
    AND extension_fee >= 0
    AND extension_paid >= 0
    AND extension_paid <= extension_fee
    AND overdue_fee >= 0
    AND overdue_paid >= 0
    AND overdue_paid <= overdue_fee
    AND total_amount = base_amount + extension_fee + overdue_fee
    AND amount_paid >= extension_paid + overdue_paid
    AND amount_paid <= total_amount
);
