package com.talentiq.service;

import com.talentiq.integration.FastApiClient;
import com.talentiq.model.CandidateProfile;
import com.talentiq.model.Job;
import com.talentiq.model.JobStatus;
import com.talentiq.model.Resume;
import com.talentiq.model.ResumeAnalysis;
import com.talentiq.model.ResumeProcessingStatus;
import com.talentiq.model.User;
import com.talentiq.repository.CandidateProfileRepository;
import com.talentiq.repository.JobRepository;
import com.talentiq.repository.ResumeAnalysisRepository;
import com.talentiq.repository.ResumeRepository;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class AiIntegrationService {

    private final FastApiClient fastApiClient;
    private final ResumeService resumeService;
    private final ResumeRepository resumeRepository;
    private final ResumeAnalysisRepository analysisRepository;
    private final JobRepository jobRepository;
    private final CandidateProfileRepository profileRepository;
    private final NotificationService notificationService;
    private final ActivityLogService activityLogService;

    public AiIntegrationService(
            FastApiClient fastApiClient,
            ResumeService resumeService,
            ResumeRepository resumeRepository,
            ResumeAnalysisRepository analysisRepository,
            JobRepository jobRepository,
            CandidateProfileRepository profileRepository,
            NotificationService notificationService,
            ActivityLogService activityLogService
    ) {
        this.fastApiClient = fastApiClient;
        this.resumeService = resumeService;
        this.resumeRepository = resumeRepository;
        this.analysisRepository = analysisRepository;
        this.jobRepository = jobRepository;
        this.profileRepository = profileRepository;
        this.notificationService = notificationService;
        this.activityLogService = activityLogService;
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> analyzeResume(User requester, String resumeId) {
        Resume resume = resumeService.getResumeByIdAuthorized(resumeId, requester);
        resume.setProcessingStatus(ResumeProcessingStatus.PROCESSING);
        resume.setUpdatedAt(Instant.now());
        resumeRepository.save(resume);

        try {
            Resource file = resumeService.loadResumeFile(resumeId, requester);
            Map<String, Object> aiResp = fastApiClient.analyzeResumeFile(file, resume.getOriginalFileName());
            Map<String, Object> data = (Map<String, Object>) aiResp.get("data");
            Map<String, Object> skills = (Map<String, Object>) data.get("skills");
            Map<String, Object> cls = (Map<String, Object>) data.get("classification");

            Instant now = Instant.now();
            ResumeAnalysis analysis = new ResumeAnalysis();
            analysis.setResumeId(resume.getId());
            analysis.setStatus("COMPLETED");
            analysis.setExtractedSkills((List<String>) skills.getOrDefault("skills", List.of()));
            analysis.setPredictedCategory(cls != null ? String.valueOf(cls.get("predicted_category")) : null);
            analysis.setExplanation(cls != null ? String.valueOf(cls.get("explanation")) : null);
            analysis.setModelVersion(aiResp.get("modelVersion") != null ? String.valueOf(aiResp.get("modelVersion")) : "unknown");
            analysis.setCreatedAt(now);
            analysis.setUpdatedAt(now);
            analysisRepository.save(analysis);

            resume.setProcessingStatus(ResumeProcessingStatus.COMPLETED);
            resume.setUpdatedAt(now);
            resumeRepository.save(resume);

            notificationService.create(requester.getId(), "AI_ANALYSIS_COMPLETED",
                    "Resume Analysis Completed",
                    "Analysis finished for " + resume.getTitle() + ".", "RESUME", resume.getId());
            activityLogService.record(requester.getId(), requester.getRole().name(),
                    "AI_RESUME_ANALYZED", "RESUME", resume.getId(), "Model: " + analysis.getModelVersion());
            return aiResp;
        } catch (Exception ex) {
            resume.setProcessingStatus(ResumeProcessingStatus.FAILED);
            resume.setUpdatedAt(Instant.now());
            resumeRepository.save(resume);
            activityLogService.record(requester.getId(), requester.getRole().name(),
                    "AI_RESUME_FAILED", "RESUME", resume.getId(), ex.getMessage());
            throw new IllegalArgumentException("AI analysis failed: " + ex.getMessage());
        }
    }

    public Map<String, Object> getLatestAnalysis(User requester, String resumeId) {
        resumeService.getResumeByIdAuthorized(resumeId, requester);
        return analysisRepository.findFirstByResumeIdOrderByCreatedAtDesc(resumeId)
                .map(a -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("analysis", a);
                    m.put("available", true);
                    return m;
                })
                .orElse(Map.of("available", false, "status", "NOT_ANALYZED", "message", "No analysis run yet for this resume."));
    }

    public Map<String, Object> computeSkillGap(List<String> extractedSkills, String jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Job not found"));
        return fastApiClient.analyzeSkillGap(Map.of(
                "extracted_skills", extractedSkills,
                "required_skills", job.getRequiredSkills(),
                "preferred_skills", job.getPreferredSkills() != null ? job.getPreferredSkills() : List.of()
        ));
    }

    public Map<String, Object> recommendJobsForCandidate(User candidate) {
        List<String> skills = resolveCandidateSkills(candidate, List.of());
        String resumeText = resolveCandidateText(candidate, "", skills);

        LocalDate today = LocalDate.now();
        List<Map<String, Object>> activeJobs = jobRepository.findAll().stream()
                .filter(j -> j.getStatus() == JobStatus.PUBLISHED
                        && (j.getApplicationDeadline() == null || !j.getApplicationDeadline().isBefore(today)))
                .sorted((a, b) -> {
                    if (a.getPublishedAt() == null && b.getPublishedAt() == null) return 0;
                    if (a.getPublishedAt() == null) return 1;
                    if (b.getPublishedAt() == null) return -1;
                    return b.getPublishedAt().compareTo(a.getPublishedAt());
                })
                .map(j -> {
                    Map<String, Object> jm = new LinkedHashMap<>();
                    jm.put("id", j.getId());
                    jm.put("title", j.getTitle());
                    jm.put("companyName", j.getCompanyName());
                    jm.put("location", j.getLocation());
                    jm.put("employmentType", j.getEmploymentType());
                    jm.put("description", j.getDescription());
                    jm.put("requiredSkills", j.getRequiredSkills());
                    jm.put("preferredSkills", j.getPreferredSkills());
                    return jm;
                })
                .toList();

        return fastApiClient.recommendJobs(Map.of(
                "resume_text", resumeText,
                "candidate_skills", skills,
                "jobs", activeJobs,
                "top_k", 10
        ));
    }

    public Map<String, Object> matchJob(User requester, String jobId, String resumeText, List<String> skills) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new IllegalArgumentException("Job not found"));
        List<String> effectiveSkills = resolveCandidateSkills(requester, skills);
        String effectiveText = resolveCandidateText(requester, resumeText, effectiveSkills);
        return fastApiClient.matchResumeToJob(Map.of(
                "resume_text", effectiveText,
                "extracted_skills", effectiveSkills,
                "job_description", job.getDescription() != null ? job.getDescription() : job.getTitle(),
                "required_skills", job.getRequiredSkills(),
                "preferred_skills", job.getPreferredSkills() != null ? job.getPreferredSkills() : List.of(),
                "min_experience", job.getMinimumExperience() != null ? job.getMinimumExperience() : 0
        ));
    }

    private List<String> resolveCandidateSkills(User user, List<String> providedSkills) {
        java.util.LinkedHashSet<String> merged = new java.util.LinkedHashSet<>();
        if (providedSkills != null) {
            for (String s : providedSkills) {
                if (s != null && !s.isBlank()) merged.add(s.trim());
            }
        }
        if (user != null) {
            CandidateProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
            if (profile != null && profile.getSkills() != null) {
                for (String s : profile.getSkills()) {
                    if (s != null && !s.isBlank()) merged.add(s.trim());
                }
            }
            for (Resume resume : resumeService.getCandidateResumes(user.getId())) {
                analysisRepository.findFirstByResumeIdOrderByCreatedAtDesc(resume.getId()).ifPresent(analysis -> {
                    if (analysis.getExtractedSkills() != null) {
                        for (String s : analysis.getExtractedSkills()) {
                            if (s != null && !s.isBlank()) merged.add(s.trim());
                        }
                    }
                });
            }
        }
        return new java.util.ArrayList<>(merged);
    }

    private String resolveCandidateText(User user, String providedText, List<String> skills) {
        if (providedText != null && !providedText.isBlank()) {
            return providedText.trim();
        }
        StringBuilder sb = new StringBuilder();
        if (user != null) {
            CandidateProfile profile = profileRepository.findByUserId(user.getId()).orElse(null);
            if (profile != null) {
                if (profile.getHeadline() != null) sb.append(profile.getHeadline()).append(' ');
                if (profile.getSummary() != null) sb.append(profile.getSummary()).append(' ');
            }
        }
        if (skills != null && !skills.isEmpty()) {
            sb.append(String.join(" ", skills));
        }
        return sb.toString().trim();
    }
}
