package com.talentiq.repository;

import com.talentiq.model.CourseMaster;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface CourseMasterRepository extends MongoRepository<CourseMaster, String> {
    Optional<CourseMaster> findByNameIgnoreCase(String name);
    List<CourseMaster> findByActiveTrueOrderByNameAsc();
}
