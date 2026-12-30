package com.talentiq.controller;

import com.talentiq.dto.ApiResponse;
import com.talentiq.model.Application;
import com.talentiq.model.ApplicationHistory;
import com.talentiq.model.ApplicationStatus;
import com.talentiq.security.CustomUserDetails;
import com.talentiq.service.ApplicationService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/applications")
@Tag(name = "Applications", description = "Job applications, state transitions, shortlisting, withdrawal, and history")
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    @PostMapping
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<Application>> apply(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody Map<String, String> body
    ) {
        Application saved = applicationService.apply(
                userDetails.getUser(),
                body.get("jobId"),
                body.get("resumeId"),
                body.get("coverLetter")
        );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Application submitted successfully", saved));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getMyApplications(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Applications retrieved",
                applicationService.getCandidateApplications(userDetails.getUser().getId())));
    }

    @GetMapping("/recruiter")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getRecruiterApplications(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(required = false) ApplicationStatus status,
            @RequestParam(required = false) String jobId
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Recruiter applications retrieved",
                applicationService.getRecruiterApplications(userDetails.getUser().getId(), status, jobId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDetail(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Application details retrieved",
                applicationService.getApplicationDetail(id, userDetails.getUser())));
    }

    @GetMapping("/{id}/history")
    public ResponseEntity<ApiResponse<List<ApplicationHistory>>> getHistory(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Application history retrieved",
                applicationService.getHistory(id, userDetails.getUser())));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Application>> updateStatus(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        ApplicationStatus next = ApplicationStatus.valueOf(body.get("status").trim().toUpperCase());
        Application updated = applicationService.updateStatusByRecruiter(
                userDetails.getUser(), id, next, body.get("reason"));
        return ResponseEntity.ok(ApiResponse.ok("Application status updated", updated));
    }

    @PostMapping("/{id}/shortlist")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Application>> shortlist(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        Application updated = applicationService.updateStatusByRecruiter(
                userDetails.getUser(), id, ApplicationStatus.SHORTLISTED, body.get("reason"));
        return ResponseEntity.ok(ApiResponse.ok("Candidate shortlisted", updated));
    }

    @PostMapping("/{id}/remove-shortlist")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Application>> removeShortlist(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        Application updated = applicationService.updateStatusByRecruiter(
                userDetails.getUser(), id, ApplicationStatus.UNDER_REVIEW, body.get("reason"));
        return ResponseEntity.ok(ApiResponse.ok("Candidate removed from shortlist", updated));
    }

    @PostMapping("/{id}/withdraw")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<Application>> withdraw(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id,
            @RequestBody(required = false) Map<String, String> body
    ) {
        String reason = body != null ? body.get("reason") : null;
        Application updated = applicationService.withdrawByCandidate(userDetails.getUser(), id, reason);
        return ResponseEntity.ok(ApiResponse.ok("Application withdrawn", updated));
    }

    @PostMapping("/{id}/notes")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Application>> addNote(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        Application updated = applicationService.addPrivateNote(userDetails.getUser(), id, body.get("note"));
        return ResponseEntity.ok(ApiResponse.ok("Private note added", updated));
    }
}
