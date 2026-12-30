package com.talentiq.integration;

import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;

import java.util.Map;

@Component
public class FastApiClient {

    private final RestClient aiServiceRestClient;

    public FastApiClient(RestClient aiServiceRestClient) {
        this.aiServiceRestClient = aiServiceRestClient;
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> getModelInfo() {
        return aiServiceRestClient.get()
                .uri("/api/v1/models/info")
                .retrieve()
                .body(Map.class);
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> getModelEvaluation() {
        return aiServiceRestClient.get()
                .uri("/api/v1/models/evaluation")
                .retrieve()
                .body(Map.class);
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> analyzeResumeFile(Resource fileResource, String filename) {
        MultiValueMap<String, Object> body = new LinkedMultiValueMap<>();
        body.add("file", fileResource);
        return aiServiceRestClient.post()
                .uri("/api/v1/resume/analyze")
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(body)
                .retrieve()
                .body(Map.class);
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> matchResumeToJob(Map<String, Object> payload) {
        return aiServiceRestClient.post()
                .uri("/api/v1/matching/analyze")
                .contentType(MediaType.APPLICATION_JSON)
                .body(payload)
                .retrieve()
                .body(Map.class);
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> analyzeSkillGap(Map<String, Object> payload) {
        return aiServiceRestClient.post()
                .uri("/api/v1/skills/gap")
                .contentType(MediaType.APPLICATION_JSON)
                .body(payload)
                .retrieve()
                .body(Map.class);
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> recommendJobs(Map<String, Object> payload) {
        return aiServiceRestClient.post()
                .uri("/api/v1/jobs/recommend")
                .contentType(MediaType.APPLICATION_JSON)
                .body(payload)
                .retrieve()
                .body(Map.class);
    }
}
