package com.talentiq.repository;

import com.talentiq.model.Application;
import com.talentiq.model.ApplicationStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ApplicationRepository extends MongoRepository<Application, String> {
    Optional<Application> findByCandidateIdAndJobId(String candidateId, String jobId);
    boolean existsByCandidateIdAndJobId(String candidateId, String jobId);
    boolean existsBySubmittedResumeId(String resumeId);
    boolean existsByJobId(String jobId);
    long countByJobId(String jobId);
    List<Application> findByCandidateIdOrderByAppliedAtDesc(String candidateId);
    List<Application> findByRecruiterIdOrderByAppliedAtDesc(String recruiterId);
    List<Application> findByRecruiterIdAndStatusOrderByUpdatedAtDesc(String recruiterId, ApplicationStatus status);
    List<Application> findByJobIdAndRecruiterIdOrderByAppliedAtDesc(String jobId, String recruiterId);
    long countByCandidateId(String candidateId);
    long countByCandidateIdAndStatus(String candidateId, ApplicationStatus status);
    long countByRecruiterId(String recruiterId);
    long countByRecruiterIdAndStatus(String recruiterId, ApplicationStatus status);
}
