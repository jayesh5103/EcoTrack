package com.ecotrack.repository;

import com.ecotrack.entity.VehicleTracking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VehicleTrackingRepository extends JpaRepository<VehicleTracking, String> {
}
