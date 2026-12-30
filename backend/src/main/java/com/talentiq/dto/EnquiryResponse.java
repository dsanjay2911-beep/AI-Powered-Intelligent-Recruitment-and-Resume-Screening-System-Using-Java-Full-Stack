package com.talentiq.dto;

import java.time.Instant;

public record EnquiryResponse(
        String id,
        String status,
        Instant createdAt
) {}
