package com.ecotrack.controller;

import com.ecotrack.entity.VehicleTracking;
import com.ecotrack.repository.VehicleTrackingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/vehicles")
public class VehicleController {

    @Autowired
    private VehicleTrackingRepository vehicleTrackingRepository;

    // Get all active vehicles
    @GetMapping
    public List<VehicleTracking> getAllVehicles() {
        return vehicleTrackingRepository.findAll();
    }

    // Get a single vehicle by ID (e.g. /api/vehicles/V01)
    @GetMapping("/{id}")
    public ResponseEntity<VehicleTracking> getVehicleById(@PathVariable String id) {
        Optional<VehicleTracking> vehicle = vehicleTrackingRepository.findById(id);
        return vehicle.map(ResponseEntity::ok)
                      .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Update vehicle location / status (called by driver)
    @PutMapping("/{id}")
    public ResponseEntity<VehicleTracking> updateVehicle(@PathVariable String id, @RequestBody VehicleTracking update) {
        Optional<VehicleTracking> vehicleOpt = vehicleTrackingRepository.findById(id);
        if (vehicleOpt.isPresent()) {
            VehicleTracking vehicle = vehicleOpt.get();
            if (update.getStatus() != null) vehicle.setStatus(update.getStatus());
            if (update.getLatitude() != null) vehicle.setLatitude(update.getLatitude());
            if (update.getLongitude() != null) vehicle.setLongitude(update.getLongitude());
            vehicle.setRouteProgress(update.getRouteProgress());
            return ResponseEntity.ok(vehicleTrackingRepository.save(vehicle));
        }
        return ResponseEntity.notFound().build();
    }
}
