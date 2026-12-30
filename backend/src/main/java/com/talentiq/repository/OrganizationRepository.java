package com.talentiq.repository;

import com.talentiq.model.Organization;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface OrganizationRepository extends MongoRepository<Organization, String> {
    Optional<Organization> findByNameIgnoreCase(String name);
    long countByVerificationStatus(String verificationStatus);
    long countByActiveTrue();
}
