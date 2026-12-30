package com.talentiq.service;

import com.talentiq.exception.ResourceNotFoundException;
import com.talentiq.model.Job;
import com.talentiq.model.JobCategory;
import com.talentiq.model.JobStatus;
import com.talentiq.model.Role;
import com.talentiq.model.User;
import com.talentiq.repository.ApplicationRepository;
import com.talentiq.repository.JobCategoryRepository;
import com.talentiq.repository.JobRepository;
import com.talentiq.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final JobCategoryRepository jobCategoryRepository;
    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final ActivityLogService activityLogService;

    public JobService(
            JobRepository jobRepository,
            JobCategoryRepository jobCategoryRepository,
            ApplicationRepository applicationRepository,
            UserRepository userRepository,
            ActivityLogService activityLogService
    ) {
        this.jobRepository = jobRepository;
        this.jobCategoryRepository = jobCategoryRepository;
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
        this.activityLogService = activityLogService;
    }

    public boolean belongsToRecruiter(Job job, User recruiter) {
        if (job == null || recruiter == null) return false;
        if (recruiter.getRole() == Role.ADMIN) return true;
        if (recruiter.getId().equals(job.getRecruiterId())) return true;
        String recCompany = recruiter.getCompanyName();
        String jobCompany = job.getCompanyName();
        return recCompany != null && !recCompany.isBlank()
                && jobCompany != null && !jobCompany.isBlank()
                && recCompany.trim().equalsIgnoreCase(jobCompany.trim());
    }

    public List<Job> getRecruiterJobs(String recruiterId) {
        User recruiter = userRepository.findById(recruiterId).orElse(null);
        return getRecruiterJobs(recruiter);
    }

    public List<Job> getRecruiterJobs(User recruiter) {
        return jobRepository.findAll().stream()
                .filter(j -> belongsToRecruiter(j, recruiter))
                .sorted((a, b) -> {
                    if (a.getCreatedAt() == null && b.getCreatedAt() == null) return 0;
                    if (a.getCreatedAt() == null) return 1;
                    if (b.getCreatedAt() == null) return -1;
                    return b.getCreatedAt().compareTo(a.getCreatedAt());
                })
                .toList();
    }

    public Job getJobAuthorized(String jobId, User requester) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        if (requester.getRole() == Role.ADMIN) {
            return job;
        }
        if (requester.getRole() == Role.RECRUITER && belongsToRecruiter(job, requester)) {
            return job;
        }
        throw new AccessDeniedException("You are not authorized to manage this job");
    }

    public Job createJob(User recruiter, Job incoming) {
        Instant now = Instant.now();
        Job job = new Job();
        applyFields(job, incoming);
        job.setRecruiterId(recruiter.getId());
        if (incoming.getStatus() == JobStatus.PUBLISHED) {
            job.setStatus(JobStatus.PUBLISHED);
            job.setPublishedAt(now);
            if (job.getApplicationDeadline() == null || job.getApplicationDeadline().isBefore(java.time.LocalDate.now())) {
                job.setApplicationDeadline(java.time.LocalDate.now().plusMonths(1));
            }
        } else {
            job.setStatus(JobStatus.DRAFT);
            job.setPublishedAt(null);
        }
        job.setCreatedAt(now);
        job.setUpdatedAt(now);

        Job saved = jobRepository.save(job);
        String action = saved.getStatus() == JobStatus.PUBLISHED ? "JOB_PUBLISHED" : "JOB_CREATED";
        activityLogService.record(recruiter.getId(), recruiter.getRole().name(), action, "JOB", saved.getId(), saved.getTitle());
        return saved;
    }

    public Job updateJob(User recruiter, String jobId, Job incoming) {
        Job job = getJobAuthorized(jobId, recruiter);
        applyFields(job, incoming);
        job.setUpdatedAt(Instant.now());
        return jobRepository.save(job);
    }

    public Job publishJob(User recruiter, String jobId) {
        Job job = getJobAuthorized(jobId, recruiter);
        if (job.getApplicationDeadline() == null || job.getApplicationDeadline().isBefore(java.time.LocalDate.now())) {
            job.setApplicationDeadline(java.time.LocalDate.now().plusMonths(1));
        }
        job.setStatus(JobStatus.PUBLISHED);
        if (job.getPublishedAt() == null) {
            job.setPublishedAt(Instant.now());
        }
        job.setUpdatedAt(Instant.now());
        Job saved = jobRepository.save(job);
        activityLogService.record(recruiter.getId(), recruiter.getRole().name(), "JOB_PUBLISHED", "JOB", saved.getId(), saved.getTitle());
        return saved;
    }

    public Job closeJob(User recruiter, String jobId) {
        Job job = getJobAuthorized(jobId, recruiter);
        job.setStatus(JobStatus.CLOSED);
        job.setUpdatedAt(Instant.now());
        return jobRepository.save(job);
    }

    public Job archiveJob(User recruiter, String jobId) {
        Job job = getJobAuthorized(jobId, recruiter);
        job.setStatus(JobStatus.ARCHIVED);
        job.setUpdatedAt(Instant.now());
        return jobRepository.save(job);
    }

    public void deleteUnusedDraft(User recruiter, String jobId) {
        Job job = getJobAuthorized(jobId, recruiter);
        if (job.getStatus() != JobStatus.DRAFT) {
            throw new IllegalArgumentException("Only unused DRAFT jobs can be deleted. Close or archive published jobs instead.");
        }
        if (applicationRepository.existsByJobId(jobId)) {
            throw new IllegalArgumentException("Cannot delete a job that has application history.");
        }
        jobRepository.deleteById(jobId);
    }

    private void applyFields(Job target, Job source) {
        if (source.getTitle() == null || source.getTitle().isBlank()) {
            throw new IllegalArgumentException("Job title is required");
        }
        target.setTitle(source.getTitle().trim());
        target.setCompanyName(source.getCompanyName() != null ? source.getCompanyName().trim() : "Company");
        target.setLocation(source.getLocation() != null ? source.getLocation().trim() : "Remote");
        target.setEmploymentType(source.getEmploymentType());
        target.setSummary(source.getSummary());
        target.setDescription(source.getDescription());
        target.setResponsibilities(source.getResponsibilities());
        target.setRequiredSkills(source.getRequiredSkills());
        target.setPreferredSkills(source.getPreferredSkills());
        target.setEducationQualification(source.getEducationQualification());
        target.setMinimumExperience(source.getMinimumExperience() != null ? source.getMinimumExperience() : 0);
        target.setMaximumExperience(source.getMaximumExperience() != null ? source.getMaximumExperience() : 2);
        target.setSalaryMin(source.getSalaryMin());
        target.setSalaryMax(source.getSalaryMax());
        target.setSalaryCurrency(source.getSalaryCurrency() != null ? source.getSalaryCurrency() : "INR");
        target.setBenefits(source.getBenefits());
        target.setVacancies(source.getVacancies() != null && source.getVacancies() > 0 ? source.getVacancies() : 1);
        target.setApplicationDeadline(source.getApplicationDeadline());

        if (source.getCategoryId() != null && !source.getCategoryId().isBlank()) {
            JobCategory cat = jobCategoryRepository.findById(source.getCategoryId()).orElse(null);
            if (cat != null) {
                target.setCategoryId(cat.getId());
                target.setCategoryName(cat.getName());
            } else {
                target.setCategoryId(source.getCategoryId());
                target.setCategoryName(source.getCategoryName());
            }
        }
    }
}
