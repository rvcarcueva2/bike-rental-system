-- V5: staff accounts that can sign in to the app (HTTP Basic, checked by Spring Security).
-- Passwords are stored as BCrypt hashes, never as plain text. The first account is created
-- on startup from app.security.initial-user.* in application.properties (see InitialUserSeeder),
-- so no password, not even a hashed one, is kept in this file.

CREATE TABLE users (
    id            INT UNSIGNED  NOT NULL AUTO_INCREMENT,
    username      VARCHAR(50)   NOT NULL,
    password_hash VARCHAR(100)  NOT NULL,
    full_name     VARCHAR(100)  NOT NULL,
    email         VARCHAR(150)  NULL,
    created_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
