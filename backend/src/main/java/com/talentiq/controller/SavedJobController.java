package com.talentiq.controller;

import com.talentiq.dto.ApiResponse;
import com.talentiq.model.SavedJob;
import com.talentiq.security.CustomUserDetails;
import com.talentiq.service.SavedJobService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/saved-jobs")
@PreAuthorize("hasRole('CANDIDATE')")
@Tag(name = "Saved Jobs", description = "Candidate bookmarked jobs")
public class SavedJobController {

    private final SavedJobService savedJobService;

    public SavedJobController(SavedJobService savedJobService) {
        this.savedJobService = savedJobService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> list(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok("Saved jobs retrieved",
                savedJobService.getSavedJobs(userDetails.getUser().getId())));
    }

    @PostMapping("/{jobId}")
    public ResponseEntity<ApiResponse<SavedJob>> save(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String jobId
    ) {
        SavedJob saved = savedJobService.saveJob(userDetails.getUser().getId(), jobId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Job saved successfully", saved));
    }

    @DeleteMapping("/{jobId}")
    public ResponseEntity<ApiResponse<Void>> remove(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String jobId
    ) {
        savedJobService.removeSavedJob(userDetails.getUser().getId(), jobId);
        return ResponseEntity.ok(ApiResponse.ok("Saved job removed", null));
    }
}
