package com.ecotrack.controller;

import com.ecotrack.entity.VehicleTracking;
import com.ecotrack.repository.VehicleTrackingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.CrossOrigin;

@Controller

public class LiveTrackingController {

    @Autowired
    private VehicleTrackingRepository vehicleTrackingRepository;

    // Driver pushes update here
    @MessageMapping("/gps.update")
    @SendTo("/topic/tracking") // Broadcasts to all citizens listening
    public VehicleTracking updateLocation(VehicleTracking update) {
        // Save to DB
        return vehicleTrackingRepository.save(update);
    }
}
