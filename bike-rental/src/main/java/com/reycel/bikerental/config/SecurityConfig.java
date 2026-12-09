package com.reycel.bikerental.config;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

/**
 * HTTP Basic authentication for the whole API. The React app sends
 * {@code Authorization: Basic base64(username:password)} with every request.
 * Accounts come from the users table (UserAccountService).
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) {
        http
                // Uses the CorsConfigurationSource bean from WebConfig, before authentication,
                // so browser preflight (OPTIONS) requests aren't rejected for having no credentials.
                .cors(Customizer.withDefaults())
                // No cookies or sessions: credentials travel in the Authorization header,
                // which another site can't make the browser send, so CSRF tokens aren't needed.
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .requestCache(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable)
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        // Spring Boot's error page, used when a request fails for another reason.
                        .requestMatchers("/error").permitAll()
                        .anyRequest().authenticated())
                .httpBasic(basic -> basic.authenticationEntryPoint(SecurityConfig::unauthorized))
                .exceptionHandling(errors -> errors.authenticationEntryPoint(SecurityConfig::unauthorized));
        return http.build();
    }

    /** BCrypt, stored with a {bcrypt} prefix so the algorithm can be changed later. */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }

    /**
     * 401 as ProblemDetail JSON, like the API's other errors. It deliberately leaves out the
     * {@code WWW-Authenticate: Basic} header: with it, the browser would show its own
     * sign-in popup on top of the app's login page.
     */
    private static void unauthorized(HttpServletRequest request,
                                     HttpServletResponse response,
                                     AuthenticationException ex) throws IOException {
        boolean triedToSignIn = request.getHeader(HttpHeaders.AUTHORIZATION) != null;
        String detail = triedToSignIn ? "Incorrect username or password." : "Sign in to continue.";

        response.setStatus(HttpStatus.UNAUTHORIZED.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8);
        response.getWriter().write("""
                {"type":"about:blank","title":"Unauthorized","status":401,"detail":"%s","instance":"%s"}"""
                .formatted(detail, request.getRequestURI().replace("\"", "")));
    }
}
