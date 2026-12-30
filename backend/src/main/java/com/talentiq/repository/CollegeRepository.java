package com.talentiq.repository;

import com.talentiq.model.College;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface CollegeRepository extends MongoRepository<College, String> {
    Optional<College> findByNameIgnoreCase(String name);
    Optional<College> findByNameIgnoreCaseAndDistrictIgnoreCase(String name, String district);
    List<College> findByActiveTrueOrderByNameAsc();
    long countByActiveTrue();
    long countByVerificationStatus(String verificationStatus);
}
