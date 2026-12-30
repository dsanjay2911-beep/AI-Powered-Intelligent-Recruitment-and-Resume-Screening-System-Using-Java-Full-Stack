package com.talentiq.dto;

import java.time.Instant;
import java.util.Map;

public record HealthStatusResponse(
        String status,
        String service,
        String version,
        String environment,
        Instant timestamp,
        Map<String, ComponentStatus> components
) {
    public record ComponentStatus(String status, String details) {}
}
