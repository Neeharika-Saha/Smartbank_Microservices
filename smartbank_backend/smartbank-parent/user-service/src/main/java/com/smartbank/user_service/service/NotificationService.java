package com.smartbank.user_service.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import lombok.RequiredArgsConstructor;
import com.smartbank.user_service.model.Notification;
import com.smartbank.user_service.model.UserProfile;
import com.smartbank.user_service.repository.NotificationRepository;
import com.smartbank.user_service.repository.UserProfileRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserProfileRepository userProfileRepository;
    private final JavaMailSender mailSender;

    @Transactional
    public Notification sendNotification(String username, String subject, String body) {
        UserProfile profile = userProfileRepository.findByUsername(username);
        String email = (profile != null) ? profile.getEmail() : "no-email@smartbank.com";

        Notification notification = Notification.builder()
                .username(username)
                .email(email)
                .subject(subject)
                .body(body)
                .timestamp(LocalDateTime.now())
                .build();

        Notification saved = notificationRepository.save(notification);

        // Print email to system console in a highly visible mock format
        System.out.println("==================================================================================");
        System.out.println("MOCK SMTP OUTBOX ALERT:");
        System.out.println("TO: " + email + " (" + username + ")");
        System.out.println("SUBJECT: " + subject);
        System.out.println("DATE: " + notification.getTimestamp());
        System.out.println("----------------------------------------------------------------------------------");
        System.out.println(body);
        System.out.println("==================================================================================");

        // Send actual dynamic email
        if (email != null && !email.trim().isEmpty() && !email.contains("no-email")) {
            try {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setTo(email);
                message.setSubject(subject);
                message.setText(body);
                mailSender.send(message);
                System.out.println("REAL EMAIL sent successfully to " + email);
            } catch (Exception e) {
                System.err.println("Failed to send real email to " + email + ": " + e.getMessage());
            }
        }

        return saved;
    }

    public void sendRawEmail(String toEmail, String subject, String body) {
        if (toEmail != null && !toEmail.trim().isEmpty() && !toEmail.contains("no-email")) {
            try {
                SimpleMailMessage message = new SimpleMailMessage();
                message.setTo(toEmail);
                message.setSubject(subject);
                message.setText(body);
                mailSender.send(message);
                System.out.println("RAW EMAIL sent successfully to " + toEmail);
            } catch (Exception e) {
                System.err.println("Failed to send raw email to " + toEmail + ": " + e.getMessage());
            }
        }
    }

    public List<Notification> getNotificationsForUser(String username) {
        return notificationRepository.findByUsernameOrderByTimestampDesc(username);
    }
}
