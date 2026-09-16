package com.ecotrack.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;

@Data
@Entity
@Table(name = "complaints")
public class Complaint {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String category;
    private String ward;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    private String imageUrl; // path to the uploaded image
    private String status; // Pending, In Progress, Resolved
    
    private LocalDate date;
    
    private Double latitude;
    private Double longitude;
    
    // Simulating foreign key or just string to keep it simple for now based on current design
    private String citizenName;
    private String citizenPhone;
    
    private String adminComments;
}
