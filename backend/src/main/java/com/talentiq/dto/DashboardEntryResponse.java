package com.talentiq.dto;

import java.util.Map;

public record DashboardEntryResponse(
        UserSummaryResponse user,
        Map<String, Object> summary,
        String note
) {}
