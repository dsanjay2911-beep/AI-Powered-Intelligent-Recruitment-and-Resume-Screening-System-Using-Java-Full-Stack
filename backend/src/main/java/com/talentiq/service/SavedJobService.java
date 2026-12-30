package com.talentiq.service;

import com.talentiq.exception.ResourceNotFoundException;
import com.talentiq.model.Job;
import com.talentiq.model.SavedJob;
import com.talentiq.repository.JobRepository;
import com.talentiq.repository.SavedJobRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class SavedJobService {

    private final SavedJobRepository savedJobRepository;
    private final JobRepository jobRepository;

    public SavedJobService(SavedJobRepository savedJobRepository, JobRepository jobRepository) {
        this.savedJobRepository = savedJobRepository;
        this.jobRepository = jobRepository;
    }

    public List<Map<String, Object>> getSavedJobs(String candidateId) {
        return savedJobRepository.findByCandidateIdOrderBySavedAtDesc(candidateId).stream()
                .map(saved -> {
                    Job job = jobRepository.findById(saved.getJobId()).orElse(null);
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("id", saved.getId());
                    item.put("jobId", saved.getJobId());
                    item.put("savedAt", saved.getSavedAt());
                    item.put("job", job);
                    return item;
                })
                .toList();
    }

    public SavedJob saveJob(String candidateId, String jobId) {
        if (!jobRepository.existsById(jobId)) {
            throw new ResourceNotFoundException("Job not found");
        }
        return savedJobRepository.findByCandidateIdAndJobId(candidateId, jobId)
                .orElseGet(() -> {
                    SavedJob s = new SavedJob();
                    s.setCandidateId(candidateId);
                    s.setJobId(jobId);
                    s.setSavedAt(Instant.now());
                    return savedJobRepository.save(s);
                });
    }

    public void removeSavedJob(String candidateId, String jobId) {
        savedJobRepository.deleteByCandidateIdAndJobId(candidateId, jobId);
    }
}
