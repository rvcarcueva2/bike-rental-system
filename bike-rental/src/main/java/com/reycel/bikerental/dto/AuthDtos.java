package com.reycel.bikerental.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import com.reycel.bikerental.entity.AppUser;

public final class AuthDtos {

    private AuthDtos() {
    }

    /** The signed-in user, shown in the sidebar. Never includes the password hash. */
    public record CurrentUserResponse(String username, String fullName, String email) {
        public static CurrentUserResponse from(AppUser user) {
            return new CurrentUserResponse(user.getUsername(), user.getFullName(), user.getEmail());
        }
    }

    public record ChangePasswordRequest(
            @NotBlank(message = "Enter your current password.")
            String currentPassword,

            // BCrypt only uses the first 72 bytes; the service also checks the byte length.
            @NotBlank(message = "Enter a new password.")
            @Size(min = 8, max = 72, message = "Use 8 to 72 characters.")
            String newPassword) {
    }
}
