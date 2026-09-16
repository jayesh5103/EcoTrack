package com.ecotrack.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "vehicle_tracking")
public class VehicleTracking {
    @Id
    private String id; // e.g. V01

    private String plate;
    private String driverName;
    private String ward;
    private String type;
    
    private String status; // Off Route, On Route, Completed, Maintenance
    private int routeProgress;
    
    private Double latitude;
    private Double longitude;
    
    private boolean active;
}
