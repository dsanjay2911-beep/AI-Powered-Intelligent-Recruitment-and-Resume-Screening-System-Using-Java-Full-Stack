package com.talentiq.repository;

import com.talentiq.model.CollegeRequest;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface CollegeRequestRepository extends MongoRepository<CollegeRequest, String> {
    List<CollegeRequest> findAllByOrderByCreatedAtDesc();
    List<CollegeRequest> findByRequestedByUserIdOrderByCreatedAtDesc(String userId);
    long countByStatus(String status);
}
