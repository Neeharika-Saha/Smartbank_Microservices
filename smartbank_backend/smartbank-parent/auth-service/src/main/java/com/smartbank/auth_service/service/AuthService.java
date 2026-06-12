package com.smartbank.auth_service.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import lombok.RequiredArgsConstructor;
import com.smartbank.auth_service.repository.UserRepository;
import com.smartbank.auth_service.repository.PasswordResetOtpRepository;
import com.smartbank.auth_service.client.UserClient;
import com.smartbank.auth_service.model.PasswordResetOtp;
import com.smartbank.auth_service.security.JwtUtil;
import com.smartbank.auth_service.dto.RegisterRequest;
import com.smartbank.auth_service.model.Role;
import com.smartbank.auth_service.model.User;
import com.smartbank.auth_service.dto.LoginRequest;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordResetOtpRepository passwordResetOtpRepository;
    private final UserClient userClient;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public String register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username is already taken: " + request.getUsername());
        }

        Role userRole = Role.USER;
        if (request.getRole() != null && !request.getRole().trim().isEmpty()) {
            try {
                userRole = Role.valueOf(request.getRole().toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new IllegalArgumentException("Invalid role specified: " + request.getRole());
            }
        }

        User user = User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(userRole)
                .build();

        userRepository.save(user);

        return "User registered successfully";
    }

    public String login(LoginRequest request) {

        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        return jwtUtil.generateToken(user.getUsername(), user.getRole().name());
    }

    @Transactional
    public void requestPasswordResetOtp(String username) {
        // 1. Verify user exists
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + username));

        // 2. Fetch profile from user-service
        UserClient.UserProfileResponse profile;
        try {
            profile = userClient.getProfile(username, "admin", "ADMIN");
        } catch (Exception e) {
            throw new IllegalArgumentException("No user profile found for username: " + username + ". Please complete your profile first.");
        }

        if (profile == null || profile.getEmail() == null || profile.getEmail().trim().isEmpty()) {
            throw new IllegalArgumentException("No user profile email found for username: " + username);
        }

        // 3. Generate 6-digit OTP
        String otp = String.format("%06d", (int) (Math.random() * 1000000));
        LocalDateTime expiryTime = LocalDateTime.now().plusMinutes(5);

        // 4. Save/Update OTP in repository
        PasswordResetOtp resetOtp = passwordResetOtpRepository.findByUsername(username)
                .orElse(new PasswordResetOtp());
        resetOtp.setUsername(username);
        resetOtp.setOtp(otp);
        resetOtp.setExpiryTime(expiryTime);
        passwordResetOtpRepository.save(resetOtp);

        // 5. Send notification
        try {
            userClient.sendNotification("ADMIN", new UserClient.NotificationRequest(
                    username,
                    "SmartBank OTP Code",
                    "Your password reset OTP code is " + otp + ". It is valid for 5 minutes."
            ));
        } catch (Exception e) {
            System.err.println("Failed to dispatch OTP notification: " + e.getMessage());
        }
    }

    @Transactional
    public void resetPassword(String username, String otp, String newPassword) {
        // 1. Verify user exists
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + username));

        // 2. Retrieve OTP
        PasswordResetOtp resetOtp = passwordResetOtpRepository.findByUsername(username)
                .orElseThrow(() -> new IllegalArgumentException("Invalid OTP code"));

        // 3. Validate OTP matches and is not expired
        if (!resetOtp.getOtp().equals(otp)) {
            throw new IllegalArgumentException("Invalid OTP code");
        }
        if (resetOtp.getExpiryTime().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("OTP code has expired");
        }

        // 4. Update password
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // 5. Delete OTP
        passwordResetOtpRepository.delete(resetOtp);

        // 6. Send confirmation
        try {
            userClient.sendNotification("ADMIN", new UserClient.NotificationRequest(
                    username,
                    "Password Reset Successful",
                    "Your password has been successfully reset. If you did not request this, please contact support immediately."
            ));
        } catch (Exception e) {
            System.err.println("Failed to dispatch password reset confirmation notification: " + e.getMessage());
        }
    }
}