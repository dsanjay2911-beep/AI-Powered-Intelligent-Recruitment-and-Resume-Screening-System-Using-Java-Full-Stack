package com.talentiq.controller;

import com.talentiq.dto.ApiResponse;
import com.talentiq.dto.UserSummaryResponse;
import com.talentiq.exception.ConflictException;
import com.talentiq.exception.ResourceNotFoundException;
import com.talentiq.integration.FastApiClient;
import com.talentiq.model.AccountStatus;
import com.talentiq.model.ActivityLog;
import com.talentiq.model.Enquiry;
import com.talentiq.model.JobCategory;
import com.talentiq.model.JobStatus;
import com.talentiq.model.Role;
import com.talentiq.model.SkillMaster;
import com.talentiq.model.SystemSetting;
import com.talentiq.model.User;
import com.talentiq.repository.ActivityLogRepository;
import com.talentiq.repository.ApplicationRepository;
import com.talentiq.repository.EnquiryRepository;
import com.talentiq.repository.JobCategoryRepository;
import com.talentiq.repository.JobRepository;
import com.talentiq.repository.ResumeAnalysisRepository;
import com.talentiq.repository.SkillMasterRepository;
import com.talentiq.repository.SystemSettingRepository;
import com.talentiq.repository.UserRepository;
import com.talentiq.security.CustomUserDetails;
import com.talentiq.service.ActivityLogService;
import com.talentiq.service.EmailService;
import com.talentiq.service.HealthService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin Portal", description = "All 5 Admin modules: Dashboard, Users, Categories & Skills, AI Monitoring, Settings & Logs")
public class AdminController {

    private final UserRepository userRepository;
    private final JobRepository jobRepository;
    private final JobCategoryRepository categoryRepository;
    private final SkillMasterRepository skillRepository;
    private final ApplicationRepository applicationRepository;
    private final ResumeAnalysisRepository analysisRepository;
    private final com.talentiq.repository.ResumeRepository resumeRepository;
    private final com.talentiq.repository.InterviewRepository interviewRepository;
    private final EnquiryRepository enquiryRepository;
    private final ActivityLogRepository activityLogRepository;
    private final SystemSettingRepository settingRepository;
    private final PasswordEncoder passwordEncoder;
    private final HealthService healthService;
    private final FastApiClient fastApiClient;
    private final ActivityLogService activityLogService;
    private final EmailService emailService;
    private final com.talentiq.service.NotificationService notificationService;

    public AdminController(
            UserRepository userRepository,
            JobRepository jobRepository,
            JobCategoryRepository categoryRepository,
            SkillMasterRepository skillRepository,
            ApplicationRepository applicationRepository,
            ResumeAnalysisRepository analysisRepository,
            com.talentiq.repository.ResumeRepository resumeRepository,
            com.talentiq.repository.InterviewRepository interviewRepository,
            EnquiryRepository enquiryRepository,
            ActivityLogRepository activityLogRepository,
            SystemSettingRepository settingRepository,
            PasswordEncoder passwordEncoder,
            HealthService healthService,
            FastApiClient fastApiClient,
            ActivityLogService activityLogService,
            EmailService emailService,
            com.talentiq.service.NotificationService notificationService
    ) {
        this.userRepository = userRepository;
        this.jobRepository = jobRepository;
        this.categoryRepository = categoryRepository;
        this.skillRepository = skillRepository;
        this.applicationRepository = applicationRepository;
        this.analysisRepository = analysisRepository;
        this.resumeRepository = resumeRepository;
        this.interviewRepository = interviewRepository;
        this.enquiryRepository = enquiryRepository;
        this.activityLogRepository = activityLogRepository;
        this.settingRepository = settingRepository;
        this.passwordEncoder = passwordEncoder;
        this.healthService = healthService;
        this.fastApiClient = fastApiClient;
        this.activityLogService = activityLogService;
        this.emailService = emailService;
        this.notificationService = notificationService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> dashboard() {
        LocalDate today = LocalDate.now();
        var allApps = applicationRepository.findAll();
        var allJobs = jobRepository.findAll();
        var allUsers = userRepository.findAll();
        var allEnquiries = enquiryRepository.findAll();

        Map<String, Long> pipelineCounts = new LinkedHashMap<>();
        for (var status : com.talentiq.model.ApplicationStatus.values()) {
            pipelineCounts.put(status.name(), 0L);
        }
        for (var app : allApps) {
            pipelineCounts.put(app.getStatus().name(), pipelineCounts.getOrDefault(app.getStatus().name(), 0L) + 1L);
        }

        Map<String, Long> jobsByCategory = new LinkedHashMap<>();
        for (var job : allJobs) {
            String cat = job.getCategoryName() != null && !job.getCategoryName().isBlank()
                    ? job.getCategoryName()
                    : "Uncategorized";
            jobsByCategory.put(cat, jobsByCategory.getOrDefault(cat, 0L) + 1L);
        }

        Map<String, User> userById = new java.util.HashMap<>();
        for (var u : allUsers) userById.put(u.getId(), u);
        Map<String, com.talentiq.model.Job> jobById = new java.util.HashMap<>();
        for (var j : allJobs) jobById.put(j.getId(), j);

        var recentApplications = allApps.stream()
                .sorted((a, b) -> {
                    if (a.getAppliedAt() == null && b.getAppliedAt() == null) return 0;
                    if (a.getAppliedAt() == null) return 1;
                    if (b.getAppliedAt() == null) return -1;
                    return b.getAppliedAt().compareTo(a.getAppliedAt());
                })
                .limit(6)
                .map(a -> {
                    var u = userById.get(a.getCandidateId());
                    var j = jobById.get(a.getJobId());
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("id", a.getId());
                    row.put("candidateName", u != null ? u.getFullName() : "Candidate");
                    row.put("candidateEmail", u != null ? u.getEmail() : "");
                    row.put("jobTitle", j != null ? j.getTitle() : "Job");
                    row.put("companyName", j != null ? j.getCompanyName() : "");
                    row.put("status", a.getStatus().name());
                    row.put("appliedAt", a.getAppliedAt());
                    return row;
                })
                .toList();

        var recentJobs = allJobs.stream()
                .sorted((a, b) -> {
                    if (a.getCreatedAt() == null && b.getCreatedAt() == null) return 0;
                    if (a.getCreatedAt() == null) return 1;
                    if (b.getCreatedAt() == null) return -1;
                    return b.getCreatedAt().compareTo(a.getCreatedAt());
                })
                .limit(5)
                .map(j -> {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("id", j.getId());
                    row.put("title", j.getTitle());
                    row.put("companyName", j.getCompanyName());
                    row.put("location", j.getLocation());
                    row.put("status", j.getStatus().name());
                    row.put("applications", applicationRepository.countByJobId(j.getId()));
                    return row;
                })
                .toList();

        var pendingEnquiries = allEnquiries.stream()
                .filter(e -> !"RESOLVED".equalsIgnoreCase(e.getStatus()))
                .limit(5)
                .toList();

        long activeCandidates = userRepository.countByRoleAndStatus(Role.CANDIDATE, AccountStatus.ACTIVE);
        long pendingEnquiryCount = allEnquiries.stream().filter(e -> !"RESOLVED".equalsIgnoreCase(e.getStatus())).count();
        long openPositions = allJobs.stream()
                .filter(j -> j.getStatus() == JobStatus.PUBLISHED && (j.getApplicationDeadline() == null || !j.getApplicationDeadline().isBefore(today)))
                .mapToLong(j -> j.getVacancies() != null ? j.getVacancies() : 1)
                .sum();
        long pendingReviewApps = pipelineCounts.getOrDefault("APPLIED", 0L) + pipelineCounts.getOrDefault("UNDER_REVIEW", 0L);
        long shortlistedCount = pipelineCounts.getOrDefault("SHORTLISTED", 0L);

        var allInterviews = interviewRepository.findAll();
        long scheduledInterviewsCount = allInterviews.stream()
                .filter(iv -> iv.getStatus() == com.talentiq.model.InterviewStatus.SCHEDULED
                        || iv.getStatus() == com.talentiq.model.InterviewStatus.RESCHEDULED)
                .count();
        var upcomingInterviews = allInterviews.stream()
                .filter(iv -> iv.getStatus() == com.talentiq.model.InterviewStatus.SCHEDULED
                        || iv.getStatus() == com.talentiq.model.InterviewStatus.RESCHEDULED)
                .sorted((a, b) -> {
                    if (a.getScheduledAt() == null && b.getScheduledAt() == null) return 0;
                    if (a.getScheduledAt() == null) return 1;
                    if (b.getScheduledAt() == null) return -1;
                    return a.getScheduledAt().compareTo(b.getScheduledAt());
                })
                .limit(5)
                .map(iv -> {
                    var u = userById.get(iv.getCandidateId());
                    var j = jobById.get(iv.getJobId());
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("id", iv.getId());
                    row.put("title", iv.getTitle());
                    row.put("candidateName", u != null ? u.getFullName() : "Candidate");
                    row.put("jobTitle", j != null ? j.getTitle() : "Job");
                    row.put("mode", iv.getMode() != null ? iv.getMode().name() : "ONLINE");
                    row.put("status", iv.getStatus().name());
                    row.put("scheduledAt", iv.getScheduledAt());
                    return row;
                })
                .toList();

        var allResumes = resumeRepository.findAll();
        Map<String, Long> aiStats = new LinkedHashMap<>();
        aiStats.put("completed", allResumes.stream().filter(r -> r.getProcessingStatus() == com.talentiq.model.ResumeProcessingStatus.COMPLETED).count());
        aiStats.put("pending", allResumes.stream().filter(r -> r.getProcessingStatus() == com.talentiq.model.ResumeProcessingStatus.PENDING).count());
        aiStats.put("processing", allResumes.stream().filter(r -> r.getProcessingStatus() == com.talentiq.model.ResumeProcessingStatus.PROCESSING).count());
        aiStats.put("failed", allResumes.stream().filter(r -> r.getProcessingStatus() == com.talentiq.model.ResumeProcessingStatus.FAILED).count());
        aiStats.put("notAnalyzed", allResumes.stream().filter(r -> r.getProcessingStatus() == com.talentiq.model.ResumeProcessingStatus.NOT_ANALYZED).count());

        Map<String, Long> trendMap = new java.util.TreeMap<>();
        for (var app : allApps) {
            if (app.getAppliedAt() != null) {
                String day = app.getAppliedAt().toString().substring(0, 10);
                trendMap.put(day, trendMap.getOrDefault(day, 0L) + 1L);
            }
        }
        var applicationTrends = trendMap.entrySet().stream()
                .map(e -> Map.of("date", e.getKey(), "applications", e.getValue()))
                .toList();

        var jobWiseApplications = allJobs.stream()
                .map(j -> {
                    Map<String, Object> row = new LinkedHashMap<>();
                    row.put("title", j.getTitle().length() > 18 ? j.getTitle().substring(0, 18) + "..." : j.getTitle());
                    row.put("applications", applicationRepository.countByJobId(j.getId()));
                    return row;
                })
                .sorted((a, b) -> Long.compare((Long) b.get("applications"), (Long) a.get("applications")))
                .limit(8)
                .toList();

        Map<String, Object> data = new LinkedHashMap<>();
        data.put("totalUsers", userRepository.count());
        data.put("totalCandidates", userRepository.countByRole(Role.CANDIDATE));
        data.put("activeCandidates", activeCandidates);
        data.put("totalRecruiters", userRepository.countByRole(Role.RECRUITER));
        long publishedJobsCount = allJobs.stream()
                .filter(j -> j.getStatus() == JobStatus.PUBLISHED
                        && (j.getApplicationDeadline() == null || !j.getApplicationDeadline().isBefore(today)))
                .count();
        data.put("publishedJobs", publishedJobsCount);
        data.put("openPositions", openPositions);
        data.put("totalJobs", jobRepository.count());
        data.put("totalApplications", applicationRepository.count());
        data.put("pendingReviewApps", pendingReviewApps);
        data.put("shortlistedCount", shortlistedCount);
        data.put("scheduledInterviews", scheduledInterviewsCount);
        data.put("totalAnalyses", analysisRepository.count());
        data.put("totalEnquiries", enquiryRepository.count());
        data.put("pendingEnquiryCount", pendingEnquiryCount);
        data.put("pipelineCounts", pipelineCounts);
        data.put("jobsByCategory", jobsByCategory.entrySet().stream()
                .map(e -> Map.of("name", e.getKey(), "count", e.getValue()))
                .toList());
        data.put("applicationTrends", applicationTrends);
        data.put("jobWiseApplications", jobWiseApplications);
        data.put("aiStats", aiStats);
        data.put("upcomingInterviews", upcomingInterviews);
        data.put("recentApplications", recentApplications);
        data.put("recentJobs", recentJobs);
        data.put("pendingEnquiries", pendingEnquiries);
        data.put("recentActivity", activityLogRepository.findTop50ByOrderByCreatedAtDesc().stream().limit(6).toList());
        data.put("health", healthService.getDetailedHealth());
        return ResponseEntity.ok(ApiResponse.ok("Admin dashboard loaded", data));
    }

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<UserSummaryResponse>>> listUsers() {
        return ResponseEntity.ok(ApiResponse.ok("Users retrieved",
                userRepository.findAll().stream().map(UserSummaryResponse::from).toList()));
    }

    @PostMapping("/users/recruiters")
    public ResponseEntity<ApiResponse<UserSummaryResponse>> createRecruiter(
            @AuthenticationPrincipal CustomUserDetails admin,
            @RequestBody Map<String, String> body
    ) {
        String rawFullName = body.get("fullName");
        String rawEmail = body.get("email");
        String rawPassword = body.get("password");
        if (rawFullName == null || rawFullName.isBlank()) {
            throw new IllegalArgumentException("Full name is required");
        }
        if (rawEmail == null || rawEmail.isBlank()) {
            throw new IllegalArgumentException("Email is required");
        }
        if (rawPassword == null || rawPassword.trim().length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters");
        }
        String email = rawEmail.trim().toLowerCase();
        EmailService.validateRealEmail(email);
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("An account with this email already exists");
        }
        Instant now = Instant.now();
        User u = new User();
        u.setFullName(rawFullName.trim());
        u.setEmail(email);
        u.setMobile(body.getOrDefault("mobile", "").trim());
        u.setCompanyName(body.getOrDefault("companyName", "").trim());
        u.setPasswordHash(passwordEncoder.encode(rawPassword.trim()));
        u.setRole(Role.RECRUITER);
        u.setStatus(AccountStatus.ACTIVE);
        u.setCreatedAt(now);
        u.setUpdatedAt(now);
        User saved = userRepository.save(u);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "RECRUITER_CREATED", "USER", saved.getId(), saved.getEmail());
        String companyText = (saved.getCompanyName() != null && !saved.getCompanyName().isBlank())
                ? " for " + saved.getCompanyName()
                : "";
        notificationService.create(
                saved.getId(),
                "WELCOME",
                "Welcome to TalentIQ AI Recruiter Portal!",
                "Hi " + saved.getFullName() + ", welcome to TalentIQ AI! Your Recruiter account" + companyText + " is ready. Sign in using " + saved.getEmail() + " to post jobs and review applicants.",
                "USER",
                saved.getId()
        );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Recruiter account created successfully. Login email: " + saved.getEmail(), UserSummaryResponse.from(saved)));
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<ApiResponse<UserSummaryResponse>> updateUserStatus(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        User target = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        AccountStatus next = AccountStatus.valueOf(body.get("status").toUpperCase());
        if (target.getRole() == Role.ADMIN && next == AccountStatus.DISABLED) {
            long activeAdmins = userRepository.countByRoleAndStatus(Role.ADMIN, AccountStatus.ACTIVE);
            if (activeAdmins <= 1) {
                throw new IllegalArgumentException("Cannot disable the last active ADMIN account");
            }
        }
        target.setStatus(next);
        target.setUpdatedAt(Instant.now());
        User saved = userRepository.save(target);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "USER_STATUS_CHANGED", "USER", saved.getId(), "Status -> " + next);
        return ResponseEntity.ok(ApiResponse.ok("User status updated", UserSummaryResponse.from(saved)));
    }

    @PatchMapping("/users/{id}/password")
    public ResponseEntity<ApiResponse<UserSummaryResponse>> resetUserPassword(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        User target = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        String rawPassword = body.get("newPassword");
        if (rawPassword == null || rawPassword.trim().length() < 6) {
            throw new IllegalArgumentException("New password must be at least 6 characters");
        }
        target.setPasswordHash(passwordEncoder.encode(rawPassword.trim()));
        target.setUpdatedAt(Instant.now());
        User saved = userRepository.save(target);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "USER_PASSWORD_RESET", "USER", saved.getId(),
                "Password reset for " + saved.getEmail());
        emailService.sendNotificationEmail(
                saved.getEmail(),
                "Password Reset Notification",
                "Hello " + saved.getFullName() + ", an administrator has reset your TalentIQ AI password. You can now sign in with your updated password.");
        return ResponseEntity.ok(ApiResponse.ok(
                "Password reset successfully. New password is now active for " + saved.getEmail(),
                UserSummaryResponse.from(saved)));
    }

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<JobCategory>>> listCategories() {
        return ResponseEntity.ok(ApiResponse.ok("Categories retrieved", categoryRepository.findAll()));
    }

    @PostMapping("/categories")
    public ResponseEntity<ApiResponse<JobCategory>> createCategory(
            @AuthenticationPrincipal CustomUserDetails admin,
            @RequestBody JobCategory incoming
    ) {
        String slug = incoming.getName().trim().toLowerCase().replaceAll("[^a-z0-9]+", "-");
        if (categoryRepository.findBySlug(slug).isPresent()) {
            throw new ConflictException("Category already exists");
        }
        Instant now = Instant.now();
        incoming.setSlug(slug);
        incoming.setArchived(false);
        incoming.setCreatedAt(now);
        incoming.setUpdatedAt(now);
        JobCategory saved = categoryRepository.save(incoming);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "CATEGORY_CREATED", "CATEGORY", saved.getId(), saved.getName());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Category created", saved));
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<ApiResponse<JobCategory>> updateCategory(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody JobCategory incoming
    ) {
        JobCategory existing = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        if (incoming.getName() != null && !incoming.getName().isBlank()) {
            existing.setName(incoming.getName().trim());
            existing.setSlug(incoming.getName().trim().toLowerCase().replaceAll("[^a-z0-9]+", "-"));
        }
        if (incoming.getDescription() != null) {
            existing.setDescription(incoming.getDescription());
        }
        existing.setUpdatedAt(Instant.now());
        JobCategory saved = categoryRepository.save(existing);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "CATEGORY_UPDATED", "CATEGORY", saved.getId(), saved.getName());
        return ResponseEntity.ok(ApiResponse.ok("Category updated", saved));
    }

    @PatchMapping("/categories/{id}/archive")
    public ResponseEntity<ApiResponse<JobCategory>> toggleCategoryArchive(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id
    ) {
        JobCategory existing = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        existing.setArchived(!existing.isArchived());
        existing.setUpdatedAt(Instant.now());
        JobCategory saved = categoryRepository.save(existing);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "CATEGORY_ARCHIVED_TOGGLED", "CATEGORY", saved.getId(),
                saved.getName() + " archived=" + saved.isArchived());
        return ResponseEntity.ok(ApiResponse.ok("Category archive status updated", saved));
    }

    @GetMapping("/skills")
    public ResponseEntity<ApiResponse<List<SkillMaster>>> listSkills() {
        return ResponseEntity.ok(ApiResponse.ok("Skills retrieved", skillRepository.findAll()));
    }

    @PostMapping("/skills")
    public ResponseEntity<ApiResponse<SkillMaster>> createSkill(
            @AuthenticationPrincipal CustomUserDetails admin,
            @RequestBody SkillMaster incoming
    ) {
        if (skillRepository.findByNameIgnoreCase(incoming.getName()).isPresent()) {
            throw new ConflictException("Skill already exists");
        }
        Instant now = Instant.now();
        incoming.setCreatedAt(now);
        incoming.setUpdatedAt(now);
        SkillMaster saved = skillRepository.save(incoming);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "SKILL_CREATED", "SKILL", saved.getId(), saved.getName());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Skill created", saved));
    }

    @PutMapping("/skills/{id}")
    public ResponseEntity<ApiResponse<SkillMaster>> updateSkill(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody SkillMaster incoming
    ) {
        SkillMaster existing = skillRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Skill not found"));
        if (incoming.getName() != null && !incoming.getName().isBlank()) {
            existing.setName(incoming.getName().trim());
        }
        if (incoming.getCategory() != null) {
            existing.setCategory(incoming.getCategory());
        }
        if (incoming.getAliases() != null) {
            existing.setAliases(incoming.getAliases());
        }
        existing.setUpdatedAt(Instant.now());
        SkillMaster saved = skillRepository.save(existing);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "SKILL_UPDATED", "SKILL", saved.getId(), saved.getName());
        return ResponseEntity.ok(ApiResponse.ok("Skill updated", saved));
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/skills/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteSkill(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id
    ) {
        SkillMaster existing = skillRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Skill not found"));
        skillRepository.delete(existing);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "SKILL_DELETED", "SKILL", id, existing.getName());
        return ResponseEntity.ok(ApiResponse.ok("Skill deleted", null));
    }

    @GetMapping("/ai/models")
    public ResponseEntity<ApiResponse<Map<String, Object>>> aiModels() {
        return ResponseEntity.ok(ApiResponse.ok("AI model info retrieved", fastApiClient.getModelInfo()));
    }

    @GetMapping("/ai/evaluation")
    public ResponseEntity<ApiResponse<Map<String, Object>>> aiEvaluation() {
        return ResponseEntity.ok(ApiResponse.ok("AI model evaluation retrieved", fastApiClient.getModelEvaluation()));
    }

    @GetMapping("/ai/history")
    public ResponseEntity<ApiResponse<List<?>>> aiHistory() {
        return ResponseEntity.ok(ApiResponse.ok("AI processing history retrieved", analysisRepository.findAll()));
    }

    @GetMapping("/enquiries")
    public ResponseEntity<ApiResponse<List<Enquiry>>> listEnquiries() {
        return ResponseEntity.ok(ApiResponse.ok("Enquiries retrieved", enquiryRepository.findAll()));
    }

    @PatchMapping("/enquiries/{id}/status")
    public ResponseEntity<ApiResponse<Enquiry>> updateEnquiryStatus(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        Enquiry e = enquiryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enquiry not found"));
        e.setStatus(body.get("status").toUpperCase());
        e.setUpdatedAt(Instant.now());
        Enquiry saved = enquiryRepository.save(e);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "ENQUIRY_STATUS_UPDATED", "ENQUIRY", saved.getId(),
                saved.getSubject() + " -> " + saved.getStatus());
        return ResponseEntity.ok(ApiResponse.ok("Enquiry status updated", saved));
    }

    @org.springframework.web.bind.annotation.DeleteMapping("/enquiries/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteEnquiry(
            @AuthenticationPrincipal CustomUserDetails admin,
            @PathVariable String id
    ) {
        Enquiry e = enquiryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enquiry not found"));
        enquiryRepository.delete(e);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "ENQUIRY_DELETED", "ENQUIRY", id, e.getSubject());
        return ResponseEntity.ok(ApiResponse.ok("Enquiry deleted", null));
    }

    @GetMapping("/activity-logs")
    public ResponseEntity<ApiResponse<List<ActivityLog>>> activityLogs() {
        return ResponseEntity.ok(ApiResponse.ok("Activity logs retrieved", activityLogRepository.findTop50ByOrderByCreatedAtDesc()));
    }

    @GetMapping("/settings")
    public ResponseEntity<ApiResponse<List<SystemSetting>>> getSettings() {
        return ResponseEntity.ok(ApiResponse.ok("System settings retrieved", settingRepository.findAll()));
    }

    @PutMapping("/settings")
    public ResponseEntity<ApiResponse<SystemSetting>> saveSetting(
            @AuthenticationPrincipal CustomUserDetails admin,
            @RequestBody SystemSetting incoming
    ) {
        SystemSetting setting = settingRepository.findByKey(incoming.getKey()).orElse(new SystemSetting());
        setting.setKey(incoming.getKey());
        setting.setValue(incoming.getValue());
        setting.setDescription(incoming.getDescription());
        setting.setUpdatedAt(Instant.now());
        SystemSetting saved = settingRepository.save(setting);
        activityLogService.record(admin.getUser().getId(), "ADMIN", "SETTING_UPDATED", "SYSTEM_SETTING", saved.getId(), saved.getKey());
        return ResponseEntity.ok(ApiResponse.ok("Setting saved", saved));
    }
}
