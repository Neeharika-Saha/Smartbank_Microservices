package com.smartbank.user_service.service;

import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import com.smartbank.user_service.repository.UserProfileRepository;
import com.smartbank.user_service.model.UserProfile;

@Service
@RequiredArgsConstructor
public class UserProfileService {

    private final UserProfileRepository repository;

    public UserProfile createProfile(UserProfile profile) {
        if (repository.existsByUsername(profile.getUsername())) {
            throw new IllegalArgumentException(
                    "User profile already exists for username: " + profile.getUsername());
        }
        if (repository.existsByEmail(profile.getEmail())) {
            throw new IllegalArgumentException(
                    "Email is already registered to another account: " + profile.getEmail());
        }
        if (repository.existsByPhone(profile.getPhone())) {
            throw new IllegalArgumentException(
                    "Phone number is already registered to another account: " + profile.getPhone());
        }
        return repository.save(profile);
    }

    public UserProfile getByUsername(String username) {
        return repository.findByUsername(username);
    }

    public UserProfile updateProfile(String username, UserProfile updatedProfile) {
        UserProfile existing = repository.findByUsername(username);
        if (existing == null) {
            throw new IllegalArgumentException("User profile not found for username: " + username);
        }

        // Validate email uniqueness only if it has changed
        if (!existing.getEmail().equalsIgnoreCase(updatedProfile.getEmail())) {
            if (repository.existsByEmail(updatedProfile.getEmail())) {
                throw new IllegalArgumentException(
                        "Email is already registered to another account: " + updatedProfile.getEmail());
            }
        }

        // Validate phone uniqueness only if it has changed
        if (!existing.getPhone().equals(updatedProfile.getPhone())) {
            if (repository.existsByPhone(updatedProfile.getPhone())) {
                throw new IllegalArgumentException(
                        "Phone number is already registered to another account: " + updatedProfile.getPhone());
            }
        }

        existing.setFullName(updatedProfile.getFullName());
        existing.setEmail(updatedProfile.getEmail());
        existing.setPhone(updatedProfile.getPhone());
        return repository.save(existing);
    }
}
