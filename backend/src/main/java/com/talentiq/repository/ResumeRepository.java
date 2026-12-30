package com.talentiq.repository;

import com.talentiq.model.Resume;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ResumeRepository extends MongoRepository<Resume, String> {
    List<Resume> findByOwnerUserIdAndDeletedFalseOrderByCreatedAtDesc(String ownerUserId);
    List<Resume> findByUploadedByUserIdAndDeletedFalseOrderByCreatedAtDesc(String uploadedByUserId);
    Optional<Resume> findByOwnerUserIdAndIsDefaultTrueAndDeletedFalse(String ownerUserId);
    boolean existsByOwnerUserIdAndChecksumAndDeletedFalse(String ownerUserId, String checksum);
    List<Resume> findByJobIdInAndDeletedFalseOrderByCreatedAtDesc(List<String> jobIds);
}
