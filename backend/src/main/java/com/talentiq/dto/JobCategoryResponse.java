package com.talentiq.dto;

public record JobCategoryResponse(
        String id,
        String name,
        String slug,
        String description,
        long publishedJobCount
) {}
