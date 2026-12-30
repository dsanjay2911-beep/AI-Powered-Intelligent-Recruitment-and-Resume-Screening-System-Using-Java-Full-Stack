package com.talentiq.repository;

import com.talentiq.model.CollegeImportHistory;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface CollegeImportHistoryRepository extends MongoRepository<CollegeImportHistory, String> {
    List<CollegeImportHistory> findAllByOrderByImportedAtDesc();
}
