package com.talentiq.repository;

import com.talentiq.model.ResumeAnalysis;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface ResumeAnalysisRepository extends MongoRepository<ResumeAnalysis, String> {
    Optional<ResumeAnalysis> findFirstByResumeIdOrderByCreatedAtDesc(String resumeId);
    Optional<ResumeAnalysis> findFirstByResumeIdAndJobIdOrderByCreatedAtDesc(String resumeId, String jobId);
}
