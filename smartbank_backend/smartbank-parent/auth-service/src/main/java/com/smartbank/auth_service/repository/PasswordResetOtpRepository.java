package com.smartbank.auth_service.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.smartbank.auth_service.model.PasswordResetOtp;
import java.util.Optional;

public interface PasswordResetOtpRepository extends JpaRepository<PasswordResetOtp, Long> {
    Optional<PasswordResetOtp> findByUsername(String username);
    void deleteByUsername(String username);
}
