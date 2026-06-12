package com.smartbank.auth_service.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.Data;

import com.smartbank.auth_service.service.AuthService;
import com.smartbank.auth_service.dto.RegisterRequest;
import com.smartbank.auth_service.dto.LoginRequest;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public String register(
            @RequestHeader(value = "X-User-Role", required = false) String loggedInRole,
            @Valid @RequestBody RegisterRequest request) {
        if (request.getRole() != null && "ADMIN".equalsIgnoreCase(request.getRole())) {
            if (!"ADMIN".equals(loggedInRole)) {
                throw new RuntimeException("Access Denied: Only ADMIN can register another ADMIN");
            }
        }
        return authService.register(request);
    }

    @PostMapping("/login")
    public String login(@RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @PostMapping("/forgot-password/request")
    public ResponseEntity<String> requestOtp(@RequestParam String username) {
        authService.requestPasswordResetOtp(username);
        return ResponseEntity.ok("OTP sent successfully to your registered email");
    }

    @PostMapping("/forgot-password/reset")
    public ResponseEntity<String> resetPassword(@RequestBody ResetPasswordRequest request) {
        authService.resetPassword(request.getUsername(), request.getOtp(), request.getNewPassword());
        return ResponseEntity.ok("Password reset successfully");
    }
}

@Data
class ResetPasswordRequest {
    private String username;
    private String otp;
    private String newPassword;
}