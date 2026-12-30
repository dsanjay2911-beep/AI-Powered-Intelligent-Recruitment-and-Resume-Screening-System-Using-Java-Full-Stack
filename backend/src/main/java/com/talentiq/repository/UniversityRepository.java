package com.talentiq.repository;

import com.talentiq.model.University;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface UniversityRepository extends MongoRepository<University, String> {
    Optional<University> findByNameIgnoreCase(String name);
    List<University> findByActiveTrueOrderByNameAsc();
}
