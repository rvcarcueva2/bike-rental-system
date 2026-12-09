package com.reycel.bikerental.controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

import com.reycel.bikerental.dto.AuthDtos.ChangePasswordRequest;
import com.reycel.bikerental.dto.AuthDtos.CurrentUserResponse;
import com.reycel.bikerental.service.UserAccountService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserAccountService accounts;

    public AuthController(UserAccountService accounts) {
        this.accounts = accounts;
    }

    /**
     * The login page calls this with the typed username and password in the Authorization
     * header: 200 with the user means they're correct, 401 means they aren't.
     */
    @GetMapping("/me")
    public CurrentUserResponse me(Authentication authentication) {
        return accounts.currentUser(authentication.getName());
    }

    /** Changes the signed-in user's password. The app then signs in with the new one. */
    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(Authentication authentication,
                               @Valid @RequestBody ChangePasswordRequest request) {
        accounts.changePassword(authentication.getName(), request);
    }
}
