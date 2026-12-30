package com.talentiq.repository;

import com.talentiq.model.EmploymentTypeMaster;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface EmploymentTypeRepository extends MongoRepository<EmploymentTypeMaster, String> {
    Optional<EmploymentTypeMaster> findByNameIgnoreCase(String name);
}
