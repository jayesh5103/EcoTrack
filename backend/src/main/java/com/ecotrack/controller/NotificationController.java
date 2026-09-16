package com.ecotrack.controller;

import com.ecotrack.entity.Notification;
import com.ecotrack.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/notifications")

public class NotificationController {

    @Autowired
    private NotificationRepository notificationRepository;

    @GetMapping
    public List<Notification> getNotifications(@RequestParam String role) {
        return notificationRepository.findByRoleTarget(role);
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Notification> markAsRead(@PathVariable Long id) {
        Optional<Notification> notifOpt = notificationRepository.findById(id);
        if (notifOpt.isPresent()) {
            Notification notif = notifOpt.get();
            notif.setRead(true);
            return ResponseEntity.ok(notificationRepository.save(notif));
        }
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/readAll")
    public ResponseEntity<Void> markAllAsRead(@RequestParam String role) {
        List<Notification> notifs = notificationRepository.findByRoleTarget(role);
        for (Notification notif : notifs) {
            notif.setRead(true);
        }
        notificationRepository.saveAll(notifs);
        return ResponseEntity.ok().build();
    }
}
