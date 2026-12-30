package com.talentiq.controller;

import com.talentiq.dto.ApiResponse;
import com.talentiq.security.CustomUserDetails;
import com.talentiq.service.AiIntegrationService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/ai")
@Tag(name = "AI & ML", description = "Actual AI resume analysis, skill gap, semantic matching, and job recommendations via FastAPI")
public class AiController {

    private final AiIntegrationService aiService;

    public AiController(AiIntegrationService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/resumes/{id}/analyze")
    public ResponseEntity<ApiResponse<Map<String, Object>>> analyzeResume(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Resume analysis completed",
                aiService.analyzeResume(userDetails.getUser(), id)));
    }

    @GetMapping("/resumes/{id}/analysis")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAnalysis(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Resume analysis retrieved",
                aiService.getLatestAnalysis(userDetails.getUser(), id)));
    }

    @SuppressWarnings("unchecked")
    @PostMapping("/skill-gap")
    public ResponseEntity<ApiResponse<Map<String, Object>>> skillGap(@RequestBody Map<String, Object> body) {
        String jobId = String.valueOf(body.get("jobId"));
        List<String> skills = (List<String>) body.getOrDefault("extractedSkills", List.of());
        return ResponseEntity.ok(ApiResponse.ok("Skill gap analysis completed",
                aiService.computeSkillGap(skills, jobId)));
    }

    @SuppressWarnings("unchecked")
    @PostMapping("/matching")
    public ResponseEntity<ApiResponse<Map<String, Object>>> matching(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody Map<String, Object> body
    ) {
        String jobId = String.valueOf(body.get("jobId"));
        String resumeText = String.valueOf(body.getOrDefault("resumeText", ""));
        List<String> skills = (List<String>) body.getOrDefault("extractedSkills", List.of());
        return ResponseEntity.ok(ApiResponse.ok("Job matching completed",
                aiService.matchJob(userDetails.getUser(), jobId, resumeText, skills)));
    }

    @GetMapping("/recommendations")
    public ResponseEntity<ApiResponse<Map<String, Object>>> recommendations(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Job recommendations generated",
                aiService.recommendJobsForCandidate(userDetails.getUser())));
    }
}
