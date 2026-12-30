package com.talentiq.repository;

import com.talentiq.model.Interview;
import com.talentiq.model.InterviewStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface InterviewRepository extends MongoRepository<Interview, String> {
    List<Interview> findByCandidateIdOrderByScheduledAtAsc(String candidateId);
    List<Interview> findByRecruiterIdOrderByScheduledAtAsc(String recruiterId);
    List<Interview> findByApplicationIdOrderByScheduledAtDesc(String applicationId);
    List<Interview> findByRecruiterIdAndStatusIn(String recruiterId, List<InterviewStatus> statuses);
    List<Interview> findByCandidateIdAndStatusIn(String candidateId, List<InterviewStatus> statuses);
    long countByCandidateIdAndStatusIn(String candidateId, List<InterviewStatus> statuses);
    long countByRecruiterIdAndStatusIn(String recruiterId, List<InterviewStatus> statuses);
}
