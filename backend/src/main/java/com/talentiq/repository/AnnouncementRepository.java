package com.talentiq.repository;

import com.talentiq.model.Announcement;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface AnnouncementRepository extends MongoRepository<Announcement, String> {
    List<Announcement> findAllByOrderByCreatedAtDesc();
    List<Announcement> findByPublishedTrueOrderByCreatedAtDesc();
    boolean existsByTitleIgnoreCase(String title);
}
