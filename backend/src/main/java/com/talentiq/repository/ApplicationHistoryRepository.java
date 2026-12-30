package com.talentiq.repository;

import com.talentiq.model.ApplicationHistory;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ApplicationHistoryRepository extends MongoRepository<ApplicationHistory, String> {
    List<ApplicationHistory> findByApplicationIdOrderByChangedAtAsc(String applicationId);
}
