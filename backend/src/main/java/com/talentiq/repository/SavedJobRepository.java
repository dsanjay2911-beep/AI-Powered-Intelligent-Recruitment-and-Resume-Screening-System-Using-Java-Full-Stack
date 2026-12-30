package com.talentiq.repository;

import com.talentiq.model.SavedJob;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface SavedJobRepository extends MongoRepository<SavedJob, String> {
    List<SavedJob> findByCandidateIdOrderBySavedAtDesc(String candidateId);
    Optional<SavedJob> findByCandidateIdAndJobId(String candidateId, String jobId);
    boolean existsByCandidateIdAndJobId(String candidateId, String jobId);
    void deleteByCandidateIdAndJobId(String candidateId, String jobId);
}
