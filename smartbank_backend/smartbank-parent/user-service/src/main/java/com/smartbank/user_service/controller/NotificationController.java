package com.smartbank.user_service.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import java.util.List;

import lombok.RequiredArgsConstructor;
import lombok.Data;
import com.smartbank.user_service.service.NotificationService;
import com.smartbank.user_service.model.Notification;

@RestController
@RequestMapping("/api/users/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    @PostMapping("/send")
    public ResponseEntity<?> send(
            @RequestHeader(value = "X-User-Role", required = false) String role,
            @RequestBody NotificationRequest request) {

        // Enforce that only ADMIN (or other microservices calling as ADMIN) can trigger notification dispatch
        if (!"ADMIN".equalsIgnoreCase(role)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Access Denied: Only ADMIN or microservices can dispatch notifications");
        }

        Notification sent = notificationService.sendNotification(
                request.getUsername(),
                request.getSubject(),
                request.getBody()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(sent);
    }

    @GetMapping
    public ResponseEntity<?> getNotifications(
            @RequestHeader(value = "X-User-Name", required = false) String loggedInUser,
            @RequestHeader(value = "X-User-Role", required = false) String role) {

        if (loggedInUser == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Unauthorized");
        }

        List<Notification> notifications = notificationService.getNotificationsForUser(loggedInUser);
        return ResponseEntity.ok(notifications);
    }
}

@Data
class NotificationRequest {
    private String username;
    private String subject;
    private String body;
}
