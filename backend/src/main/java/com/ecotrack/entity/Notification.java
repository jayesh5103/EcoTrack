package com.ecotrack.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "notifications")
public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String body;
    private String time; // e.g. "Just now", or standard timestamp
    private String type; // info, success, warning
    
    @Column(name = "is_read")
    private boolean read;
    
    private String roleTarget; // citizen, admin, driver, or specific user ID
}
