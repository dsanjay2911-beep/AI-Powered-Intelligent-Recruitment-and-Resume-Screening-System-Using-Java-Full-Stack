package com.talentiq.controller;

import com.talentiq.dto.ApiResponse;
import com.talentiq.model.Job;
import com.talentiq.repository.ApplicationRepository;
import com.talentiq.security.CustomUserDetails;
import com.talentiq.service.JobService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/jobs")
@Tag(name = "Jobs", description = "Recruiter job management CRUD and publication lifecycle")
public class JobController {

    private final JobService jobService;
    private final ApplicationRepository applicationRepository;

    public JobController(JobService jobService, ApplicationRepository applicationRepository) {
        this.jobService = jobService;
        this.applicationRepository = applicationRepository;
    }

    @GetMapping("/recruiter/list")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getMyJobs(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        List<Map<String, Object>> result = jobService.getRecruiterJobs(userDetails.getUser()).stream()
                .map(j -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("job", j);
                    m.put("applicationCount", applicationRepository.countByJobId(j.getId()));
                    return m;
                })
                .toList();
        return ResponseEntity.ok(ApiResponse.ok("Recruiter jobs retrieved", result));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('RECRUITER','ADMIN')")
    public ResponseEntity<ApiResponse<Job>> getJob(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Job retrieved",
                jobService.getJobAuthorized(id, userDetails.getUser())));
    }

    @PostMapping
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Job>> createJob(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody Job job
    ) {
        Job saved = jobService.createJob(userDetails.getUser(), job);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Draft job created successfully", saved));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Job>> updateJob(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id,
            @RequestBody Job job
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Job updated successfully",
                jobService.updateJob(userDetails.getUser(), id, job)));
    }

    @PostMapping("/{id}/publish")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Job>> publishJob(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Job published successfully",
                jobService.publishJob(userDetails.getUser(), id)));
    }

    @PostMapping("/{id}/close")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Job>> closeJob(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Job closed successfully",
                jobService.closeJob(userDetails.getUser(), id)));
    }

    @PostMapping("/{id}/archive")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Job>> archiveJob(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Job archived successfully",
                jobService.archiveJob(userDetails.getUser(), id)));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Void>> deleteDraft(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id
    ) {
        jobService.deleteUnusedDraft(userDetails.getUser(), id);
        return ResponseEntity.ok(ApiResponse.ok("Draft job deleted successfully", null));
    }
}
