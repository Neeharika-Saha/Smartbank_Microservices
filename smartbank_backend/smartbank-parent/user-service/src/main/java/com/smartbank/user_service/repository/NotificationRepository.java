package com.smartbank.user_service.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.smartbank.user_service.model.Notification;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUsernameOrderByTimestampDesc(String username);
}
