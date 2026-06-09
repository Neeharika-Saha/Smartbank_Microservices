package com.smartbank.auth_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(name = "user-service")
public interface UserClient {

    @GetMapping("/api/users/{username}")
    UserProfileResponse getProfile(
            @PathVariable("username") String username,
            @RequestHeader("X-User-Name") String loggedInUser,
            @RequestHeader("X-User-Role") String role
    );

    @PostMapping("/api/users/notifications/send")
    void sendNotification(
            @RequestHeader("X-User-Role") String role,
            @RequestBody NotificationRequest request
    );

    class UserProfileResponse {
        private String username;
        private String email;
        private String phone;

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
    }

    class NotificationRequest {
        private String username;
        private String subject;
        private String body;

        public NotificationRequest(String username, String subject, String body) {
            this.username = username;
            this.subject = subject;
            this.body = body;
        }

        public String getUsername() { return username; }
        public String getSubject() { return subject; }
        public String getBody() { return body; }
    }
}
