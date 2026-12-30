package com.talentiq.controller;

import com.talentiq.dto.ApiResponse;
import com.talentiq.dto.HealthStatusResponse;
import com.talentiq.service.HealthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/health")
@Tag(name = "Health", description = "Service health and connectivity checks")
public class HealthController {

    private final HealthService healthService;

    public HealthController(HealthService healthService) {
        this.healthService = healthService;
    }

    @GetMapping
    @Operation(summary = "Basic backend health check")
    public ResponseEntity<ApiResponse<HealthStatusResponse>> getHealth() {
        return ResponseEntity.ok(ApiResponse.ok("Backend service is running", healthService.getBasicHealth()));
    }

    @GetMapping("/details")
    @Operation(summary = "Detailed health check including MongoDB and FastAPI AI service")
    public ResponseEntity<ApiResponse<HealthStatusResponse>> getDetailedHealth() {
        HealthStatusResponse status = healthService.getDetailedHealth();
        return ResponseEntity.ok(ApiResponse.ok("System health status retrieved", status));
    }
}
