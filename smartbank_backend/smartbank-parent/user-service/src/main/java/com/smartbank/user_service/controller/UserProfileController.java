package com.smartbank.user_service.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import lombok.RequiredArgsConstructor;
import com.smartbank.user_service.model.UserProfile;
import com.smartbank.user_service.service.UserProfileService;
import com.smartbank.user_service.service.NotificationService;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserProfileController {

    private final UserProfileService service;
    private final NotificationService notificationService;

    /**
     * Create a user profile.
     * - ADMIN can create a profile for any username.
     * - USER can only create their own profile (username must match X-User-Name).
     */
    @PostMapping
    public ResponseEntity<?> create(
            @RequestHeader(value = "X-User-Name", required = false) String loggedInUser,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @Valid @RequestBody UserProfile profile) {

        System.out.println("X-User-Name: " + loggedInUser + " | X-User-Role: " + role);

        // Guard: headers missing (direct call without gateway)
        if (role == null || loggedInUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Missing authentication headers. Route through API Gateway.");
        }

        // ADMIN can create any profile; USER can only create their own
        if ("USER".equalsIgnoreCase(role) && !loggedInUser.equals(profile.getUsername())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access Denied: You can only create your own profile.");
        }

        try {
            UserProfile saved = service.createProfile(profile);
            try {
                notificationService.sendNotification(
                        saved.getUsername(),
                        "Registration successful",
                        "Registration successful and have required details"
                );
            } catch (Exception ex) {
                System.err.println("Failed to send welcome notification: " + ex.getMessage());
            }
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());
        }
    }

    /**
     * Get a user profile by username.
     * - ADMIN can view any profile.
     * - USER can only view their own profile.
     */
    @GetMapping("/{username}")
    public ResponseEntity<?> get(
            @PathVariable String username,
            @RequestHeader(value = "X-User-Name", required = false) String loggedInUser,
            @RequestHeader(value = "X-User-Role", required = false) String role) {

        if (role == null || loggedInUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Missing authentication headers. Route through API Gateway.");
        }

        if ("USER".equalsIgnoreCase(role) && !loggedInUser.equals(username)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access Denied: You can only view your own profile.");
        }

        UserProfile profile = service.getByUsername(username);
        if (profile == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("User profile not found for username: " + username);
        }

        return ResponseEntity.ok(profile);
    }

    /**
     * Update a user profile by username.
     * - ADMIN can update any profile.
     * - USER can only update their own profile.
     */
    @PutMapping("/{username}")
    public ResponseEntity<?> update(
            @PathVariable String username,
            @RequestHeader(value = "X-User-Name", required = false) String loggedInUser,
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @Valid @RequestBody UserProfile profile) {

        if (role == null || loggedInUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("Missing authentication headers. Route through API Gateway.");
        }

        if ("USER".equalsIgnoreCase(role) && !loggedInUser.equals(username)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access Denied: You can only update your own profile.");
        }

        try {
            UserProfile updated = service.updateProfile(username, profile);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @PostMapping("/support")
    public ResponseEntity<?> submitSupport(@Valid @RequestBody SupportRequest request) {
        // 1. Send email to support mailbox
        String supportSubject = "[SmartBank Support Ticket] - " + request.getSubject();
        String supportBody = "You have received a new customer support request.\n\n" +
                "Name: " + request.getName() + "\n" +
                "Email: " + request.getEmail() + "\n" +
                "Subject: " + request.getSubject() + "\n\n" +
                "Message:\n" + request.getMessage();

        notificationService.sendRawEmail("sahaneeharika2@gmail.com", supportSubject, supportBody);

        // 2. Send confirmation receipt to the user
        String confirmSubject = "SmartBank Support Inquiry Received";
        String confirmBody = "Dear " + request.getName() + ",\n\n" +
                "We have received your support request regarding \"" + request.getSubject() + "\". " +
                "Our support team is reviewing your query and will contact you within 24 hours.\n\n" +
                "Your submitted message:\n" +
                "--------------------------------------------------\n" +
                request.getMessage() + "\n" +
                "--------------------------------------------------\n\n" +
                "Best regards,\n" +
                "SmartBank Customer Support Team";

        notificationService.sendRawEmail(request.getEmail(), confirmSubject, confirmBody);

        return ResponseEntity.ok("Support inquiry submitted successfully");
    }
}

@lombok.Data
class SupportRequest {
    @jakarta.validation.constraints.NotBlank(message = "Name is required")
    private String name;

    @jakarta.validation.constraints.NotBlank(message = "Email is required")
    @jakarta.validation.constraints.Email(message = "Invalid email format")
    private String email;

    @jakarta.validation.constraints.NotBlank(message = "Subject is required")
    private String subject;

    @jakarta.validation.constraints.NotBlank(message = "Message is required")
    private String message;
}