package com.talentiq.repository;

import com.talentiq.model.SkillMaster;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface SkillMasterRepository extends MongoRepository<SkillMaster, String> {
    Optional<SkillMaster> findByNameIgnoreCase(String name);
}
