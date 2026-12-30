package com.talentiq.repository;

import com.talentiq.model.JobCategory;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface JobCategoryRepository extends MongoRepository<JobCategory, String> {
    Optional<JobCategory> findBySlug(String slug);
    Optional<JobCategory> findByNameIgnoreCase(String name);
    List<JobCategory> findByArchivedFalseOrderByNameAsc();
}
