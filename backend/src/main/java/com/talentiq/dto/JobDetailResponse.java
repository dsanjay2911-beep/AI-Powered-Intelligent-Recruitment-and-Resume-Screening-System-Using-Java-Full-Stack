package com.talentiq.dto;

import com.talentiq.model.EmploymentType;
import com.talentiq.model.Job;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record JobDetailResponse(
        String id,
        String title,
        String companyName,
        String categoryId,
        String categoryName,
        String location,
        EmploymentType employmentType,
        String summary,
        String description,
        List<String> responsibilities,
        List<String> requiredSkills,
        List<String> preferredSkills,
        String educationQualification,
        Integer minimumExperience,
        Integer maximumExperience,
        Integer salaryMin,
        Integer salaryMax,
        String salaryCurrency,
        List<String> benefits,
        Integer vacancies,
        Instant publishedAt,
        LocalDate applicationDeadline
) {
    public static JobDetailResponse from(Job job) {
        return new JobDetailResponse(
                job.getId(),
                job.getTitle(),
                job.getCompanyName(),
                job.getCategoryId(),
                job.getCategoryName(),
                job.getLocation(),
                job.getEmploymentType(),
                job.getSummary(),
                job.getDescription(),
                job.getResponsibilities(),
                job.getRequiredSkills(),
                job.getPreferredSkills(),
                job.getEducationQualification(),
                job.getMinimumExperience(),
                job.getMaximumExperience(),
                job.getSalaryMin(),
                job.getSalaryMax(),
                job.getSalaryCurrency(),
                job.getBenefits(),
                job.getVacancies(),
                job.getPublishedAt(),
                job.getApplicationDeadline()
        );
    }
}
