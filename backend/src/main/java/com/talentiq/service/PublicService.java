package com.talentiq.service;

import com.talentiq.dto.JobCardResponse;
import com.talentiq.dto.JobCategoryResponse;
import com.talentiq.dto.JobDetailResponse;
import com.talentiq.dto.PagedResponse;
import com.talentiq.dto.PublicStatisticsResponse;
import com.talentiq.exception.ResourceNotFoundException;
import com.talentiq.model.AccountStatus;
import com.talentiq.model.EmploymentType;
import com.talentiq.model.Job;
import com.talentiq.model.JobCategory;
import com.talentiq.model.JobStatus;
import com.talentiq.model.Role;
import com.talentiq.repository.JobCategoryRepository;
import com.talentiq.repository.JobRepository;
import com.talentiq.repository.UserRepository;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

@Service
public class PublicService {

    private final JobRepository jobRepository;
    private final JobCategoryRepository jobCategoryRepository;
    private final UserRepository userRepository;
    private final MongoTemplate mongoTemplate;

    public PublicService(
            JobRepository jobRepository,
            JobCategoryRepository jobCategoryRepository,
            UserRepository userRepository,
            MongoTemplate mongoTemplate
    ) {
        this.jobRepository = jobRepository;
        this.jobCategoryRepository = jobCategoryRepository;
        this.userRepository = userRepository;
        this.mongoTemplate = mongoTemplate;
    }

    public PublicStatisticsResponse getStatistics() {
        long publishedJobs = countActivePublishedJobs(null);
        long registeredCandidates = userRepository.countByRole(Role.CANDIDATE);
        long activeRecruiters = userRepository.countByRoleAndStatus(Role.RECRUITER, AccountStatus.ACTIVE);
        long applicationsSubmitted = mongoTemplate.getCollection("applications").countDocuments();

        return new PublicStatisticsResponse(
                publishedJobs,
                registeredCandidates,
                activeRecruiters,
                applicationsSubmitted
        );
    }

    public List<JobCardResponse> getFeaturedJobs() {
        Query query = new Query(activePublishedCriteria());
        query.with(Sort.by(Sort.Direction.DESC, "publishedAt", "createdAt"));
        query.limit(6);
        return mongoTemplate.find(query, Job.class)
                .stream()
                .map(JobCardResponse::from)
                .toList();
    }

    public List<JobCategoryResponse> getJobCategories() {
        List<JobCategory> categories = jobCategoryRepository.findByArchivedFalseOrderByNameAsc();
        return categories.stream()
                .map(cat -> new JobCategoryResponse(
                        cat.getId(),
                        cat.getName(),
                        cat.getSlug(),
                        cat.getDescription(),
                        countActivePublishedJobs(cat.getId())
                ))
                .toList();
    }

    private Criteria activePublishedCriteria() {
        return new Criteria().andOperator(
                Criteria.where("status").is(JobStatus.PUBLISHED),
                new Criteria().orOperator(
                        Criteria.where("applicationDeadline").is(null),
                        Criteria.where("applicationDeadline").gte(LocalDate.now())
                )
        );
    }

    private long countActivePublishedJobs(String categoryId) {
        List<Criteria> filters = new ArrayList<>();
        filters.add(Criteria.where("status").is(JobStatus.PUBLISHED));
        filters.add(new Criteria().orOperator(
                Criteria.where("applicationDeadline").is(null),
                Criteria.where("applicationDeadline").gte(LocalDate.now())
        ));
        if (categoryId != null && !categoryId.isBlank()) {
            filters.add(Criteria.where("categoryId").is(categoryId));
        }
        return mongoTemplate.count(new Query(new Criteria().andOperator(filters.toArray(new Criteria[0]))), Job.class);
    }

    public PagedResponse<JobCardResponse> searchJobs(
            String q,
            String category,
            String location,
            String employmentType,
            Integer minExperience,
            String skill,
            String sortBy,
            int page,
            int size
    ) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 50);

        List<Criteria> criteriaList = new ArrayList<>();
        criteriaList.add(Criteria.where("status").is(JobStatus.PUBLISHED));
        criteriaList.add(new Criteria().orOperator(
                Criteria.where("applicationDeadline").is(null),
                Criteria.where("applicationDeadline").gte(LocalDate.now())
        ));

        if (q != null && !q.isBlank()) {
            String escaped = Pattern.quote(q.trim());
            criteriaList.add(new Criteria().orOperator(
                    Criteria.where("title").regex(escaped, "i"),
                    Criteria.where("companyName").regex(escaped, "i"),
                    Criteria.where("requiredSkills").regex(escaped, "i"),
                    Criteria.where("summary").regex(escaped, "i")
            ));
        }

        if (category != null && !category.isBlank()) {
            String trimmed = category.trim();
            jobCategoryRepository.findBySlug(trimmed)
                    .ifPresentOrElse(
                            found -> criteriaList.add(Criteria.where("categoryId").is(found.getId())),
                            () -> criteriaList.add(new Criteria().orOperator(
                                    Criteria.where("categoryId").is(trimmed),
                                    Criteria.where("categoryName").regex("^" + Pattern.quote(trimmed) + "$", "i")
                            ))
                    );
        }

        if (location != null && !location.isBlank()) {
            criteriaList.add(Criteria.where("location").regex(Pattern.quote(location.trim()), "i"));
        }

        if (employmentType != null && !employmentType.isBlank()) {
            try {
                EmploymentType parsedType = EmploymentType.valueOf(employmentType.trim().toUpperCase());
                criteriaList.add(Criteria.where("employmentType").is(parsedType));
            } catch (IllegalArgumentException ex) {
                throw new IllegalArgumentException("Invalid employmentType filter: " + employmentType);
            }
        }

        if (minExperience != null && minExperience >= 0) {
            criteriaList.add(Criteria.where("minimumExperience").gte(minExperience));
        }

        if (skill != null && !skill.isBlank()) {
            criteriaList.add(Criteria.where("requiredSkills").regex(Pattern.quote(skill.trim()), "i"));
        }

        Query query = new Query(new Criteria().andOperator(criteriaList.toArray(new Criteria[0])));
        long total = mongoTemplate.count(query, Job.class);

        Sort sort = resolveSort(sortBy);
        query.with(sort);
        query.skip((long) safePage * safeSize);
        query.limit(safeSize);

        List<JobCardResponse> items = mongoTemplate.find(query, Job.class).stream()
                .map(JobCardResponse::from)
                .toList();

        int totalPages = total == 0 ? 0 : (int) Math.ceil((double) total / safeSize);
        return new PagedResponse<>(items, safePage, safeSize, total, totalPages);
    }

    public JobDetailResponse getPublicJobById(String id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        if (job.getStatus() != JobStatus.PUBLISHED) {
            throw new ResourceNotFoundException("Job is not publicly available");
        }
        if (job.getApplicationDeadline() != null && job.getApplicationDeadline().isBefore(LocalDate.now())) {
            throw new ResourceNotFoundException("This job posting has expired");
        }

        return JobDetailResponse.from(job);
    }

    public List<JobCardResponse> getRelatedJobs(String id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));

        if (job.getStatus() != JobStatus.PUBLISHED) {
            throw new ResourceNotFoundException("Job is not publicly available");
        }

        Query query = new Query(new Criteria().andOperator(
                activePublishedCriteria(),
                Criteria.where("categoryId").is(job.getCategoryId()),
                Criteria.where("_id").ne(job.getId())
        ));
        query.with(Sort.by(Sort.Direction.DESC, "publishedAt", "createdAt"));
        query.limit(4);
        return mongoTemplate.find(query, Job.class)
                .stream()
                .map(JobCardResponse::from)
                .toList();
    }

    private Sort resolveSort(String sortBy) {
        if (sortBy == null || sortBy.isBlank()) {
            return Sort.by(Sort.Direction.DESC, "publishedAt");
        }
        return switch (sortBy.trim().toLowerCase()) {
            case "oldest" -> Sort.by(Sort.Direction.ASC, "publishedAt", "createdAt");
            case "title_asc", "title" -> Sort.by(Sort.Direction.ASC, "title");
            default -> Sort.by(Sort.Direction.DESC, "publishedAt", "createdAt");
        };
    }
}
