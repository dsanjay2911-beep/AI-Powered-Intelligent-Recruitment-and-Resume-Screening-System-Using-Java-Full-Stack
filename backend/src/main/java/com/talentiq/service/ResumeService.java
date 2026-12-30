package com.talentiq.service;

import com.talentiq.exception.ResourceNotFoundException;
import com.talentiq.model.Job;
import com.talentiq.model.Resume;
import com.talentiq.model.ResumeProcessingStatus;
import com.talentiq.model.Role;
import com.talentiq.model.User;
import com.talentiq.repository.ApplicationRepository;
import com.talentiq.repository.JobRepository;
import com.talentiq.repository.ResumeRepository;
import org.springframework.core.io.Resource;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final FileStorageService fileStorageService;
    private final ActivityLogService activityLogService;
    private final JobService jobService;

    public ResumeService(
            ResumeRepository resumeRepository,
            ApplicationRepository applicationRepository,
            JobRepository jobRepository,
            FileStorageService fileStorageService,
            ActivityLogService activityLogService,
            JobService jobService
    ) {
        this.resumeRepository = resumeRepository;
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.fileStorageService = fileStorageService;
        this.activityLogService = activityLogService;
        this.jobService = jobService;
    }

    public Resume uploadCandidateResume(User candidate, MultipartFile file, String title) {
        FileStorageService.StoredFileInfo stored = fileStorageService.storeResume(file);
        var existing = resumeRepository.findByOwnerUserIdAndDeletedFalseOrderByCreatedAtDesc(candidate.getId());
        boolean makeDefault = existing.isEmpty();

        Instant now = Instant.now();
        Resume resume = new Resume();
        resume.setOwnerUserId(candidate.getId());
        resume.setUploadedByUserId(candidate.getId());
        resume.setAuthorizedByCandidate(true);
        resume.setTitle(title != null && !title.isBlank() ? title.trim() : stripExtension(file.getOriginalFilename()));
        resume.setOriginalFileName(file.getOriginalFilename());
        resume.setStoredFileReference(stored.storedFileName());
        resume.setContentType(stored.contentType());
        resume.setFileSize(stored.size());
        resume.setChecksum(stored.checksum());
        resume.setVersion(1);
        resume.setDefault(makeDefault);
        resume.setProcessingStatus(ResumeProcessingStatus.NOT_ANALYZED);
        resume.setCreatedAt(now);
        resume.setUpdatedAt(now);

        Resume saved = resumeRepository.save(resume);
        activityLogService.record(candidate.getId(), candidate.getRole().name(), "RESUME_UPLOADED", "RESUME", saved.getId(), saved.getOriginalFileName());
        return saved;
    }

    public Resume replaceWithNewVersion(User candidate, String parentResumeId, MultipartFile file, String title) {
        Resume previous = getResumeByIdAuthorized(parentResumeId, candidate);
        if (!candidate.getId().equals(previous.getOwnerUserId())) {
            throw new AccessDeniedException("You can only replace your own resume");
        }
        FileStorageService.StoredFileInfo stored = fileStorageService.storeResume(file);
        Instant now = Instant.now();

        Resume next = new Resume();
        next.setOwnerUserId(candidate.getId());
        next.setUploadedByUserId(candidate.getId());
        next.setAuthorizedByCandidate(true);
        next.setTitle(title != null && !title.isBlank() ? title.trim() : previous.getTitle());
        next.setOriginalFileName(file.getOriginalFilename());
        next.setStoredFileReference(stored.storedFileName());
        next.setContentType(stored.contentType());
        next.setFileSize(stored.size());
        next.setChecksum(stored.checksum());
        next.setVersion(previous.getVersion() + 1);
        next.setParentResumeId(previous.getId());
        next.setDefault(previous.isDefault());
        next.setProcessingStatus(ResumeProcessingStatus.NOT_ANALYZED);
        next.setCreatedAt(now);
        next.setUpdatedAt(now);

        if (previous.isDefault()) {
            previous.setDefault(false);
            previous.setUpdatedAt(now);
            resumeRepository.save(previous);
        }

        return resumeRepository.save(next);
    }

    public List<Map<String, Object>> recruiterBulkUpload(User recruiter, String jobId, String submissionRef, MultipartFile[] files) {
        if (jobId != null && !jobId.isBlank()) {
            Job job = jobRepository.findById(jobId)
                    .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
            if (!recruiter.getId().equals(job.getRecruiterId())) {
                throw new AccessDeniedException("You are not authorized to upload resumes for this job");
            }
        }

        List<Map<String, Object>> results = new ArrayList<>();
        for (MultipartFile file : files) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("fileName", file.getOriginalFilename());
            try {
                FileStorageService.StoredFileInfo stored = fileStorageService.storeResume(file);
                Instant now = Instant.now();
                Resume resume = new Resume();
                resume.setOwnerUserId(null); // Authorized submission; do not invent fake candidate accounts.
                resume.setUploadedByUserId(recruiter.getId());
                resume.setJobId(jobId);
                resume.setSubmissionReference(submissionRef != null && !submissionRef.isBlank()
                        ? submissionRef.trim()
                        : "REC-SUB-" + System.currentTimeMillis());
                resume.setAuthorizedByCandidate(true);
                resume.setTitle(stripExtension(file.getOriginalFilename()));
                resume.setOriginalFileName(file.getOriginalFilename());
                resume.setStoredFileReference(stored.storedFileName());
                resume.setContentType(stored.contentType());
                resume.setFileSize(stored.size());
                resume.setChecksum(stored.checksum());
                resume.setVersion(1);
                resume.setProcessingStatus(ResumeProcessingStatus.NOT_ANALYZED);
                resume.setCreatedAt(now);
                resume.setUpdatedAt(now);
                Resume saved = resumeRepository.save(resume);

                item.put("success", true);
                item.put("resumeId", saved.getId());
                item.put("message", "Uploaded successfully (AI analysis pending Phase 04)");
            } catch (Exception ex) {
                item.put("success", false);
                item.put("message", ex.getMessage());
            }
            results.add(item);
        }
        return results;
    }

    public List<Resume> getCandidateResumes(String candidateId) {
        return resumeRepository.findByOwnerUserIdAndDeletedFalseOrderByCreatedAtDesc(candidateId);
    }

    public List<Resume> getRecruiterAccessibleResumes(User recruiter) {
        List<Job> myJobs = jobService.getRecruiterJobs(recruiter);
        List<String> jobIds = myJobs.stream().map(Job::getId).toList();
        var allowedJobIds = new java.util.HashSet<>(jobIds);

        List<Resume> result = new ArrayList<>();
        result.addAll(resumeRepository.findByUploadedByUserIdAndDeletedFalseOrderByCreatedAtDesc(recruiter.getId()));

        var apps = applicationRepository.findAll().stream()
                .filter(a -> allowedJobIds.contains(a.getJobId()) || recruiter.getId().equals(a.getRecruiterId()))
                .toList();
        for (var app : apps) {
            if (app.getSubmittedResumeId() != null) {
                resumeRepository.findById(app.getSubmittedResumeId()).ifPresent(r -> {
                    if (result.stream().noneMatch(existing -> existing.getId().equals(r.getId()))) {
                        result.add(r);
                    }
                });
            }
        }
        if (!jobIds.isEmpty()) {
            for (Resume r : resumeRepository.findByJobIdInAndDeletedFalseOrderByCreatedAtDesc(jobIds)) {
                if (result.stream().noneMatch(existing -> existing.getId().equals(r.getId()))) {
                    result.add(r);
                }
            }
        }
        return result;
    }

    public Resume getResumeByIdAuthorized(String resumeId, User requester) {
        Resume resume = resumeRepository.findById(resumeId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));
        if (resume.isDeleted()) {
            throw new ResourceNotFoundException("Resume not found");
        }
        if (requester.getRole() == Role.ADMIN) {
            return resume;
        }
        if (requester.getRole() == Role.CANDIDATE) {
            if (!requester.getId().equals(resume.getOwnerUserId())) {
                throw new AccessDeniedException("You cannot access another candidate's resume");
            }
            return resume;
        }
        if (requester.getRole() == Role.RECRUITER) {
            boolean uploadedByMe = requester.getId().equals(resume.getUploadedByUserId());
            var allowedJobIds = jobService.getRecruiterJobs(requester).stream()
                    .map(Job::getId)
                    .collect(java.util.stream.Collectors.toSet());
            boolean linkedToMyApp = applicationRepository.findAll().stream()
                    .filter(app -> allowedJobIds.contains(app.getJobId()) || requester.getId().equals(app.getRecruiterId()))
                    .anyMatch(app -> resumeId.equals(app.getSubmittedResumeId()));
            if (!uploadedByMe && !linkedToMyApp) {
                throw new AccessDeniedException("You are not authorized to access this resume");
            }
            return resume;
        }
        throw new AccessDeniedException("Access denied");
    }

    public Resume renameResume(User candidate, String resumeId, String title) {
        Resume resume = getResumeByIdAuthorized(resumeId, candidate);
        if (!candidate.getId().equals(resume.getOwnerUserId())) {
            throw new AccessDeniedException("Only the resume owner can rename it");
        }
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("Resume title cannot be empty");
        }
        resume.setTitle(title.trim());
        resume.setUpdatedAt(Instant.now());
        return resumeRepository.save(resume);
    }

    public Resume setDefaultResume(User candidate, String resumeId) {
        Resume target = getResumeByIdAuthorized(resumeId, candidate);
        if (!candidate.getId().equals(target.getOwnerUserId())) {
            throw new AccessDeniedException("Only the resume owner can set a default resume");
        }
        var all = resumeRepository.findByOwnerUserIdAndDeletedFalseOrderByCreatedAtDesc(candidate.getId());
        Instant now = Instant.now();
        for (Resume r : all) {
            r.setDefault(r.getId().equals(target.getId()));
            r.setUpdatedAt(now);
        }
        resumeRepository.saveAll(all);
        target.setDefault(true);
        return target;
    }

    public void deleteResume(User candidate, String resumeId) {
        Resume resume = getResumeByIdAuthorized(resumeId, candidate);
        if (!candidate.getId().equals(resume.getOwnerUserId())) {
            throw new AccessDeniedException("Only the resume owner can delete this resume");
        }
        if (applicationRepository.existsBySubmittedResumeId(resumeId)) {
            throw new IllegalArgumentException(
                    "This resume is attached to an existing application and must be retained for recruitment history.");
        }
        resume.setDeleted(true);
        resume.setDefault(false);
        resume.setUpdatedAt(Instant.now());
        resumeRepository.save(resume);
        fileStorageService.deleteIfExists(resume.getStoredFileReference());
    }

    public Resource loadResumeFile(String resumeId, User requester) {
        Resume resume = getResumeByIdAuthorized(resumeId, requester);
        return fileStorageService.loadAsResource(resume.getStoredFileReference());
    }

    private String stripExtension(String filename) {
        if (filename == null || filename.isBlank()) return "Untitled Resume";
        int idx = filename.lastIndexOf('.');
        return idx > 0 ? filename.substring(0, idx) : filename;
    }
}
