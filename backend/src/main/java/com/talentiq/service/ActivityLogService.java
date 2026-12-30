package com.talentiq.service;

import com.talentiq.model.ActivityLog;
import com.talentiq.repository.ActivityLogRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class ActivityLogService {

    private final ActivityLogRepository activityLogRepository;

    public ActivityLogService(ActivityLogRepository activityLogRepository) {
        this.activityLogRepository = activityLogRepository;
    }

    public void record(String actorUserId, String actorRole, String action, String entityType, String entityId, String details) {
        ActivityLog log = new ActivityLog();
        log.setActorUserId(actorUserId);
        log.setActorRole(actorRole);
        log.setAction(action);
        log.setEntityType(entityType);
        log.setEntityId(entityId);
        log.setDetails(details);
        log.setCreatedAt(Instant.now());
        activityLogRepository.save(log);
    }
}
