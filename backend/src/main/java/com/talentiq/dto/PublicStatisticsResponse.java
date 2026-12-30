package com.talentiq.dto;

public record PublicStatisticsResponse(
        long publishedJobs,
        long registeredCandidates,
        long activeRecruiters,
        long applicationsSubmitted
) {}
