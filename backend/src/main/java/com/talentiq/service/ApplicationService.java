package com.talentiq.service;

import com.talentiq.exception.ConflictException;
import com.talentiq.exception.ResourceNotFoundException;
import com.talentiq.model.AccountStatus;
import com.talentiq.model.Application;
import com.talentiq.model.ApplicationHistory;
import com.talentiq.model.ApplicationStatus;
import com.talentiq.model.Job;
import com.talentiq.model.JobStatus;
import com.talentiq.model.Resume;
import com.talentiq.model.Role;
import com.talentiq.model.User;
import com.talentiq.repository.ApplicationHistoryRepository;
import com.talentiq.repository.ApplicationRepository;
import com.talentiq.repository.JobRepository;
import com.talentiq.repository.ResumeRepository;
import com.talentiq.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class ApplicationService {

    private static final Map<ApplicationStatus, Set<ApplicationStatus>> ALLOWED_TRANSITIONS =
            new EnumMap<>(ApplicationStatus.class);

    static {
        ALLOWED_TRANSITIONS.put(ApplicationStatus.APPLIED,
                EnumSet.of(ApplicationStatus.UNDER_REVIEW, ApplicationStatus.WITHDRAWN));
        ALLOWED_TRANSITIONS.put(ApplicationStatus.UNDER_REVIEW,
                EnumSet.of(ApplicationStatus.SHORTLISTED, ApplicationStatus.REJECTED, ApplicationStatus.WITHDRAWN));
        ALLOWED_TRANSITIONS.put(ApplicationStatus.SHORTLISTED,
                EnumSet.of(ApplicationStatus.UNDER_REVIEW, ApplicationStatus.INTERVIEW_SCHEDULED, ApplicationStatus.REJECTED, ApplicationStatus.WITHDRAWN));
        ALLOWED_TRANSITIONS.put(ApplicationStatus.INTERVIEW_SCHEDULED,
                EnumSet.of(ApplicationStatus.INTERVIEW_COMPLETED, ApplicationStatus.SHORTLISTED, ApplicationStatus.WITHDRAWN));
        ALLOWED_TRANSITIONS.put(ApplicationStatus.INTERVIEW_COMPLETED,
                EnumSet.of(ApplicationStatus.SELECTED, ApplicationStatus.REJECTED));
        ALLOWED_TRANSITIONS.put(ApplicationStatus.SELECTED, EnumSet.noneOf(ApplicationStatus.class));
        ALLOWED_TRANSITIONS.put(ApplicationStatus.REJECTED, EnumSet.noneOf(ApplicationStatus.class));
        ALLOWED_TRANSITIONS.put(ApplicationStatus.WITHDRAWN, EnumSet.noneOf(ApplicationStatus.class));
    }

    private final ApplicationRepository applicationRepository;
    private final ApplicationHistoryRepository historyRepository;
    private final JobRepository jobRepository;
    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final ActivityLogService activityLogService;
    private final JobService jobService;

    public ApplicationService(
            ApplicationRepository applicationRepository,
            ApplicationHistoryRepository historyRepository,
            JobRepository jobRepository,
            ResumeRepository resumeRepository,
            UserRepository userRepository,
            NotificationService notificationService,
            ActivityLogService activityLogService,
            JobService jobService
    ) {
        this.applicationRepository = applicationRepository;
        this.historyRepository = historyRepository;
        this.jobRepository = jobRepository;
        this.resumeRepository = resumeRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.activityLogService = activityLogService;
        this.jobService = jobService;
    }

    public Application apply(User candidate, String jobId, String resumeId, String coverLetter) {
        if (candidate.getStatus() != AccountStatus.ACTIVE) {
            throw new AccessDeniedException("Inactive accounts cannot submit applications");
        }
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        if (job.getStatus() != JobStatus.PUBLISHED) {
            throw new IllegalArgumentException("This job is not accepting applications");
        }
        if (job.getApplicationDeadline() != null && job.getApplicationDeadline().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("The application deadline for this job has passed");
        }
        if (applicationRepository.existsByCandidateIdAndJobId(candidate.getId(), jobId)) {
            throw new ConflictException("You have already applied for this job");
        }
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResourceNotFoundException("Selected resume not found"));
        if (resume.isDeleted() || !candidate.getId().equals(resume.getOwnerUserId())) {
            throw new AccessDeniedException("Selected resume does not belong to you");
        }

        Instant now = Instant.now();
        Application app = new Application();
        app.setCandidateId(candidate.getId());
        app.setJobId(job.getId());
        app.setRecruiterId(job.getRecruiterId());
        app.setSubmittedResumeId(resume.getId());
        app.setSubmittedResumeFileName(resume.getOriginalFileName());
        app.setCoverLetter(coverLetter != null ? coverLetter.trim() : null);
        app.setStatus(ApplicationStatus.APPLIED);
        app.setAppliedAt(now);
        app.setUpdatedAt(now);

        Application saved = applicationRepository.save(app);
        recordHistory(saved.getId(), null, ApplicationStatus.APPLIED, candidate, "Application submitted");

        if (job.getRecruiterId() != null) {
            notificationService.create(
                    job.getRecruiterId(),
                    "APPLICATION_SUBMITTED",
                    "New Application Received",
                    candidate.getFullName() + " applied for " + job.getTitle(),
                    "APPLICATION",
                    saved.getId()
            );
        }
        notificationService.create(
                candidate.getId(),
                "APPLICATION_SUBMITTED",
                "Application Submitted",
                "Your application for " + job.getTitle() + " at " + job.getCompanyName() + " was received.",
                "APPLICATION",
                saved.getId()
        );
        activityLogService.record(candidate.getId(), candidate.getRole().name(), "APPLICATION_SUBMITTED", "APPLICATION", saved.getId(), job.getTitle());
        return saved;
    }

    public List<Map<String, Object>> getCandidateApplications(String candidateId) {
        return applicationRepository.findByCandidateIdOrderByAppliedAtDesc(candidateId).stream()
                .map(this::enrichForCandidate)
                .toList();
    }

    public List<Map<String, Object>> getRecruiterApplications(String recruiterId, ApplicationStatus statusFilter, String jobIdFilter) {
        User recruiter = userRepository.findById(recruiterId).orElse(null);
        Set<String> allowedJobIds = jobService.getRecruiterJobs(recruiter).stream()
                .map(Job::getId)
                .collect(java.util.stream.Collectors.toSet());
        List<Application> apps = applicationRepository.findAll().stream()
                .filter(a -> allowedJobIds.contains(a.getJobId()) || recruiterId.equals(a.getRecruiterId()))
                .filter(a -> statusFilter == null || a.getStatus() == statusFilter)
                .filter(a -> jobIdFilter == null || jobIdFilter.isBlank() || jobIdFilter.equals(a.getJobId()))
                .sorted((a, b) -> {
                    if (a.getAppliedAt() == null && b.getAppliedAt() == null) return 0;
                    if (a.getAppliedAt() == null) return 1;
                    if (b.getAppliedAt() == null) return -1;
                    return b.getAppliedAt().compareTo(a.getAppliedAt());
                })
                .toList();
        return apps.stream().map(this::enrichForRecruiter).toList();
    }

    public Application getApplicationAuthorized(String applicationId, User requester) {
        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));
        if (requester.getRole() == Role.ADMIN) return app;
        if (requester.getRole() == Role.RECRUITER) {
            if (requester.getId().equals(app.getRecruiterId())) return app;
            Job job = jobRepository.findById(app.getJobId()).orElse(null);
            if (jobService.belongsToRecruiter(job, requester)) return app;
        }
        if (requester.getRole() == Role.CANDIDATE && requester.getId().equals(app.getCandidateId())) return app;
        throw new AccessDeniedException("You are not authorized to access this application");
    }

    public Map<String, Object> getApplicationDetail(String applicationId, User requester) {
        Application app = getApplicationAuthorized(applicationId, requester);
        return requester.getRole() == Role.CANDIDATE ? enrichForCandidate(app) : enrichForRecruiter(app);
    }

    public List<ApplicationHistory> getHistory(String applicationId, User requester) {
        getApplicationAuthorized(applicationId, requester);
        return historyRepository.findByApplicationIdOrderByChangedAtAsc(applicationId);
    }

    public Application updateStatusByRecruiter(User recruiter, String applicationId, ApplicationStatus targetStatus, String reason) {
        Application app = getApplicationAuthorized(applicationId, recruiter);
        if (recruiter.getRole() != Role.RECRUITER && recruiter.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Only recruiters or admins can update recruitment status");
        }
        String effectiveReason = (reason != null && !reason.isBlank())
                ? reason.trim()
                : "Status updated to " + targetStatus.name().replace('_', ' ') + " by " + recruiter.getRole().name();

        ApplicationStatus previous = app.getStatus();
        Instant now = Instant.now();
        app.setStatus(targetStatus);
        app.setUpdatedAt(now);

        if (targetStatus == ApplicationStatus.SHORTLISTED) {
            app.setShortlistedAt(now);
            app.setShortlistedBy(recruiter.getFullName());
            app.setShortlistReason(effectiveReason);
        }
        if (targetStatus == ApplicationStatus.SELECTED || targetStatus == ApplicationStatus.REJECTED) {
            app.setFinalDecisionReason(effectiveReason);
        }

        Application saved = applicationRepository.save(app);
        recordHistory(saved.getId(), previous, targetStatus, recruiter, effectiveReason);

        Job job = jobRepository.findById(app.getJobId()).orElse(null);
        String jobTitle = job != null ? job.getTitle() : "your application";
        notificationService.create(
                app.getCandidateId(),
                "STATUS_UPDATED",
                "Application Status Updated",
                "Your application for " + jobTitle + " moved to " + targetStatus.name().replace('_', ' '),
                "APPLICATION",
                saved.getId()
        );
        return saved;
    }

    public Application withdrawByCandidate(User candidate, String applicationId, String reason) {
        Application app = getApplicationAuthorized(applicationId, candidate);
        if (!candidate.getId().equals(app.getCandidateId())) {
            throw new AccessDeniedException("You can only withdraw your own application");
        }
        validateTransition(app.getStatus(), ApplicationStatus.WITHDRAWN);

        ApplicationStatus previous = app.getStatus();
        Instant now = Instant.now();
        app.setStatus(ApplicationStatus.WITHDRAWN);
        app.setWithdrawalReason(reason);
        app.setWithdrawnAt(now);
        app.setUpdatedAt(now);

        Application saved = applicationRepository.save(app);
        recordHistory(saved.getId(), previous, ApplicationStatus.WITHDRAWN, candidate,
                reason != null && !reason.isBlank() ? reason : "Withdrawn by candidate");

        if (app.getRecruiterId() != null) {
            notificationService.create(
                    app.getRecruiterId(),
                    "APPLICATION_WITHDRAWN",
                    "Application Withdrawn",
                    candidate.getFullName() + " withdrew their application.",
                    "APPLICATION",
                    saved.getId()
            );
        }
        return saved;
    }

    public Application addPrivateNote(User recruiter, String applicationId, String note) {
        Application app = getApplicationAuthorized(applicationId, recruiter);
        if (recruiter.getRole() != Role.RECRUITER && recruiter.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Only recruiters can add private notes");
        }
        if (note == null || note.isBlank()) {
            throw new IllegalArgumentException("Note cannot be empty");
        }
        app.getPrivateNotes().add(new Application.ReviewNote(
                recruiter.getId(), recruiter.getFullName(), note.trim(), Instant.now()));
        app.setUpdatedAt(Instant.now());
        return applicationRepository.save(app);
    }

    private void validateTransition(ApplicationStatus current, ApplicationStatus next) {
        Set<ApplicationStatus> allowed = ALLOWED_TRANSITIONS.getOrDefault(current, Set.of());
        if (!allowed.contains(next)) {
            throw new IllegalArgumentException(
                    "Invalid status transition from " + current + " to " + next);
        }
    }

    private void recordHistory(String applicationId, ApplicationStatus previous, ApplicationStatus next, User actor, String reason) {
        ApplicationHistory history = new ApplicationHistory();
        history.setApplicationId(applicationId);
        history.setPreviousStatus(previous);
        history.setNewStatus(next);
        history.setChangedByUserId(actor.getId());
        history.setChangedByName(actor.getFullName());
        history.setReason(reason);
        history.setChangedAt(Instant.now());
        historyRepository.save(history);
    }

    private Map<String, Object> enrichForCandidate(Application app) {
        Job job = jobRepository.findById(app.getJobId()).orElse(null);
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", app.getId());
        map.put("jobId", app.getJobId());
        map.put("jobTitle", job != null ? job.getTitle() : "Unavailable");
        map.put("companyName", job != null ? job.getCompanyName() : "Unavailable");
        map.put("location", job != null ? job.getLocation() : null);
        map.put("submittedResumeId", app.getSubmittedResumeId());
        map.put("submittedResumeFileName", app.getSubmittedResumeFileName());
        map.put("coverLetter", app.getCoverLetter());
        map.put("status", app.getStatus());
        map.put("appliedAt", app.getAppliedAt());
        map.put("updatedAt", app.getUpdatedAt());
        map.put("withdrawnAt", app.getWithdrawnAt());
        map.put("withdrawalReason", app.getWithdrawalReason());
        map.put("candidateVisibleMessages", app.getCandidateVisibleMessages());
        // Never expose privateNotes or internal shortlist/rejection notes unless final decision is visible
        map.put("finalDecisionReason",
                (app.getStatus() == ApplicationStatus.SELECTED || app.getStatus() == ApplicationStatus.REJECTED)
                        ? app.getFinalDecisionReason()
                        : null);
        return map;
    }

    private Map<String, Object> enrichForRecruiter(Application app) {
        Job job = jobRepository.findById(app.getJobId()).orElse(null);
        User candidate = userRepository.findById(app.getCandidateId()).orElse(null);
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", app.getId());
        map.put("candidateId", app.getCandidateId());
        map.put("candidateName", candidate != null ? candidate.getFullName() : "Candidate");
        map.put("candidateEmail", candidate != null ? candidate.getEmail() : null);
        map.put("jobId", app.getJobId());
        map.put("jobTitle", job != null ? job.getTitle() : "Unavailable");
        map.put("companyName", job != null ? job.getCompanyName() : "Unavailable");
        map.put("submittedResumeId", app.getSubmittedResumeId());
        map.put("submittedResumeFileName", app.getSubmittedResumeFileName());
        map.put("coverLetter", app.getCoverLetter());
        map.put("status", app.getStatus());
        map.put("shortlistReason", app.getShortlistReason());
        map.put("shortlistedAt", app.getShortlistedAt());
        map.put("shortlistedBy", app.getShortlistedBy());
        map.put("finalDecisionReason", app.getFinalDecisionReason());
        map.put("privateNotes", app.getPrivateNotes());
        map.put("appliedAt", app.getAppliedAt());
        map.put("updatedAt", app.getUpdatedAt());
        return map;
    }
}
