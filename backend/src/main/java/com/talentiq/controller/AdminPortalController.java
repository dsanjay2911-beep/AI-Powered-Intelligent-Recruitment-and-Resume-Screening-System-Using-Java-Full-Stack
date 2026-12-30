package com.talentiq.controller;

import com.talentiq.dto.ApiResponse;
import com.talentiq.exception.ConflictException;
import com.talentiq.exception.ResourceNotFoundException;
import com.talentiq.integration.FastApiClient;
import com.talentiq.model.*;
import com.talentiq.repository.*;
import com.talentiq.security.CustomUserDetails;
import com.talentiq.service.ActivityLogService;
import com.talentiq.service.HealthService;
import com.talentiq.service.NotificationService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin Portal Extended", description = "Expanded 30-module enterprise administration APIs")
public class AdminPortalController {

    private final UserRepository userRepository;
    private final CandidateProfileRepository candidateProfileRepository;
    private final OrganizationRepository organizationRepository;
    private final VerificationRequestRepository verificationRequestRepository;
    private final JobRepository jobRepository;
    private final JobCategoryRepository jobCategoryRepository;
    private final ApplicationRepository applicationRepository;
    private final ResumeRepository resumeRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final InterviewRepository interviewRepository;
    private final OfferRepository offerRepository;
    private final DepartmentRepository departmentRepository;
    private final EmploymentTypeRepository employmentTypeRepository;
    private final QualificationRepository qualificationRepository;
    private final AnnouncementRepository announcementRepository;
    private final NotificationRepository notificationRepository;
    private final NotificationService notificationService;
    private final ActivityLogService activityLogService;
    private final HealthService healthService;
    private final FastApiClient fastApiClient;

    public AdminPortalController(
            UserRepository userRepository,
            CandidateProfileRepository candidateProfileRepository,
            OrganizationRepository organizationRepository,
            VerificationRequestRepository verificationRequestRepository,
            JobRepository jobRepository,
            JobCategoryRepository jobCategoryRepository,
            ApplicationRepository applicationRepository,
            ResumeRepository resumeRepository,
            ResumeAnalysisRepository resumeAnalysisRepository,
            InterviewRepository interviewRepository,
            OfferRepository offerRepository,
            DepartmentRepository departmentRepository,
            EmploymentTypeRepository employmentTypeRepository,
            QualificationRepository qualificationRepository,
            AnnouncementRepository announcementRepository,
            NotificationRepository notificationRepository,
            NotificationService notificationService,
            ActivityLogService activityLogService,
            HealthService healthService,
            FastApiClient fastApiClient
    ) {
        this.userRepository = userRepository;
        this.candidateProfileRepository = candidateProfileRepository;
        this.organizationRepository = organizationRepository;
        this.verificationRequestRepository = verificationRequestRepository;
        this.jobRepository = jobRepository;
        this.jobCategoryRepository = jobCategoryRepository;
        this.applicationRepository = applicationRepository;
        this.resumeRepository = resumeRepository;
        this.resumeAnalysisRepository = resumeAnalysisRepository;
        this.interviewRepository = interviewRepository;
        this.offerRepository = offerRepository;
        this.departmentRepository = departmentRepository;
        this.employmentTypeRepository = employmentTypeRepository;
        this.qualificationRepository = qualificationRepository;
        this.announcementRepository = announcementRepository;
        this.notificationRepository = notificationRepository;
        this.notificationService = notificationService;
        this.activityLogService = activityLogService;
        this.healthService = healthService;
        this.fastApiClient = fastApiClient;
    }

    // ---------- Module 2: Recruitment Analytics ----------
    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> analytics() {
        var users = userRepository.findAll();
        var jobs = jobRepository.findAll();
        var apps = applicationRepository.findAll();
        var interviews = interviewRepository.findAll();
        var offers = offerRepository.findAll();

        Map<String, Long> candidateRegTrend = new TreeMap<>();
        for (User u : users) {
            if (u.getRole() == Role.CANDIDATE && u.getCreatedAt() != null) {
                String day = u.getCreatedAt().toString().substring(0, 10);
                candidateRegTrend.put(day, candidateRegTrend.getOrDefault(day, 0L) + 1L);
            }
        }

        Map<String, Long> appTrend = new TreeMap<>();
        Map<String, Long> statusDist = new LinkedHashMap<>();
        for (ApplicationStatus s : ApplicationStatus.values()) statusDist.put(s.name(), 0L);
        for (Application a : apps) {
            if (a.getAppliedAt() != null) {
                String day = a.getAppliedAt().toString().substring(0, 10);
                appTrend.put(day, appTrend.getOrDefault(day, 0L) + 1L);
            }
            statusDist.put(a.getStatus().name(), statusDist.getOrDefault(a.getStatus().name(), 0L) + 1L);
        }

        Map<String, Long> catMap = new LinkedHashMap<>();
        for (Job j : jobs) {
            String cat = (j.getCategoryName() != null && !j.getCategoryName().isBlank()) ? j.getCategoryName() : "Uncategorized";
            catMap.put(cat, catMap.getOrDefault(cat, 0L) + 1L);
        }

        long totalApps = apps.size();
        long interviewedCount = interviews.stream().map(Interview::getApplicationId).filter(Objects::nonNull).distinct().count();
        long offeredCount = offers.size();
        long hiredCount = apps.stream().filter(a -> a.getStatus() == ApplicationStatus.SELECTED).count();

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("candidateRegistrationTrend", candidateRegTrend.entrySet().stream()
                .map(e -> Map.of("date", e.getKey(), "count", e.getValue())).toList());
        data.put("applicationTrend", appTrend.entrySet().stream()
                .map(e -> Map.of("date", e.getKey(), "count", e.getValue())).toList());
        data.put("statusDistribution", statusDist.entrySet().stream()
                .map(e -> Map.of("name", e.getKey(), "value", e.getValue())).toList());
        data.put("categoryAnalytics", catMap.entrySet().stream()
                .map(e -> Map.of("name", e.getKey(), "jobs", e.getValue())).toList());
        data.put("funnel", Map.of(
                "applications", totalApps,
                "interviewed", interviewedCount,
                "offered", offeredCount,
                "hired", hiredCount,
                "interviewConversionRate", totalApps > 0 ? Math.round((interviewedCount * 1000.0) / totalApps) / 10.0 : 0.0,
                "offerAcceptanceRate", offeredCount > 0 ? Math.round((offers.stream().filter(o -> "ACCEPTED".equalsIgnoreCase(o.getStatus())).count() * 1000.0) / offeredCount) / 10.0 : 0.0
        ));
        return ResponseEntity.ok(ApiResponse.ok("Recruitment analytics loaded", data));
    }

    // ---------- Module 4: Candidate Management ----------
    @GetMapping("/candidates")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> listCandidates() {
        var profilesByUser = new HashMap<String, CandidateProfile>();
        candidateProfileRepository.findAll().forEach(p -> profilesByUser.put(p.getUserId(), p));

        var list = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.CANDIDATE)
                .map(u -> {
                    var p = profilesByUser.get(u.getId());
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("id", u.getId());
                    row.put("fullName", u.getFullName());
                    row.put("email", u.getEmail());
                    row.put("mobile", u.getMobile());
                    row.put("status", u.getStatus().name());
                    row.put("headline", p != null ? p.getHeadline() : "");
                    row.put("location", p != null ? p.getLocation() : "");
                    row.put("skills", p != null && p.getSkills() != null ? p.getSkills() : List.of());
                    row.put("applicationsCount", applicationRepository.findByCandidateIdOrderByAppliedAtDesc(u.getId()).size());
                    row.put("resumesCount", resumeRepository.findByOwnerUserIdAndDeletedFalseOrderByCreatedAtDesc(u.getId()).size());
                    row.put("createdAt", u.getCreatedAt());
                    return row;
                })
                .toList();
        return ResponseEntity.ok(ApiResponse.ok("Candidates retrieved", list));
    }

    // ---------- Module 5: Recruiter Management ----------
    @GetMapping("/recruiters")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> listRecruiters() {
        var allJobs = jobRepository.findAll();
        var list = userRepository.findAll().stream()
                .filter(u -> u.getRole() == Role.RECRUITER)
                .map(u -> {
                    long postedJobs = allJobs.stream().filter(j -> u.getId().equals(j.getRecruiterId())).count();
                    long activeJobs = allJobs.stream().filter(j -> u.getId().equals(j.getRecruiterId()) && j.getStatus() == JobStatus.PUBLISHED).count();
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("id", u.getId());
                    row.put("fullName", u.getFullName());
                    row.put("email", u.getEmail());
                    row.put("mobile", u.getMobile());
                    row.put("status", u.getStatus().name());
                    row.put("postedJobs", postedJobs);
                    row.put("activeJobs", activeJobs);
                    row.put("createdAt", u.getCreatedAt());
                    return row;
                })
                .toList();
        return ResponseEntity.ok(ApiResponse.ok("Recruiters retrieved", list));
    }

    // ---------- Module 6: Organization Management ----------
    @GetMapping("/organizations")
    public ResponseEntity<ApiResponse<List<Organization>>> listOrganizations() {
        return ResponseEntity.ok(ApiResponse.ok("Organizations retrieved", organizationRepository.findAll()));
    }

    @PostMapping("/organizations")
    public ResponseEntity<ApiResponse<Organization>> createOrganization(
            @AuthenticationPrincipal CustomUserDetails admin,
            @RequestBody Organization incoming
    ) {
        if (incoming.getName() == null || incoming.getName().isBlank()) {
            throw new IllegalArgumentException("Organization name is required");
        }
        if (organizationRepository.findByNameIgnoreCase(incoming.getName().trim()).isPresent()) {
            throw new ConflictException("Organization already exists");
        }
        Instant now = Instant.now();
        incoming.setName(incoming.getName().trim());
        if (incoming.getVerificationStatus() == null || incoming.getVerificationStatus().isBlank()) {
            incoming.setVerificationStatus("PENDING");
        }
        incoming.setCreatedByUserId(admin.getUser().getId());
        incoming.setCreatedAt(now);
        incoming.setUpdatedAt(now);
        Organization saved = organizationRepository.save(incoming);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "ORGANIZATION_CREATED", "ORGANIZATION", saved.getId(), saved.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Organization created", saved));
    }

    @PutMapping("/organizations/{id}")
    public ResponseEntity<ApiResponse<Organization>> updateOrganization(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody Organization incoming
    ) {
        Organization org = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));
        if (incoming.getName() != null && !incoming.getName().isBlank()) org.setName(incoming.getName().trim());
        if (incoming.getIndustry() != null) org.setIndustry(incoming.getIndustry());
        if (incoming.getWebsite() != null) org.setWebsite(incoming.getWebsite());
        if (incoming.getLocation() != null) org.setLocation(incoming.getLocation());
        if (incoming.getSize() != null) org.setSize(incoming.getSize());
        if (incoming.getDescription() != null) org.setDescription(incoming.getDescription());
        if (incoming.getContactEmail() != null) org.setContactEmail(incoming.getContactEmail());
        org.setUpdatedAt(Instant.now());
        Organization saved = organizationRepository.save(org);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "ORGANIZATION_EDITED", "ORGANIZATION", saved.getId(), saved.getName());
        return ResponseEntity.ok(ApiResponse.ok("Organization updated", saved));
    }

    @DeleteMapping("/organizations/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteOrganization(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id
    ) {
        Organization org = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));
        org.setActive(false);
        org.setUpdatedAt(Instant.now());
        organizationRepository.save(org);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "ORGANIZATION_DEACTIVATED", "ORGANIZATION", id, org.getName());
        return ResponseEntity.ok(ApiResponse.ok("Organization deactivated", null));
    }

    @PatchMapping("/organizations/{id}/status")
    public ResponseEntity<ApiResponse<Organization>> updateOrganizationStatus(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody Map<String, Object> body
    ) {
        Organization org = organizationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));
        if (body.containsKey("verificationStatus")) {
            org.setVerificationStatus(String.valueOf(body.get("verificationStatus")).toUpperCase());
        }
        if (body.containsKey("active")) {
            org.setActive(Boolean.parseBoolean(String.valueOf(body.get("active"))));
        }
        org.setUpdatedAt(Instant.now());
        Organization saved = organizationRepository.save(org);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "ORGANIZATION_UPDATED", "ORGANIZATION", saved.getId(),
                saved.getName() + " -> " + saved.getVerificationStatus() + " (active=" + saved.isActive() + ")");
        return ResponseEntity.ok(ApiResponse.ok("Organization updated", saved));
    }

    // ---------- Module 7: Roles and Permissions ----------
    @GetMapping("/roles-permissions")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> rolesPermissions() {
        List<Map<String, Object>> matrix = List.of(
                Map.of(
                        "role", "ADMIN",
                        "description", "Platform governance, user oversight, master data, AI health monitoring and audit logging.",
                        "userCount", userRepository.countByRole(Role.ADMIN),
                        "permissions", List.of(
                                "VIEW_EXECUTIVE_DASHBOARD", "MANAGE_USERS", "MANAGE_ORGANIZATIONS",
                                "REVIEW_VERIFICATIONS", "MONITOR_JOBS_APPLICATIONS", "VIEW_AI_HEALTH",
                                "MANAGE_MASTER_DATA", "PUBLISH_ANNOUNCEMENTS", "MANAGE_SUPPORT",
                                "VIEW_AUDIT_LOGS", "MANAGE_SYSTEM_SETTINGS"
                        )
                ),
                Map.of(
                        "role", "RECRUITER",
                        "description", "Creates jobs, reviews candidate applications, runs AI screening assists, schedules interviews and issues offers.",
                        "userCount", userRepository.countByRole(Role.RECRUITER),
                        "permissions", List.of(
                                "CREATE_EDIT_OWN_JOBS", "VIEW_APPLICANTS_FOR_OWN_JOBS", "ACCESS_AUTHORIZED_RESUMES",
                                "INITIATE_AI_SCREENING", "COMPARE_CANDIDATES", "MANAGE_PIPELINE_STATUS",
                                "SCHEDULE_INTERVIEWS", "SUBMIT_INTERVIEW_FEEDBACK", "MANAGE_OFFERS"
                        )
                ),
                Map.of(
                        "role", "CANDIDATE",
                        "description", "Manages profile and resumes, discovers published jobs, submits applications, tracks interviews and responds to offers.",
                        "userCount", userRepository.countByRole(Role.CANDIDATE),
                        "permissions", List.of(
                                "MANAGE_OWN_PROFILE", "UPLOAD_MANAGE_OWN_RESUMES", "RUN_RESUME_ANALYZER",
                                "VIEW_SKILL_GAP", "VIEW_RECOMMENDED_JOBS", "BROWSE_SAVE_JOBS",
                                "APPLY_FOR_JOBS", "TRACK_OWN_APPLICATIONS", "VIEW_OWN_INTERVIEWS",
                                "RESPOND_TO_OWN_OFFERS"
                        )
                )
        );
        return ResponseEntity.ok(ApiResponse.ok("RBAC matrix retrieved", matrix));
    }

    // ---------- Module 8: Account Verification ----------
    @GetMapping("/verifications")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> listVerifications() {
        Map<String, User> userById = new HashMap<>();
        userRepository.findAll().forEach(u -> userById.put(u.getId(), u));
        var rows = verificationRequestRepository.findAllByOrderByCreatedAtDesc().stream().map(v -> {
            User u = userById.get(v.getUserId());
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", v.getId());
            m.put("userId", v.getUserId());
            m.put("userName", u != null ? u.getFullName() : "User");
            m.put("userEmail", u != null ? u.getEmail() : "");
            m.put("userRole", v.getUserRole());
            m.put("organizationName", v.getOrganizationName());
            m.put("documentType", v.getDocumentType());
            m.put("referenceNote", v.getReferenceNote());
            m.put("status", v.getStatus());
            m.put("reviewReason", v.getReviewReason());
            m.put("reviewedAt", v.getReviewedAt());
            m.put("createdAt", v.getCreatedAt());
            return m;
        }).toList();
        return ResponseEntity.ok(ApiResponse.ok("Verification requests retrieved", rows));
    }

    @PatchMapping("/verifications/{id}/review")
    public ResponseEntity<ApiResponse<VerificationRequest>> reviewVerification(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        VerificationRequest vr = verificationRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Verification request not found"));
        String decision = body.getOrDefault("status", "PENDING").toUpperCase();
        if (!List.of("APPROVED", "REJECTED", "PENDING").contains(decision)) {
            throw new IllegalArgumentException("Invalid verification status");
        }
        String reason = body.getOrDefault("reviewReason", "");
        vr.setStatus(decision);
        vr.setReviewReason(reason);
        vr.setReviewedByUserId(admin.getUser().getId());
        vr.setReviewedAt(Instant.now());
        vr.setUpdatedAt(Instant.now());
        VerificationRequest saved = verificationRequestRepository.save(vr);

        notificationService.create(
                vr.getUserId(),
                "VERIFICATION",
                "Account Verification " + decision,
                "Your verification request has been marked " + decision + (reason.isBlank() ? "." : ": " + reason),
                "VERIFICATION",
                vr.getId()
        );
        activityLogService.record(admin.getUser().getId(), "ADMIN", "VERIFICATION_" + decision, "VERIFICATION", saved.getId(),
                "User " + saved.getUserId() + " (" + saved.getUserRole() + ")");
        return ResponseEntity.ok(ApiResponse.ok("Verification updated", saved));
    }

    // ---------- Module 9: Job Management ----------
    @GetMapping("/jobs")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> listJobs() {
        Map<String, User> userById = new HashMap<>();
        userRepository.findAll().forEach(u -> userById.put(u.getId(), u));
        var rows = jobRepository.findAll().stream().map(j -> {
            User rec = userById.get(j.getRecruiterId());
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", j.getId());
            m.put("title", j.getTitle());
            m.put("companyName", j.getCompanyName());
            m.put("categoryName", j.getCategoryName());
            m.put("location", j.getLocation());
            m.put("employmentType", j.getEmploymentType() != null ? j.getEmploymentType().name() : "");
            m.put("status", j.getStatus().name());
            m.put("vacancies", j.getVacancies());
            m.put("description", j.getDescription());
            m.put("summary", j.getSummary());
            m.put("requiredSkills", j.getRequiredSkills());
            m.put("minimumExperience", j.getMinimumExperience());
            m.put("maximumExperience", j.getMaximumExperience());
            m.put("recruiterName", rec != null ? rec.getFullName() : "Recruiter");
            m.put("applicationsCount", applicationRepository.countByJobId(j.getId()));
            m.put("applicationDeadline", j.getApplicationDeadline());
            m.put("createdAt", j.getCreatedAt());
            return m;
        }).toList();
        return ResponseEntity.ok(ApiResponse.ok("Jobs retrieved", rows));
    }

    @GetMapping("/jobs/{id}")
    public ResponseEntity<ApiResponse<Job>> getJob(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok("Job retrieved",
                jobRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Job not found"))));
    }

    @PostMapping("/jobs")
    public ResponseEntity<ApiResponse<Job>> createJob(
            @AuthenticationPrincipal CustomUserDetails admin,
            @RequestBody Job incoming
    ) {
        if (incoming.getTitle() == null || incoming.getTitle().isBlank()) {
            throw new IllegalArgumentException("Job title is required");
        }
        Instant now = Instant.now();
        incoming.setTitle(incoming.getTitle().trim());
        incoming.setRecruiterId(incoming.getRecruiterId() != null && !incoming.getRecruiterId().isBlank()
                ? incoming.getRecruiterId()
                : admin.getUser().getId());
        if (incoming.getStatus() == null) incoming.setStatus(JobStatus.PUBLISHED);
        if (incoming.getStatus() == JobStatus.PUBLISHED) incoming.setPublishedAt(now);
        if (incoming.getVacancies() == null || incoming.getVacancies() < 1) incoming.setVacancies(1);
        if (incoming.getEmploymentType() == null) incoming.setEmploymentType(EmploymentType.FULL_TIME);
        if (incoming.getApplicationDeadline() == null) incoming.setApplicationDeadline(LocalDate.now().plusMonths(1));
        incoming.setCreatedAt(now);
        incoming.setUpdatedAt(now);
        Job saved = jobRepository.save(incoming);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "JOB_CREATED", "JOB", saved.getId(), saved.getTitle());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Job created", saved));
    }

    @PutMapping("/jobs/{id}")
    public ResponseEntity<ApiResponse<Job>> updateJob(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody Job incoming
    ) {
        Job existing = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        if (incoming.getTitle() != null && !incoming.getTitle().isBlank()) existing.setTitle(incoming.getTitle().trim());
        if (incoming.getCompanyName() != null) existing.setCompanyName(incoming.getCompanyName());
        if (incoming.getCategoryName() != null) existing.setCategoryName(incoming.getCategoryName());
        if (incoming.getLocation() != null) existing.setLocation(incoming.getLocation());
        if (incoming.getEmploymentType() != null) existing.setEmploymentType(incoming.getEmploymentType());
        if (incoming.getSummary() != null) existing.setSummary(incoming.getSummary());
        if (incoming.getDescription() != null) existing.setDescription(incoming.getDescription());
        if (incoming.getRequiredSkills() != null) existing.setRequiredSkills(incoming.getRequiredSkills());
        if (incoming.getMinimumExperience() != null) existing.setMinimumExperience(incoming.getMinimumExperience());
        if (incoming.getMaximumExperience() != null) existing.setMaximumExperience(incoming.getMaximumExperience());
        if (incoming.getVacancies() != null && incoming.getVacancies() > 0) existing.setVacancies(incoming.getVacancies());
        if (incoming.getApplicationDeadline() != null) existing.setApplicationDeadline(incoming.getApplicationDeadline());
        if (incoming.getStatus() != null) {
            existing.setStatus(incoming.getStatus());
            if (incoming.getStatus() == JobStatus.PUBLISHED) {
                if (existing.getPublishedAt() == null) {
                    existing.setPublishedAt(Instant.now());
                }
                if (existing.getApplicationDeadline() == null || existing.getApplicationDeadline().isBefore(LocalDate.now())) {
                    existing.setApplicationDeadline(LocalDate.now().plusMonths(1));
                }
            }
        }
        existing.setUpdatedAt(Instant.now());
        Job saved = jobRepository.save(existing);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "JOB_UPDATED", "JOB", saved.getId(), saved.getTitle());
        return ResponseEntity.ok(ApiResponse.ok("Job updated", saved));
    }

    @PatchMapping("/jobs/{id}/status")
    public ResponseEntity<ApiResponse<Job>> updateJobStatus(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        JobStatus next = JobStatus.valueOf(body.get("status").toUpperCase());
        job.setStatus(next);
        if (next == JobStatus.PUBLISHED) {
            if (job.getPublishedAt() == null) {
                job.setPublishedAt(Instant.now());
            }
            if (job.getApplicationDeadline() == null || job.getApplicationDeadline().isBefore(LocalDate.now())) {
                job.setApplicationDeadline(LocalDate.now().plusMonths(1));
            }
        }
        job.setUpdatedAt(Instant.now());
        Job saved = jobRepository.save(job);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "JOB_STATUS_CHANGED", "JOB", saved.getId(),
                saved.getTitle() + " -> " + next);
        return ResponseEntity.ok(ApiResponse.ok("Job status updated", saved));
    }

    // ---------- Module 10 & 12: Application Management & Recruitment Pipeline ----------
    @GetMapping("/applications")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> listApplications() {
        Map<String, User> userById = new HashMap<>();
        userRepository.findAll().forEach(u -> userById.put(u.getId(), u));
        Map<String, Job> jobById = new HashMap<>();
        jobRepository.findAll().forEach(j -> jobById.put(j.getId(), j));

        var rows = applicationRepository.findAll().stream()
                .sorted((a, b) -> {
                    if (a.getAppliedAt() == null && b.getAppliedAt() == null) return 0;
                    if (a.getAppliedAt() == null) return 1;
                    if (b.getAppliedAt() == null) return -1;
                    return b.getAppliedAt().compareTo(a.getAppliedAt());
                })
                .map(a -> {
                    User cand = userById.get(a.getCandidateId());
                    Job job = jobById.get(a.getJobId());
                    User rec = job != null ? userById.get(job.getRecruiterId()) : null;
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", a.getId());
                    m.put("candidateName", cand != null ? cand.getFullName() : "Candidate");
                    m.put("candidateEmail", cand != null ? cand.getEmail() : "");
                    m.put("jobId", a.getJobId());
                    m.put("jobTitle", job != null ? job.getTitle() : "Job");
                    m.put("companyName", job != null ? job.getCompanyName() : "");
                    m.put("recruiterName", rec != null ? rec.getFullName() : "Recruiter");
                    m.put("status", a.getStatus().name());
                    m.put("hasResume", a.getSubmittedResumeId() != null && !a.getSubmittedResumeId().isBlank());
                    m.put("appliedAt", a.getAppliedAt());
                    return m;
                }).toList();
        return ResponseEntity.ok(ApiResponse.ok("Applications retrieved", rows));
    }

    @PatchMapping("/applications/{id}/status")
    public ResponseEntity<ApiResponse<Application>> updateApplicationStatus(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        Application app = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));
        ApplicationStatus next = ApplicationStatus.valueOf(body.get("status").toUpperCase());
        app.setStatus(next);
        app.setUpdatedAt(Instant.now());
        Application saved = applicationRepository.save(app);

        notificationService.create(
                app.getCandidateId(),
                "APPLICATION",
                "Application Status Updated",
                "Your application status has been updated to " + next.name().replace('_', ' ') + ".",
                "APPLICATION",
                saved.getId()
        );
        activityLogService.record(admin.getUser().getId(), "ADMIN", "APPLICATION_STATUS_CHANGED", "APPLICATION", saved.getId(),
                "Status -> " + next.name());
        return ResponseEntity.ok(ApiResponse.ok("Application status updated", saved));
    }

    // ---------- Module 11: Resume Management ----------
    @GetMapping("/resumes")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> listResumes() {
        Map<String, User> userById = new HashMap<>();
        userRepository.findAll().forEach(u -> userById.put(u.getId(), u));
        var rows = resumeRepository.findAll().stream()
                .filter(r -> !r.isDeleted())
                .map(r -> {
                    User owner = userById.get(r.getOwnerUserId());
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", r.getId());
                    m.put("originalFileName", r.getOriginalFileName());
                    String fileName = r.getOriginalFileName() != null ? r.getOriginalFileName() : "";
                    String ext = fileName.contains(".") ? fileName.substring(fileName.lastIndexOf('.') + 1) : "pdf";
                    m.put("fileExtension", ext);
                    m.put("fileSizeBytes", r.getFileSize());
                    m.put("ownerName", owner != null ? owner.getFullName() : "Candidate");
                    m.put("ownerEmail", owner != null ? owner.getEmail() : "");
                    m.put("processingStatus", r.getProcessingStatus() != null ? r.getProcessingStatus().name() : "NOT_ANALYZED");
                    m.put("isDefault", r.isDefault());
                    m.put("createdAt", r.getCreatedAt());
                    return m;
                }).toList();
        return ResponseEntity.ok(ApiResponse.ok("Resumes retrieved", rows));
    }

    // ---------- Module 13 & 14: Interviews & Interview Feedback ----------
    @GetMapping("/interviews")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> listInterviews() {
        Map<String, User> userById = new HashMap<>();
        userRepository.findAll().forEach(u -> userById.put(u.getId(), u));
        Map<String, Job> jobById = new HashMap<>();
        jobRepository.findAll().forEach(j -> jobById.put(j.getId(), j));

        var rows = interviewRepository.findAll().stream().map(iv -> {
            User cand = userById.get(iv.getCandidateId());
            User rec = userById.get(iv.getRecruiterId());
            Job job = jobById.get(iv.getJobId());
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", iv.getId());
            m.put("title", iv.getTitle());
            m.put("candidateName", cand != null ? cand.getFullName() : "Candidate");
            m.put("recruiterName", rec != null ? rec.getFullName() : "Recruiter");
            m.put("jobTitle", job != null ? job.getTitle() : "Job");
            m.put("mode", iv.getMode() != null ? iv.getMode().name() : "ONLINE");
            m.put("status", iv.getStatus().name());
            m.put("scheduledAt", iv.getScheduledAt());
            m.put("durationMinutes", iv.getDurationMinutes());
            m.put("hasFeedback", iv.getFeedback() != null);
            return m;
        }).toList();
        return ResponseEntity.ok(ApiResponse.ok("Interviews retrieved", rows));
    }

    @PatchMapping("/interviews/{id}/status")
    public ResponseEntity<ApiResponse<Interview>> updateInterviewStatus(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        Interview iv = interviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found"));
        InterviewStatus next = InterviewStatus.valueOf(body.get("status").toUpperCase());
        iv.setStatus(next);
        iv.setUpdatedAt(Instant.now());
        Interview saved = interviewRepository.save(iv);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "INTERVIEW_STATUS_CHANGED", "INTERVIEW", saved.getId(),
                iv.getTitle() + " -> " + next.name());
        return ResponseEntity.ok(ApiResponse.ok("Interview status updated", saved));
    }

    @GetMapping("/interview-feedback")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> listInterviewFeedback() {
        Map<String, User> userById = new HashMap<>();
        userRepository.findAll().forEach(u -> userById.put(u.getId(), u));
        Map<String, Job> jobById = new HashMap<>();
        jobRepository.findAll().forEach(j -> jobById.put(j.getId(), j));

        var rows = interviewRepository.findAll().stream()
                .filter(iv -> iv.getFeedback() != null)
                .map(iv -> {
                    User cand = userById.get(iv.getCandidateId());
                    User rec = userById.get(iv.getRecruiterId());
                    Job job = jobById.get(iv.getJobId());
                    var fb = iv.getFeedback();
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("interviewId", iv.getId());
                    m.put("interviewTitle", iv.getTitle());
                    m.put("candidateName", cand != null ? cand.getFullName() : "Candidate");
                    m.put("recruiterName", rec != null ? rec.getFullName() : "Recruiter");
                    m.put("jobTitle", job != null ? job.getTitle() : "Job");
                    m.put("technicalKnowledge", fb.technicalKnowledge());
                    m.put("problemSolving", fb.problemSolving());
                    m.put("communication", fb.communication());
                    m.put("relevantExperience", fb.relevantExperience());
                    m.put("recommendation", fb.recommendation());
                    m.put("strengths", fb.strengths());
                    m.put("areasForImprovement", fb.areasForImprovement());
                    m.put("submittedAt", fb.submittedAt());
                    return m;
                }).toList();
        return ResponseEntity.ok(ApiResponse.ok("Interview feedback retrieved", rows));
    }

    // ---------- Module 15: Offer Management ----------
    @GetMapping("/offers")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> listOffers() {
        Map<String, User> userById = new HashMap<>();
        userRepository.findAll().forEach(u -> userById.put(u.getId(), u));
        var rows = offerRepository.findAllByOrderByCreatedAtDesc().stream().map(o -> {
            User cand = userById.get(o.getCandidateId());
            User rec = userById.get(o.getRecruiterId());
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", o.getId());
            m.put("roleTitle", o.getRoleTitle());
            m.put("companyName", o.getCompanyName());
            m.put("candidateName", cand != null ? cand.getFullName() : "Candidate");
            m.put("recruiterName", rec != null ? rec.getFullName() : "Recruiter");
            m.put("compensationPackage", o.getCompensationPackage());
            m.put("location", o.getLocation());
            m.put("joiningDate", o.getJoiningDate());
            m.put("expiryDate", o.getExpiryDate());
            m.put("status", o.getStatus());
            m.put("respondedAt", o.getRespondedAt());
            m.put("createdAt", o.getCreatedAt());
            return m;
        }).toList();
        return ResponseEntity.ok(ApiResponse.ok("Offers retrieved", rows));
    }

    @PatchMapping("/offers/{id}/status")
    public ResponseEntity<ApiResponse<Offer>> updateOfferStatus(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        Offer offer = offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offer not found"));
        String next = body.getOrDefault("status", "SENT").toUpperCase();
        offer.setStatus(next);
        offer.setUpdatedAt(Instant.now());
        Offer saved = offerRepository.save(offer);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "OFFER_STATUS_CHANGED", "OFFER", saved.getId(),
                saved.getRoleTitle() + " -> " + next);
        return ResponseEntity.ok(ApiResponse.ok("Offer status updated", saved));
    }

    @DeleteMapping("/offers/{id}")
    public ResponseEntity<ApiResponse<Offer>> withdrawOffer(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id
    ) {
        Offer offer = offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offer not found"));
        offer.setStatus("WITHDRAWN");
        offer.setUpdatedAt(Instant.now());
        Offer saved = offerRepository.save(offer);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "OFFER_WITHDRAWN", "OFFER", saved.getId(), saved.getRoleTitle());
        return ResponseEntity.ok(ApiResponse.ok("Offer withdrawn", saved));
    }

    // ---------- Module 18: AI Performance Analytics ----------
    @GetMapping("/ai/performance")
    public ResponseEntity<ApiResponse<Map<String, Object>>> aiPerformance() {
        var resumes = resumeRepository.findAll().stream().filter(r -> !r.isDeleted()).toList();
        long completed = resumes.stream().filter(r -> r.getProcessingStatus() == ResumeProcessingStatus.COMPLETED).count();
        long failed = resumes.stream().filter(r -> r.getProcessingStatus() == ResumeProcessingStatus.FAILED).count();
        long pending = resumes.stream().filter(r -> r.getProcessingStatus() == ResumeProcessingStatus.PENDING
                || r.getProcessingStatus() == ResumeProcessingStatus.PROCESSING).count();
        long notAnalyzed = resumes.stream().filter(r -> r.getProcessingStatus() == ResumeProcessingStatus.NOT_ANALYZED).count();
        long totalAnalyses = resumeAnalysisRepository.count();

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("totalResumes", resumes.size());
        data.put("completed", completed);
        data.put("failed", failed);
        data.put("pending", pending);
        data.put("notAnalyzed", notAnalyzed);
        data.put("totalAnalyses", totalAnalyses);
        data.put("failureRate", (completed + failed) > 0 ? Math.round((failed * 1000.0) / (completed + failed)) / 10.0 : 0.0);
        data.put("modelInfo", fastApiClient.getModelInfo());
        data.put("evaluation", fastApiClient.getModelEvaluation());
        return ResponseEntity.ok(ApiResponse.ok("AI performance analytics retrieved", data));
    }

    // ---------- Module 20-23: Master Data CRUD (Departments, Employment Types, Qualifications) ----------
    @GetMapping("/departments")
    public ResponseEntity<ApiResponse<List<Department>>> listDepartments() {
        return ResponseEntity.ok(ApiResponse.ok("Departments retrieved", departmentRepository.findAll()));
    }

    @PostMapping("/departments")
    public ResponseEntity<ApiResponse<Department>> createDepartment(
            @AuthenticationPrincipal CustomUserDetails admin,
            @RequestBody Department incoming
    ) {
        if (departmentRepository.findByNameIgnoreCase(incoming.getName().trim()).isPresent()) {
            throw new ConflictException("Department already exists");
        }
        Instant now = Instant.now();
        incoming.setName(incoming.getName().trim());
        incoming.setActive(true);
        incoming.setCreatedAt(now);
        incoming.setUpdatedAt(now);
        Department saved = departmentRepository.save(incoming);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "DEPARTMENT_CREATED", "DEPARTMENT", saved.getId(), saved.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Department created", saved));
    }

    @PutMapping("/departments/{id}")
    public ResponseEntity<ApiResponse<Department>> updateDepartment(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody Department incoming
    ) {
        Department d = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
        if (incoming.getName() != null && !incoming.getName().isBlank()) d.setName(incoming.getName().trim());
        if (incoming.getCode() != null) d.setCode(incoming.getCode());
        if (incoming.getDescription() != null) d.setDescription(incoming.getDescription());
        d.setUpdatedAt(Instant.now());
        Department saved = departmentRepository.save(d);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "DEPARTMENT_UPDATED", "DEPARTMENT", saved.getId(), saved.getName());
        return ResponseEntity.ok(ApiResponse.ok("Department updated", saved));
    }

    @PatchMapping("/departments/{id}/toggle")
    public ResponseEntity<ApiResponse<Department>> toggleDepartment(@PathVariable String id) {
        Department d = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
        d.setActive(!d.isActive());
        d.setUpdatedAt(Instant.now());
        return ResponseEntity.ok(ApiResponse.ok("Department updated", departmentRepository.save(d)));
    }

    @GetMapping("/employment-types")
    public ResponseEntity<ApiResponse<List<EmploymentTypeMaster>>> listEmploymentTypes() {
        return ResponseEntity.ok(ApiResponse.ok("Employment types retrieved", employmentTypeRepository.findAll()));
    }

    @PostMapping("/employment-types")
    public ResponseEntity<ApiResponse<EmploymentTypeMaster>> createEmploymentType(
            @AuthenticationPrincipal CustomUserDetails admin,
            @RequestBody EmploymentTypeMaster incoming
    ) {
        if (employmentTypeRepository.findByNameIgnoreCase(incoming.getName().trim()).isPresent()) {
            throw new ConflictException("Employment type already exists");
        }
        Instant now = Instant.now();
        incoming.setName(incoming.getName().trim());
        incoming.setActive(true);
        incoming.setCreatedAt(now);
        incoming.setUpdatedAt(now);
        EmploymentTypeMaster saved = employmentTypeRepository.save(incoming);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "EMPLOYMENT_TYPE_CREATED", "MASTER_DATA", saved.getId(), saved.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Employment type created", saved));
    }

    @PutMapping("/employment-types/{id}")
    public ResponseEntity<ApiResponse<EmploymentTypeMaster>> updateEmploymentType(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody EmploymentTypeMaster incoming
    ) {
        EmploymentTypeMaster e = employmentTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employment type not found"));
        if (incoming.getName() != null && !incoming.getName().isBlank()) e.setName(incoming.getName().trim());
        if (incoming.getCode() != null) e.setCode(incoming.getCode());
        if (incoming.getDescription() != null) e.setDescription(incoming.getDescription());
        e.setUpdatedAt(Instant.now());
        EmploymentTypeMaster saved = employmentTypeRepository.save(e);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "EMPLOYMENT_TYPE_UPDATED", "MASTER_DATA", saved.getId(), saved.getName());
        return ResponseEntity.ok(ApiResponse.ok("Employment type updated", saved));
    }

    @PatchMapping("/employment-types/{id}/toggle")
    public ResponseEntity<ApiResponse<EmploymentTypeMaster>> toggleEmploymentType(@PathVariable String id) {
        EmploymentTypeMaster e = employmentTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employment type not found"));
        e.setActive(!e.isActive());
        e.setUpdatedAt(Instant.now());
        return ResponseEntity.ok(ApiResponse.ok("Employment type updated", employmentTypeRepository.save(e)));
    }

    @GetMapping("/qualifications")
    public ResponseEntity<ApiResponse<List<QualificationMaster>>> listQualifications() {
        return ResponseEntity.ok(ApiResponse.ok("Qualifications retrieved", qualificationRepository.findAll()));
    }

    @PostMapping("/qualifications")
    public ResponseEntity<ApiResponse<QualificationMaster>> createQualification(
            @AuthenticationPrincipal CustomUserDetails admin,
            @RequestBody QualificationMaster incoming
    ) {
        if (qualificationRepository.findByNameIgnoreCase(incoming.getName().trim()).isPresent()) {
            throw new ConflictException("Qualification already exists");
        }
        Instant now = Instant.now();
        incoming.setName(incoming.getName().trim());
        incoming.setActive(true);
        incoming.setCreatedAt(now);
        incoming.setUpdatedAt(now);
        QualificationMaster saved = qualificationRepository.save(incoming);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "QUALIFICATION_CREATED", "MASTER_DATA", saved.getId(), saved.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Qualification created", saved));
    }

    @PutMapping("/qualifications/{id}")
    public ResponseEntity<ApiResponse<QualificationMaster>> updateQualification(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody QualificationMaster incoming
    ) {
        QualificationMaster q = qualificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Qualification not found"));
        if (incoming.getName() != null && !incoming.getName().isBlank()) q.setName(incoming.getName().trim());
        if (incoming.getLevel() != null) q.setLevel(incoming.getLevel());
        if (incoming.getDescription() != null) q.setDescription(incoming.getDescription());
        q.setUpdatedAt(Instant.now());
        QualificationMaster saved = qualificationRepository.save(q);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "QUALIFICATION_UPDATED", "MASTER_DATA", saved.getId(), saved.getName());
        return ResponseEntity.ok(ApiResponse.ok("Qualification updated", saved));
    }

    @PatchMapping("/qualifications/{id}/toggle")
    public ResponseEntity<ApiResponse<QualificationMaster>> toggleQualification(@PathVariable String id) {
        QualificationMaster q = qualificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Qualification not found"));
        q.setActive(!q.isActive());
        q.setUpdatedAt(Instant.now());
        return ResponseEntity.ok(ApiResponse.ok("Qualification updated", qualificationRepository.save(q)));
    }

    // ---------- Module 24: Notification Management ----------
    @GetMapping("/notifications-overview")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> notificationsOverview() {
        Map<String, User> userById = new HashMap<>();
        userRepository.findAll().forEach(u -> userById.put(u.getId(), u));
        var rows = notificationRepository.findAll().stream()
                .sorted((a, b) -> {
                    if (a.getCreatedAt() == null && b.getCreatedAt() == null) return 0;
                    if (a.getCreatedAt() == null) return 1;
                    if (b.getCreatedAt() == null) return -1;
                    return b.getCreatedAt().compareTo(a.getCreatedAt());
                })
                .limit(100)
                .map(n -> {
                    User u = userById.get(n.getUserId());
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", n.getId());
                    m.put("recipientName", u != null ? u.getFullName() : "User");
                    m.put("recipientRole", u != null ? u.getRole().name() : "");
                    m.put("type", n.getType());
                    m.put("title", n.getTitle());
                    m.put("message", n.getMessage());
                    m.put("read", n.isRead());
                    m.put("createdAt", n.getCreatedAt());
                    return m;
                }).toList();
        return ResponseEntity.ok(ApiResponse.ok("Notifications overview loaded", rows));
    }

    // ---------- Module 26: Announcements ----------
    @GetMapping("/announcements")
    public ResponseEntity<ApiResponse<List<Announcement>>> listAnnouncements() {
        return ResponseEntity.ok(ApiResponse.ok("Announcements retrieved", announcementRepository.findAllByOrderByCreatedAtDesc()));
    }

    @PostMapping("/announcements")
    public ResponseEntity<ApiResponse<Announcement>> createAnnouncement(
            @AuthenticationPrincipal CustomUserDetails admin,
            @RequestBody Announcement incoming
    ) {
        Instant now = Instant.now();
        incoming.setCreatedByUserId(admin.getUser().getId());
        if (incoming.getTargetRoles() == null || incoming.getTargetRoles().isEmpty()) {
            incoming.setTargetRoles(List.of("ALL"));
        }
        incoming.setCreatedAt(now);
        incoming.setUpdatedAt(now);
        Announcement saved = announcementRepository.save(incoming);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "ANNOUNCEMENT_CREATED", "ANNOUNCEMENT", saved.getId(), saved.getTitle());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Announcement published", saved));
    }

    @PutMapping("/announcements/{id}")
    public ResponseEntity<ApiResponse<Announcement>> updateAnnouncement(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody Announcement incoming
    ) {
        Announcement a = announcementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Announcement not found"));
        if (incoming.getTitle() != null && !incoming.getTitle().isBlank()) a.setTitle(incoming.getTitle().trim());
        if (incoming.getMessage() != null) a.setMessage(incoming.getMessage());
        if (incoming.getPriority() != null) a.setPriority(incoming.getPriority());
        if (incoming.getTargetRoles() != null && !incoming.getTargetRoles().isEmpty()) a.setTargetRoles(incoming.getTargetRoles());
        a.setUpdatedAt(Instant.now());
        Announcement saved = announcementRepository.save(a);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "ANNOUNCEMENT_EDITED", "ANNOUNCEMENT", saved.getId(), saved.getTitle());
        return ResponseEntity.ok(ApiResponse.ok("Announcement updated", saved));
    }

    @DeleteMapping("/announcements/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteAnnouncement(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id
    ) {
        Announcement a = announcementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Announcement not found"));
        announcementRepository.delete(a);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "ANNOUNCEMENT_DELETED", "ANNOUNCEMENT", id, a.getTitle());
        return ResponseEntity.ok(ApiResponse.ok("Announcement deleted", null));
    }

    @PatchMapping("/announcements/{id}/toggle")
    public ResponseEntity<ApiResponse<Announcement>> toggleAnnouncement(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id
    ) {
        Announcement a = announcementRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Announcement not found"));
        a.setPublished(!a.isPublished());
        a.setUpdatedAt(Instant.now());
        Announcement saved = announcementRepository.save(a);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "ANNOUNCEMENT_UPDATED", "ANNOUNCEMENT", saved.getId(),
                saved.getTitle() + " published=" + saved.isPublished());
        return ResponseEntity.ok(ApiResponse.ok("Announcement updated", saved));
    }

    // ---------- Module 27: Reports and Exports Summary ----------
    @GetMapping("/reports-summary")
    public ResponseEntity<ApiResponse<Map<String, Object>>> reportsSummary() {
        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("generatedAt", Instant.now());
        summary.put("users", userRepository.count());
        summary.put("candidates", userRepository.countByRole(Role.CANDIDATE));
        summary.put("recruiters", userRepository.countByRole(Role.RECRUITER));
        summary.put("organizations", organizationRepository.count());
        summary.put("jobs", jobRepository.count());
        summary.put("publishedJobs", jobRepository.countByStatusAndApplicationDeadlineGreaterThanEqual(JobStatus.PUBLISHED, LocalDate.now()));
        summary.put("applications", applicationRepository.count());
        summary.put("resumes", resumeRepository.findAll().stream().filter(r -> !r.isDeleted()).count());
        summary.put("aiAnalyses", resumeAnalysisRepository.count());
        summary.put("interviews", interviewRepository.count());
        summary.put("offers", offerRepository.count());
        summary.put("categories", jobCategoryRepository.count());
        summary.put("departments", departmentRepository.count());
        return ResponseEntity.ok(ApiResponse.ok("Reports summary generated", summary));
    }

    // ---------- Module 29: System Health ----------
    @GetMapping("/system-health")
    public ResponseEntity<ApiResponse<com.talentiq.dto.HealthStatusResponse>> systemHealth() {
        return ResponseEntity.ok(ApiResponse.ok("System health retrieved", healthService.getDetailedHealth()));
    }
}
