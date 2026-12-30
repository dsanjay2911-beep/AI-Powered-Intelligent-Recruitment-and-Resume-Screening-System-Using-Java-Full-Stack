package com.talentiq.repository;

import com.talentiq.model.QualificationMaster;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface QualificationRepository extends MongoRepository<QualificationMaster, String> {
    Optional<QualificationMaster> findByNameIgnoreCase(String name);
}
