package com.talentiq.service;

import com.talentiq.model.ApplicationStatus;
import com.talentiq.model.CandidateProfile;
import com.talentiq.model.InterviewStatus;
import com.talentiq.model.JobStatus;
import com.talentiq.model.User;
import com.talentiq.repository.ApplicationRepository;
import com.talentiq.repository.CandidateProfileRepository;
import com.talentiq.repository.InterviewRepository;
import com.talentiq.repository.JobRepository;
import com.talentiq.repository.ResumeRepository;
import com.talentiq.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class CandidateService {

    private final CandidateProfileRepository profileRepository;
    private final UserRepository userRepository;
    private final ResumeRepository resumeRepository;
    private final ApplicationRepository applicationRepository;
    private final InterviewRepository interviewRepository;
    private final JobRepository jobRepository;
    private final NotificationService notificationService;

    public CandidateService(
            CandidateProfileRepository profileRepository,
            UserRepository userRepository,
            ResumeRepository resumeRepository,
            ApplicationRepository applicationRepository,
            InterviewRepository interviewRepository,
            JobRepository jobRepository,
            NotificationService notificationService
    ) {
        this.profileRepository = profileRepository;
        this.userRepository = userRepository;
        this.resumeRepository = resumeRepository;
        this.applicationRepository = applicationRepository;
        this.interviewRepository = interviewRepository;
        this.jobRepository = jobRepository;
        this.notificationService = notificationService;
    }

    public CandidateProfile getOrCreateProfile(User user) {
        return profileRepository.findByUserId(user.getId()).orElseGet(() -> {
            Instant now = Instant.now();
            CandidateProfile p = new CandidateProfile();
            p.setUserId(user.getId());
            p.setFullName(user.getFullName());
            p.setEmail(user.getEmail());
            p.setMobile(user.getMobile());
            p.setCreatedAt(now);
            p.setUpdatedAt(now);
            return profileRepository.save(p);
        });
    }

    public CandidateProfile updateProfile(User user, CandidateProfile incoming) {
        CandidateProfile existing = getOrCreateProfile(user);
        if (incoming.getFullName() != null && !incoming.getFullName().isBlank()) {
            existing.setFullName(incoming.getFullName().trim());
            user.setFullName(existing.getFullName());
            user.setUpdatedAt(Instant.now());
            userRepository.save(user);
        }
        if (incoming.getMobile() != null) existing.setMobile(incoming.getMobile().trim());
        if (incoming.getHeadline() != null) existing.setHeadline(incoming.getHeadline().trim());
        if (incoming.getLocation() != null) existing.setLocation(incoming.getLocation().trim());
        if (incoming.getSummary() != null) existing.setSummary(incoming.getSummary().trim());
        if (incoming.getSkills() != null) existing.setSkills(incoming.getSkills());
        if (incoming.getEducation() != null) existing.setEducation(incoming.getEducation());
        if (incoming.getExperience() != null) existing.setExperience(incoming.getExperience());
        if (incoming.getProjects() != null) existing.setProjects(incoming.getProjects());
        if (incoming.getCertifications() != null) existing.setCertifications(incoming.getCertifications());
        if (incoming.getGithubUrl() != null) existing.setGithubUrl(incoming.getGithubUrl().trim());
        if (incoming.getLinkedinUrl() != null) existing.setLinkedinUrl(incoming.getLinkedinUrl().trim());
        if (incoming.getPortfolioUrl() != null) existing.setPortfolioUrl(incoming.getPortfolioUrl().trim());
        existing.setUpdatedAt(Instant.now());
        return profileRepository.save(existing);
    }

    public CandidateProfile updateNotificationSettings(User user, boolean emailEnabled, boolean appAlertsEnabled) {
        CandidateProfile profile = getOrCreateProfile(user);
        profile.setEmailNotificationsEnabled(emailEnabled);
        profile.setApplicationAlertsEnabled(appAlertsEnabled);
        profile.setUpdatedAt(Instant.now());
        return profileRepository.save(profile);
    }

    public int calculateProfileCompletion(CandidateProfile profile) {
        int score = 0;
        if (hasText(profile.getFullName())) score += 10;
        if (hasText(profile.getMobile())) score += 10;
        if (hasText(profile.getLocation())) score += 10;
        if (hasText(profile.getHeadline())) score += 10;
        if (hasText(profile.getSummary())) score += 10;
        if (profile.getSkills() != null && !profile.getSkills().isEmpty()) score += 15;
        if (profile.getEducation() != null && !profile.getEducation().isEmpty()) score += 15;
        if (profile.getProjects() != null && !profile.getProjects().isEmpty()) score += 10;
        if (hasText(profile.getGithubUrl()) || hasText(profile.getLinkedinUrl()) || hasText(profile.getPortfolioUrl())) {
            score += 10;
        }
        return Math.min(score, 100);
    }

    public Map<String, Object> getDashboard(User user) {
        CandidateProfile profile = getOrCreateProfile(user);
        String uid = user.getId();
        var resumes = resumeRepository.findByOwnerUserIdAndDeletedFalseOrderByCreatedAtDesc(uid);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("fullName", user.getFullName());
        response.put("profileCompletion", calculateProfileCompletion(profile));
        response.put("resumeCount", resumes.size());
        response.put("hasDefaultResume", resumes.stream().anyMatch(r -> r.isDefault()));
        response.put("latestResumeStatus", resumes.isEmpty() ? "NO_RESUME" : resumes.get(0).getProcessingStatus().name());
        response.put("totalApplications", applicationRepository.countByCandidateId(uid));
        response.put("underReviewCount", applicationRepository.countByCandidateIdAndStatus(uid, ApplicationStatus.UNDER_REVIEW));
        response.put("shortlistedCount", applicationRepository.countByCandidateIdAndStatus(uid, ApplicationStatus.SHORTLISTED));
        response.put("upcomingInterviews", interviewRepository.countByCandidateIdAndStatusIn(
                uid, List.of(InterviewStatus.SCHEDULED, InterviewStatus.RESCHEDULED)));
        response.put("unreadNotifications", notificationService.getUnreadCount(uid));
        response.put("publishedJobsCount", jobRepository.countByStatusAndApplicationDeadlineGreaterThanEqual(
                JobStatus.PUBLISHED, LocalDate.now()));
        response.put("aiRecommendationsStatus", "PENDING_PHASE_04");
        return response;
    }

    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
