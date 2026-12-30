package com.talentiq.integration;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.Map;

@Component
public class AiServiceClient {

    private static final Logger log = LoggerFactory.getLogger(AiServiceClient.class);
    private final RestClient aiServiceRestClient;

    public AiServiceClient(RestClient aiServiceRestClient) {
        this.aiServiceRestClient = aiServiceRestClient;
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> checkHealth() {
        try {
            Map<String, Object> response = aiServiceRestClient.get()
                    .uri("/api/v1/health")
                    .retrieve()
                    .body(Map.class);
            if (response != null && "UP".equalsIgnoreCase(String.valueOf(response.get("status")))) {
                return Map.of("status", "UP", "details", "FastAPI AI service is reachable");
            }
            return Map.of("status", "DOWN", "details", "Unexpected response from FastAPI AI service");
        } catch (Exception ex) {
            log.warn("AI service health check failed: {}", ex.getMessage());
            return Map.of("status", "DOWN", "details", "FastAPI AI service is unavailable: " + ex.getMessage());
        }
    }
}
