package com.talentiq.service;

import com.talentiq.exception.ResourceNotFoundException;
import com.talentiq.model.Application;
import com.talentiq.model.ApplicationStatus;
import com.talentiq.model.Interview;
import com.talentiq.model.InterviewMode;
import com.talentiq.model.InterviewStatus;
import com.talentiq.model.Job;
import com.talentiq.model.Role;
import com.talentiq.model.User;
import com.talentiq.repository.ApplicationRepository;
import com.talentiq.repository.InterviewRepository;
import com.talentiq.repository.JobRepository;
import com.talentiq.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class InterviewService {

    private final InterviewRepository interviewRepository;
    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final ApplicationService applicationService;
    private final NotificationService notificationService;

    public InterviewService(
            InterviewRepository interviewRepository,
            ApplicationRepository applicationRepository,
            JobRepository jobRepository,
            UserRepository userRepository,
            ApplicationService applicationService,
            NotificationService notificationService
    ) {
        this.interviewRepository = interviewRepository;
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.applicationService = applicationService;
        this.notificationService = notificationService;
    }

    public Interview schedule(
            User recruiter,
            String applicationId,
            String title,
            Instant scheduledAt,
            int durationMinutes,
            InterviewMode mode,
            String meetingInformation,
            String candidateInstructions
    ) {
        Application app = applicationService.getApplicationAuthorized(applicationId, recruiter);
        if (recruiter.getRole() != Role.RECRUITER && recruiter.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Only recruiters can schedule interviews");
        }
        if (app.getStatus() != ApplicationStatus.SHORTLISTED && app.getStatus() != ApplicationStatus.INTERVIEW_SCHEDULED) {
            throw new IllegalArgumentException("Candidate must be SHORTLISTED before scheduling an interview");
        }
        if (durationMinutes <= 0 || durationMinutes > 480) {
            throw new IllegalArgumentException("Duration must be between 1 and 480 minutes");
        }
        if (scheduledAt == null) {
            throw new IllegalArgumentException("Interview date and time are required");
        }
        if (meetingInformation == null || meetingInformation.isBlank()) {
            throw new IllegalArgumentException("Meeting link, phone number, or physical location is required");
        }

        checkConflicts(recruiter.getId(), app.getCandidateId(), scheduledAt, durationMinutes, null);

        Instant now = Instant.now();
        Interview interview = new Interview();
        interview.setApplicationId(app.getId());
        interview.setCandidateId(app.getCandidateId());
        interview.setRecruiterId(recruiter.getId());
        interview.setJobId(app.getJobId());
        interview.setTitle(title != null && !title.isBlank() ? title.trim() : "Technical Interview");
        interview.setScheduledAt(scheduledAt);
        interview.setDurationMinutes(durationMinutes);
        interview.setMode(mode != null ? mode : InterviewMode.ONLINE);
        interview.setMeetingInformation(meetingInformation.trim());
        interview.setCandidateInstructions(candidateInstructions);
        interview.setStatus(InterviewStatus.SCHEDULED);
        interview.setCreatedAt(now);
        interview.setUpdatedAt(now);

        Interview saved = interviewRepository.save(interview);

        if (app.getStatus() == ApplicationStatus.SHORTLISTED) {
            applicationService.updateStatusByRecruiter(recruiter, app.getId(),
                    ApplicationStatus.INTERVIEW_SCHEDULED, "Interview scheduled: " + saved.getTitle());
        }

        notificationService.create(
                app.getCandidateId(),
                "INTERVIEW_SCHEDULED",
                "Interview Scheduled",
                "Your interview \"" + saved.getTitle() + "\" has been scheduled.",
                "INTERVIEW",
                saved.getId()
        );
        return saved;
    }

    public Interview reschedule(User recruiter, String interviewId, Instant newScheduledAt, int durationMinutes, String meetingInformation) {
        return reschedule(recruiter, interviewId, null, null, newScheduledAt, durationMinutes, meetingInformation);
    }

    public Interview reschedule(User recruiter, String interviewId, String title, InterviewMode mode, Instant newScheduledAt, int durationMinutes, String meetingInformation) {
        Interview interview = getAuthorized(interviewId, recruiter);
        if (recruiter.getRole() != Role.RECRUITER && recruiter.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Only recruiters can edit or reschedule interviews");
        }
        if (interview.getStatus() == InterviewStatus.SCHEDULED || interview.getStatus() == InterviewStatus.RESCHEDULED) {
            checkConflicts(interview.getRecruiterId(), interview.getCandidateId(), newScheduledAt, durationMinutes, interview.getId());
        }
        if (title != null && !title.isBlank()) {
            interview.setTitle(title.trim());
        }
        if (mode != null) {
            interview.setMode(mode);
        }
        interview.setScheduledAt(newScheduledAt);
        interview.setDurationMinutes(durationMinutes);
        if (meetingInformation != null && !meetingInformation.isBlank()) {
            interview.setMeetingInformation(meetingInformation.trim());
        }
        if (interview.getStatus() == InterviewStatus.SCHEDULED) {
            interview.setStatus(InterviewStatus.RESCHEDULED);
        }
        interview.setUpdatedAt(Instant.now());
        Interview saved = interviewRepository.save(interview);

        notificationService.create(
                interview.getCandidateId(),
                "INTERVIEW_RESCHEDULED",
                "Interview Updated",
                "Your interview \"" + saved.getTitle() + "\" has been updated.",
                "INTERVIEW",
                saved.getId()
        );
        return saved;
    }

    public Interview cancel(User recruiter, String interviewId, String reason) {
        Interview interview = getAuthorized(interviewId, recruiter);
        if (recruiter.getRole() != Role.RECRUITER && recruiter.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Only recruiters can cancel interviews");
        }
        if (reason == null || reason.isBlank()) {
            throw new IllegalArgumentException("A cancellation reason is required");
        }
        interview.setStatus(InterviewStatus.CANCELLED);
        interview.setCancellationReason(reason.trim());
        interview.setUpdatedAt(Instant.now());
        Interview saved = interviewRepository.save(interview);

        notificationService.create(
                interview.getCandidateId(),
                "INTERVIEW_CANCELLED",
                "Interview Cancelled",
                "Your interview \"" + saved.getTitle() + "\" was cancelled. Reason: " + reason.trim(),
                "INTERVIEW",
                saved.getId()
        );
        return saved;
    }

    public Interview complete(User recruiter, String interviewId) {
        Interview interview = getAuthorized(interviewId, recruiter);
        if (recruiter.getRole() != Role.RECRUITER && recruiter.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Only recruiters can complete interviews");
        }
        interview.setStatus(InterviewStatus.COMPLETED);
        interview.setUpdatedAt(Instant.now());
        Interview saved = interviewRepository.save(interview);

        applicationRepository.findById(interview.getApplicationId()).ifPresent(app -> {
            if (app.getStatus() == ApplicationStatus.INTERVIEW_SCHEDULED) {
                applicationService.updateStatusByRecruiter(recruiter, app.getId(),
                        ApplicationStatus.INTERVIEW_COMPLETED, "Interview completed");
            }
        });
        return saved;
    }

    public Interview submitFeedback(User recruiter, String interviewId, Interview.InterviewFeedback feedback) {
        Interview interview = getAuthorized(interviewId, recruiter);
        if (recruiter.getRole() != Role.RECRUITER && recruiter.getRole() != Role.ADMIN) {
            throw new AccessDeniedException("Only recruiters can submit interview feedback");
        }
        Interview.InterviewFeedback stamped = new Interview.InterviewFeedback(
                feedback.technicalKnowledge(),
                feedback.problemSolving(),
                feedback.communication(),
                feedback.relevantExperience(),
                feedback.strengths(),
                feedback.areasForImprovement(),
                feedback.comments(),
                feedback.recommendation(),
                recruiter.getFullName(),
                Instant.now()
        );
        interview.setFeedback(stamped);
        interview.setUpdatedAt(Instant.now());
        return interviewRepository.save(interview);
    }

    public Interview getAuthorized(String interviewId, User requester) {
        Interview interview = interviewRepository.findById(interviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found"));
        if (requester.getRole() == Role.ADMIN) return interview;
        if (requester.getRole() == Role.CANDIDATE && requester.getId().equals(interview.getCandidateId())) return interview;
        if (requester.getRole() == Role.RECRUITER && requester.getId().equals(interview.getRecruiterId())) return interview;
        throw new AccessDeniedException("You are not authorized to access this interview");
    }

    public List<Map<String, Object>> getCandidateInterviews(String candidateId) {
        return interviewRepository.findByCandidateIdOrderByScheduledAtAsc(candidateId).stream()
                .map(i -> enrich(i, false))
                .toList();
    }

    public List<Map<String, Object>> getRecruiterInterviews(String recruiterId) {
        return interviewRepository.findByRecruiterIdOrderByScheduledAtAsc(recruiterId).stream()
                .map(i -> enrich(i, true))
                .toList();
    }

    private void checkConflicts(String recruiterId, String candidateId, Instant start, int durationMinutes, String excludeId) {
        Instant end = start.plus(durationMinutes, ChronoUnit.MINUTES);
        var activeStatuses = List.of(InterviewStatus.SCHEDULED, InterviewStatus.RESCHEDULED);

        for (Interview existing : interviewRepository.findByRecruiterIdAndStatusIn(recruiterId, activeStatuses)) {
            if (existing.getId().equals(excludeId)) continue;
            if (overlaps(start, end, existing.getScheduledAt(), existing.getDurationMinutes())) {
                throw new IllegalArgumentException("You already have another interview scheduled during this time slot");
            }
        }
        for (Interview existing : interviewRepository.findByCandidateIdAndStatusIn(candidateId, activeStatuses)) {
            if (existing.getId().equals(excludeId)) continue;
            if (overlaps(start, end, existing.getScheduledAt(), existing.getDurationMinutes())) {
                throw new IllegalArgumentException("The candidate already has another interview scheduled during this time slot");
            }
        }
    }

    private boolean overlaps(Instant s1, Instant e1, Instant s2, int d2) {
        Instant e2 = s2.plus(d2, ChronoUnit.MINUTES);
        return s1.isBefore(e2) && s2.isBefore(e1);
    }

    private Map<String, Object> enrich(Interview i, boolean includePrivateFeedback) {
        Job job = jobRepository.findById(i.getJobId()).orElse(null);
        User candidate = userRepository.findById(i.getCandidateId()).orElse(null);
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", i.getId());
        map.put("applicationId", i.getApplicationId());
        map.put("jobId", i.getJobId());
        map.put("jobTitle", job != null ? job.getTitle() : "Unavailable");
        map.put("companyName", job != null ? job.getCompanyName() : "Unavailable");
        map.put("candidateId", i.getCandidateId());
        map.put("candidateName", candidate != null ? candidate.getFullName() : "Candidate");
        map.put("title", i.getTitle());
        map.put("scheduledAt", i.getScheduledAt());
        map.put("durationMinutes", i.getDurationMinutes());
        map.put("mode", i.getMode());
        map.put("meetingInformation", i.getMeetingInformation());
        map.put("candidateInstructions", i.getCandidateInstructions());
        map.put("status", i.getStatus());
        map.put("cancellationReason", i.getCancellationReason());
        if (includePrivateFeedback) {
            map.put("feedback", i.getFeedback());
        }
        return map;
    }
}
