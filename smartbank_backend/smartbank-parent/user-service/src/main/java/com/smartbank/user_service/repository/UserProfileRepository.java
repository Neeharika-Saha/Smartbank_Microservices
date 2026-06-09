package com.smartbank.user_service.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.smartbank.user_service.model.UserProfile;

public interface UserProfileRepository extends JpaRepository<UserProfile, Long> {

    UserProfile findByUsername(String username);

    boolean existsByUsername(String username);

    boolean existsByEmail(String email);

    boolean existsByPhone(String phone);
}
