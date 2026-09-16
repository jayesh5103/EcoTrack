package com.ecotrack.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

/**
 * Health-check & verification REST controller for Phase 2.
 */
@RestController
@RequestMapping("/api")
public class TestController {

    /**
     * Test verification endpoint.
     * GET /api/test
     * 
     * @return JSON response indicating the backend is running.
     */
    @GetMapping("/test")
    public ResponseEntity<Map<String, Object>> testBackend() {
        Map<String, Object> response = new HashMap<>();
        response.put("message", "EcoTrack Backend is running successfully");
        response.put("status", "UP");
        response.put("service", "EcoTrack - Smart Waste Collection & Real-Time Vehicle Tracking System");
        return ResponseEntity.ok(response);
    }
}
