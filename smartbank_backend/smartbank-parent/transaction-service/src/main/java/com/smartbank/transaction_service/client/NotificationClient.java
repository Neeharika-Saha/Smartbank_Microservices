package com.smartbank.transaction_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(name = "user-service")
public interface NotificationClient {

    @PostMapping("/api/users/notifications/send")
    void sendNotification(
            @RequestHeader("X-User-Role") String role,
            @RequestBody NotificationRequest request
    );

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
