package com.ecotrack.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Standard generic response wrapper for EcoTrack REST APIs.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ApiResponse<T> {

    private String message;
    private boolean success;
    private T data;
    private LocalDateTime timestamp;

    public ApiResponse(String message) {
        this.message = message;
        this.success = true;
        this.data = null;
        this.timestamp = LocalDateTime.now();
    }

    public ApiResponse(String message, boolean success) {
        this.message = message;
        this.success = success;
        this.data = null;
        this.timestamp = LocalDateTime.now();
    }

    public ApiResponse(String message, T data) {
        this.message = message;
        this.success = true;
        this.data = data;
        this.timestamp = LocalDateTime.now();
    }
}
