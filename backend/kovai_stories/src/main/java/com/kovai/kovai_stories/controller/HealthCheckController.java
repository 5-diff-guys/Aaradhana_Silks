package com.kovai.kovai_stories.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

/**
 * Health Check Controller for monitoring services like UptimeRobot
 * These endpoints are designed to keep the server awake and provide status
 * information
 * without triggering CORS, authentication, or rate limiting issues
 */
@RestController
@RequestMapping("/api/health")
public class HealthCheckController {

    /**
     * Simple health check endpoint
     * Returns 200 OK with minimal response
     * Perfect for UptimeRobot monitoring
     */
    @GetMapping("/ping")
    public ResponseEntity<Map<String, Object>> ping() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "UP");
        response.put("timestamp", LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        response.put("service", "Kovai Stories API");
        return ResponseEntity.ok(response);
    }

    /**
     * Alternative health check endpoint
     * Use this if you want to rotate between multiple endpoints
     */
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> status() {
        Map<String, Object> response = new HashMap<>();
        response.put("status", "HEALTHY");
        response.put("uptime", "running");
        response.put("timestamp", System.currentTimeMillis());
        return ResponseEntity.ok(response);
    }

    /**
     * Detailed health check with system information
     * Useful for debugging but still lightweight
     */
    @GetMapping("/check")
    public ResponseEntity<Map<String, Object>> healthCheck() {
        Map<String, Object> response = new HashMap<>();

        // Basic health info
        response.put("status", "OK");
        response.put("timestamp", LocalDateTime.now().toString());

        // System info
        Runtime runtime = Runtime.getRuntime();
        Map<String, Object> systemInfo = new HashMap<>();
        systemInfo.put("availableProcessors", runtime.availableProcessors());
        systemInfo.put("freeMemory", runtime.freeMemory() / (1024 * 1024) + " MB");
        systemInfo.put("totalMemory", runtime.totalMemory() / (1024 * 1024) + " MB");

        response.put("system", systemInfo);
        response.put("message", "Server is running smoothly");

        return ResponseEntity.ok(response);
    }

    /**
     * Simple text response for minimal overhead
     * Fastest endpoint for basic monitoring
     */
    @GetMapping("/alive")
    public ResponseEntity<String> alive() {
        return ResponseEntity.ok("ALIVE");
    }

    /**
     * Root health endpoint
     * Returns basic status
     */
    @GetMapping
    public ResponseEntity<Map<String, String>> root() {
        Map<String, String> response = new HashMap<>();
        response.put("status", "UP");
        response.put("service", "Kovai Stories Backend");
        return ResponseEntity.ok(response);
    }
}
