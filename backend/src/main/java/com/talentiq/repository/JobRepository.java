package com.talentiq.repository;

import com.talentiq.model.Job;
import com.talentiq.model.JobStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface JobRepository extends MongoRepository<Job, String> {
    Optional<Job> findByTitleIgnoreCaseAndCompanyNameIgnoreCase(String title, String companyName);
    long countByStatusAndApplicationDeadlineGreaterThanEqual(JobStatus status, LocalDate date);
    long countByCategoryIdAndStatusAndApplicationDeadlineGreaterThanEqual(
            String categoryId, JobStatus status, LocalDate date);
    List<Job> findTop6ByStatusAndApplicationDeadlineGreaterThanEqualOrderByPublishedAtDesc(
            JobStatus status, LocalDate date);
    List<Job> findTop4ByCategoryIdAndIdNotAndStatusAndApplicationDeadlineGreaterThanEqualOrderByPublishedAtDesc(
            String categoryId, String excludeId, JobStatus status, LocalDate date);
    List<Job> findByRecruiterIdOrderByCreatedAtDesc(String recruiterId);
    long countByRecruiterId(String recruiterId);
    long countByRecruiterIdAndStatus(String recruiterId, JobStatus status);
}
