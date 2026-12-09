package com.reycel.bikerental.service;

import java.nio.charset.StandardCharsets;

import org.jspecify.annotations.NullMarked;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.reycel.bikerental.dto.AuthDtos.ChangePasswordRequest;
import com.reycel.bikerental.dto.AuthDtos.CurrentUserResponse;
import com.reycel.bikerental.entity.AppUser;
import com.reycel.bikerental.exception.ApiException;
import com.reycel.bikerental.repository.AppUserRepository;

/**
 * Loads accounts from the users table for Spring Security. Because this is the app's only
 * UserDetailsService, Spring Boot uses it (with the PasswordEncoder bean) to check every
 * HTTP Basic sign-in, and no longer creates its default "user" with a random password.
 * Non-null by default (JSpecify), matching Spring Security 7's UserDetailsService.
 */
@NullMarked
@Service
@Transactional(readOnly = true)
public class UserAccountService implements UserDetailsService {

    private final AppUserRepository users;
    private final PasswordEncoder passwordEncoder;

    public UserAccountService(AppUserRepository users, PasswordEncoder passwordEncoder) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public UserDetails loadUserByUsername(String username) {
        return users.findByUsername(username)
                .map(user -> User.withUsername(user.getUsername())
                        .password(user.getPasswordHash())
                        .roles("STAFF")
                        .build())
                // Spring Security reports this as a plain bad-credentials error,
                // so the response doesn't reveal which usernames exist.
                .orElseThrow(() -> new UsernameNotFoundException("No account named " + username));
    }

    public CurrentUserResponse currentUser(String username) {
        return CurrentUserResponse.from(find(username));
    }

    /**
     * The request is already signed in with the current password; asking for it again stops
     * someone at an unattended, signed-in screen from taking over the account.
     */
    @Transactional
    public void changePassword(String username, ChangePasswordRequest request) {
        AppUser user = find(username);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            // 400, not 401: a 401 would make the app sign the user out.
            throw ApiException.badRequest("currentPassword", "Your current password is incorrect.");
        }
        if (request.newPassword().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw ApiException.badRequest("newPassword", "This password is too long. Use a shorter one.");
        }
        if (passwordEncoder.matches(request.newPassword(), user.getPasswordHash())) {
            throw ApiException.badRequest("newPassword", "Choose a password different from your current one.");
        }
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
    }

    private AppUser find(String username) {
        return users.findByUsername(username)
                .orElseThrow(() -> ApiException.notFound("Your account no longer exists."));
    }
}
