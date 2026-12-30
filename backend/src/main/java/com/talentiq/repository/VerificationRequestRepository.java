package com.talentiq.repository;

import com.talentiq.model.VerificationRequest;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface VerificationRequestRepository extends MongoRepository<VerificationRequest, String> {
    List<VerificationRequest> findByUserIdOrderByCreatedAtDesc(String userId);
    List<VerificationRequest> findByStatusOrderByCreatedAtDesc(String status);
    List<VerificationRequest> findAllByOrderByCreatedAtDesc();
    long countByStatus(String status);
}
