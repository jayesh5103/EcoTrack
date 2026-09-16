package com.ecotrack;

import com.ecotrack.entity.User;
import com.ecotrack.entity.VehicleTracking;
import com.ecotrack.repository.UserRepository;
import com.ecotrack.repository.VehicleTrackingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Main entry point for the EcoTrack Spring Boot Backend Application.
 * 
 * EcoTrack – Smart Waste Collection & Real-Time Vehicle Tracking System
 */
@SpringBootApplication
public class EcoTrackApplication implements CommandLineRunner {

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private VehicleTrackingRepository vehicleTrackingRepository;

    public static void main(String[] args) {
        SpringApplication.run(EcoTrackApplication.class, args);
    }

    @Override
    public void run(String... args) throws Exception {
        // Seed Initial Users
        if (userRepository.findByEmail("citizen@ecotrack.com").isEmpty()) {
            User citizen = new User();
            citizen.setEmail("citizen@ecotrack.com");
            citizen.setPassword("password123");
            citizen.setName("Naman Sharma");
            citizen.setRole("citizen");
            citizen.setAddress("Ward 4, Kothrud");
            citizen.setPhone("9876543210");
            userRepository.save(citizen);

            User driver = new User();
            driver.setEmail("driver@ecotrack.com");
            driver.setPassword("password123");
            driver.setName("Rajesh Kumar");
            driver.setRole("driver");
            driver.setVehicleId("V01");
            driver.setAssignedRoute("R04 - Ward 4 Green Line");
            userRepository.save(driver);

            User admin = new User();
            admin.setEmail("admin@ecotrack.com");
            admin.setPassword("password123");
            admin.setName("Officer Dhanashree");
            admin.setRole("admin");
            userRepository.save(admin);
        }

        // Seed Initial Vehicle Tracking state
        if (vehicleTrackingRepository.findById("V01").isEmpty()) {
            VehicleTracking v1 = new VehicleTracking();
            v1.setId("V01");
            v1.setPlate("MH-12-EQ-8833");
            v1.setDriverName("Rajesh Kumar");
            v1.setWard("Ward 4 (Kothrud)");
            v1.setStatus("Off Route");
            v1.setRouteProgress(0);
            v1.setActive(true);
            vehicleTrackingRepository.save(v1);
        }
    }
}
