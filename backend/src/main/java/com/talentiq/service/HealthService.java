package com.talentiq.service;

import com.talentiq.dto.HealthStatusResponse;
import com.talentiq.dto.HealthStatusResponse.ComponentStatus;
import com.talentiq.integration.AiServiceClient;
import org.bson.Document;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
public class HealthService {

    private static final Logger log = LoggerFactory.getLogger(HealthService.class);

    private final MongoTemplate mongoTemplate;
    private final AiServiceClient aiServiceClient;

    @Value("${talentiq.app.name}")
    private String appName;

    @Value("${talentiq.app.version}")
    private String appVersion;

    @Value("${talentiq.app.environment}")
    private String environment;

    public HealthService(MongoTemplate mongoTemplate, AiServiceClient aiServiceClient) {
        this.mongoTemplate = mongoTemplate;
        this.aiServiceClient = aiServiceClient;
    }

    public HealthStatusResponse getBasicHealth() {
        return new HealthStatusResponse(
                "UP",
                appName,
                appVersion,
                environment,
                Instant.now(),
                Map.of()
        );
    }

    public HealthStatusResponse getDetailedHealth() {
        Map<String, ComponentStatus> components = new LinkedHashMap<>();
        components.put("mongodb", checkMongoDb());

        Map<String, Object> aiStatus = aiServiceClient.checkHealth();
        components.put("aiService", new ComponentStatus(
                String.valueOf(aiStatus.get("status")),
                String.valueOf(aiStatus.get("details"))
        ));

        boolean allUp = components.values().stream().allMatch(c -> "UP".equals(c.status()));
        String overallStatus = allUp ? "UP" : "DEGRADED";

        return new HealthStatusResponse(
                overallStatus,
                appName,
                appVersion,
                environment,
                Instant.now(),
                components
        );
    }

    private ComponentStatus checkMongoDb() {
        try {
            Document result = mongoTemplate.executeCommand(new Document("ping", 1));
            if (result != null && result.getDouble("ok") != null && result.getDouble("ok") == 1.0) {
                String dbName = mongoTemplate.getDb().getName();
                return new ComponentStatus("UP", "Connected to MongoDB database: " + dbName);
            }
            return new ComponentStatus("DOWN", "MongoDB ping returned an unexpected response");
        } catch (Exception ex) {
            log.warn("MongoDB health check failed: {}", ex.getMessage());
            return new ComponentStatus("DOWN", "MongoDB unavailable: " + ex.getMessage());
        }
    }
}
