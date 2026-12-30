package com.talentiq.dto;

import com.talentiq.model.EmploymentType;
import com.talentiq.model.Job;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record JobCardResponse(
        String id,
        String title,
        String companyName,
        String categoryId,
        String categoryName,
        String location,
        EmploymentType employmentType,
        String summary,
        List<String> requiredSkills,
        Integer minimumExperience,
        Integer maximumExperience,
        Integer salaryMin,
        Integer salaryMax,
        String salaryCurrency,
        Instant publishedAt,
        LocalDate applicationDeadline
) {
    public static JobCardResponse from(Job job) {
        return new JobCardResponse(
                job.getId(),
                job.getTitle(),
                job.getCompanyName(),
                job.getCategoryId(),
                job.getCategoryName(),
                job.getLocation(),
                job.getEmploymentType(),
                job.getSummary(),
                job.getRequiredSkills(),
                job.getMinimumExperience(),
                job.getMaximumExperience(),
                job.getSalaryMin(),
                job.getSalaryMax(),
                job.getSalaryCurrency(),
                job.getPublishedAt(),
                job.getApplicationDeadline()
        );
    }
}
