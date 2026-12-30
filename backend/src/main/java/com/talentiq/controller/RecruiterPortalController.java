package com.talentiq.controller;

import com.talentiq.dto.ApiResponse;
import com.talentiq.dto.UserSummaryResponse;
import com.talentiq.model.ApplicationStatus;
import com.talentiq.model.CandidateProfile;
import com.talentiq.model.InterviewStatus;
import com.talentiq.model.Job;
import com.talentiq.model.JobStatus;
import com.talentiq.model.User;
import com.talentiq.repository.ApplicationRepository;
import com.talentiq.repository.CandidateProfileRepository;
import com.talentiq.repository.InterviewRepository;
import com.talentiq.repository.JobRepository;
import com.talentiq.repository.UserRepository;
import com.talentiq.security.CustomUserDetails;
import com.talentiq.service.ApplicationService;
import com.talentiq.service.JobService;
import com.talentiq.service.NotificationService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/recruiter")
@PreAuthorize("hasRole('RECRUITER')")
@Tag(name = "Recruiter Portal", description = "Recruiter dashboard, authorized candidates, comparison, and profile")
public class RecruiterPortalController {

    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final UserRepository userRepository;
    private final ApplicationService applicationService;
    private final JobService jobService;
    private final NotificationService notificationService;

    public RecruiterPortalController(
            JobRepository jobRepository,
            ApplicationRepository applicationRepository,
            InterviewRepository interviewRepository,
            CandidateProfileRepository candidateProfileRepository,
            UserRepository userRepository,
            ApplicationService applicationService,
            JobService jobService,
            NotificationService notificationService
    ) {
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.interviewRepository = interviewRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.userRepository = userRepository;
        this.applicationService = applicationService;
        this.jobService = jobService;
        this.notificationService = notificationService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> dashboard(@AuthenticationPrincipal CustomUserDetails userDetails) {
        User recruiter = userDetails.getUser();
        String rid = recruiter.getId();
        List<Job> scopedJobs = jobService.getRecruiterJobs(recruiter);
        var scopedJobIds = scopedJobs.stream().map(Job::getId).collect(java.util.stream.Collectors.toSet());
        var scopedApps = applicationRepository.findAll().stream()
                .filter(a -> scopedJobIds.contains(a.getJobId()) || rid.equals(a.getRecruiterId()))
                .toList();

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("totalJobs", (long) scopedJobs.size());
        data.put("activeJobs", scopedJobs.stream().filter(j -> j.getStatus() == JobStatus.PUBLISHED).count());
        data.put("totalApplications", (long) scopedApps.size());
        data.put("underReview", scopedApps.stream().filter(a -> a.getStatus() == ApplicationStatus.UNDER_REVIEW).count());
        data.put("shortlisted", scopedApps.stream().filter(a -> a.getStatus() == ApplicationStatus.SHORTLISTED).count());
        data.put("upcomingInterviews", interviewRepository.countByRecruiterIdAndStatusIn(
                rid, List.of(InterviewStatus.SCHEDULED, InterviewStatus.RESCHEDULED)));
        data.put("selected", scopedApps.stream().filter(a -> a.getStatus() == ApplicationStatus.SELECTED).count());
        data.put("rejected", scopedApps.stream().filter(a -> a.getStatus() == ApplicationStatus.REJECTED).count());
        data.put("unreadNotifications", notificationService.getUnreadCount(rid));
        return ResponseEntity.ok(ApiResponse.ok("Recruiter dashboard loaded", data));
    }

    @GetMapping("/candidates/{candidateId}")
    public ResponseEntity<ApiResponse<Map<String, Object>>> candidateDetails(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String candidateId
    ) {
        String rid = userDetails.getUser().getId();
        boolean authorized = applicationRepository.findByRecruiterIdOrderByAppliedAtDesc(rid).stream()
                .anyMatch(app -> candidateId.equals(app.getCandidateId()));
        if (!authorized) {
            throw new AccessDeniedException("You can only view candidates who applied to your jobs");
        }
        CandidateProfile profile = candidateProfileRepository.findByUserId(candidateId).orElse(null);
        var apps = applicationRepository.findByRecruiterIdOrderByAppliedAtDesc(rid).stream()
                .filter(a -> candidateId.equals(a.getCandidateId()))
                .toList();

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("profile", profile);
        response.put("applications", apps);
        return ResponseEntity.ok(ApiResponse.ok("Authorized candidate details retrieved", response));
    }

    @GetMapping("/comparison")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> compareCandidates(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam List<String> applicationIds
    ) {
        List<Map<String, Object>> items = applicationIds.stream().limit(3).map(appId -> {
            var app = applicationService.getApplicationAuthorized(appId, userDetails.getUser());
            CandidateProfile profile = candidateProfileRepository.findByUserId(app.getCandidateId()).orElse(null);
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("applicationId", app.getId());
            row.put("jobId", app.getJobId());
            row.put("status", app.getStatus());
            row.put("resumeFileName", app.getSubmittedResumeFileName());
            row.put("selfReportedProfile", profile);
            row.put("aiStatus", "PENDING_PHASE_04");
            return row;
        }).toList();
        return ResponseEntity.ok(ApiResponse.ok("Candidate comparison data retrieved", items));
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<UserSummaryResponse>> updateProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody Map<String, String> body
    ) {
        User user = userDetails.getUser();
        if (body.get("fullName") != null && !body.get("fullName").isBlank()) {
            user.setFullName(body.get("fullName").trim());
        }
        if (body.get("mobile") != null && !body.get("mobile").isBlank()) {
            user.setMobile(body.get("mobile").trim());
        }
        if (body.containsKey("companyName")) {
            user.setCompanyName(body.get("companyName") != null ? body.get("companyName").trim() : "");
        }
        user.setUpdatedAt(Instant.now());
        User saved = userRepository.save(user);
        return ResponseEntity.ok(ApiResponse.ok("Recruiter profile updated", UserSummaryResponse.from(saved)));
    }
}
