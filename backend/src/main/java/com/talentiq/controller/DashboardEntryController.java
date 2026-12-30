package com.talentiq.controller;

import com.talentiq.dto.ApiResponse;
import com.talentiq.dto.DashboardEntryResponse;
import com.talentiq.dto.UserSummaryResponse;
import com.talentiq.model.JobStatus;
import com.talentiq.model.Role;
import com.talentiq.repository.CandidateProfileRepository;
import com.talentiq.repository.EnquiryRepository;
import com.talentiq.repository.JobRepository;
import com.talentiq.repository.UserRepository;
import com.talentiq.security.CustomUserDetails;
import com.talentiq.service.HealthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "Role Dashboards", description = "Role-protected dashboard entry endpoints")
public class DashboardEntryController {

    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final JobRepository jobRepository;
    private final EnquiryRepository enquiryRepository;
    private final HealthService healthService;

    public DashboardEntryController(
            UserRepository userRepository,
            CandidateProfileRepository candidateProfileRepository,
            JobRepository jobRepository,
            EnquiryRepository enquiryRepository,
            HealthService healthService
    ) {
        this.userRepository = userRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.jobRepository = jobRepository;
        this.enquiryRepository = enquiryRepository;
        this.healthService = healthService;
    }

    @GetMapping("/candidate/me")
    @Operation(summary = "Candidate dashboard entry summary")
    public ResponseEntity<ApiResponse<DashboardEntryResponse>> getCandidateEntry(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        UserSummaryResponse user = UserSummaryResponse.from(userDetails.getUser());
        boolean hasProfile = candidateProfileRepository.existsByUserId(user.id());
        long publishedJobs = jobRepository.countByStatusAndApplicationDeadlineGreaterThanEqual(
                JobStatus.PUBLISHED, LocalDate.now());

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("profileInitialized", hasProfile);
        summary.put("availablePublishedJobs", publishedJobs);

        return ResponseEntity.ok(ApiResponse.ok(
                "Candidate dashboard entry loaded",
                new DashboardEntryResponse(
                        user,
                        summary,
                        "Full candidate portal modules (profile editing, resume upload, applications, interviews) arrive in Phase 03. AI analysis arrives in Phase 05."
                )
        ));
    }

    @GetMapping("/recruiter/me")
    @Operation(summary = "Recruiter dashboard entry summary")
    public ResponseEntity<ApiResponse<DashboardEntryResponse>> getRecruiterEntry(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        UserSummaryResponse user = UserSummaryResponse.from(userDetails.getUser());
        long totalJobs = jobRepository.count();
        long publishedJobs = jobRepository.countByStatusAndApplicationDeadlineGreaterThanEqual(
                JobStatus.PUBLISHED, LocalDate.now());

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalJobsInSystem", totalJobs);
        summary.put("activePublishedJobs", publishedJobs);

        return ResponseEntity.ok(ApiResponse.ok(
                "Recruiter dashboard entry loaded",
                new DashboardEntryResponse(
                        user,
                        summary,
                        "Full recruiter portal modules (job CRUD, candidate pipeline, shortlisting, interviews, reports) arrive in Phase 04. AI screening arrives in Phase 05."
                )
        ));
    }

    @GetMapping("/admin/me")
    @Operation(summary = "Admin dashboard entry summary")
    public ResponseEntity<ApiResponse<DashboardEntryResponse>> getAdminEntry(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        UserSummaryResponse user = UserSummaryResponse.from(userDetails.getUser());

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalUsers", userRepository.count());
        summary.put("totalCandidates", userRepository.countByRole(Role.CANDIDATE));
        summary.put("totalRecruiters", userRepository.countByRole(Role.RECRUITER));
        summary.put("totalJobs", jobRepository.count());
        summary.put("totalEnquiries", enquiryRepository.count());
        summary.put("systemStatus", healthService.getDetailedHealth().status());

        return ResponseEntity.ok(ApiResponse.ok(
                "Admin dashboard entry loaded",
                new DashboardEntryResponse(
                        user,
                        summary,
                        "Full admin portal modules (user management, skill master, AI monitoring, activity logs) arrive in Phase 06."
                )
        ));
    }
}
