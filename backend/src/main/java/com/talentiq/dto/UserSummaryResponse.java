package com.talentiq.dto;

import com.talentiq.model.AccountStatus;
import com.talentiq.model.Role;
import com.talentiq.model.User;

import java.time.Instant;

public record UserSummaryResponse(
        String id,
        String fullName,
        String email,
        String mobile,
        String companyName,
        Role role,
        AccountStatus status,
        Instant createdAt
) {
    public static UserSummaryResponse from(User user) {
        return new UserSummaryResponse(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getMobile(),
                user.getCompanyName(),
                user.getRole(),
                user.getStatus(),
                user.getCreatedAt()
        );
    }
}
