package com.ecotrack.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    
    @Column(unique = true)
    private String email;
    
    private String password;
    private String role;
    
    private String phone;
    private String address;
    private String ward;
    
    private String vehicleId;
    private String assignedRoute;
}
