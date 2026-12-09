package com.reycel.bikerental.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.reycel.bikerental.entity.AppUser;
import com.reycel.bikerental.repository.AppUserRepository;

/**
 * Creates the first account from app.security.initial-user.* when the users table is empty,
 * so there is always someone who can sign in. It never changes an account that already exists.
 */
@Component
public class InitialUserSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(InitialUserSeeder.class);

    private final AppUserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final String username;
    private final String password;
    private final String fullName;
    private final String email;

    public InitialUserSeeder(AppUserRepository users,
                             PasswordEncoder passwordEncoder,
                             @Value("${app.security.initial-user.username:}") String username,
                             @Value("${app.security.initial-user.password:}") String password,
                             @Value("${app.security.initial-user.full-name:}") String fullName,
                             @Value("${app.security.initial-user.email:}") String email) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.username = username.trim();
        this.password = password;
        this.fullName = fullName.trim();
        this.email = email.trim();
    }

    @Override
    public void run(ApplicationArguments args) {
        if (users.count() > 0) {
            return;
        }
        if (username.isEmpty() || password.isEmpty()) {
            log.warn("No accounts exist and app.security.initial-user.username/password aren't set, "
                    + "so nobody can sign in.");
            return;
        }

        AppUser user = new AppUser();
        user.setUsername(username);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setFullName(fullName.isEmpty() ? username : fullName);
        user.setEmail(email.isEmpty() ? null : email);
        users.save(user);
        log.info("Created the first account '{}' from app.security.initial-user.*.", username);
    }
}
