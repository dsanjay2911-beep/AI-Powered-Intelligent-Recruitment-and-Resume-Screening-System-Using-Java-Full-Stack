package com.talentiq.controller;

import com.talentiq.dto.ApiResponse;
import com.talentiq.dto.EnquiryRequest;
import com.talentiq.dto.EnquiryResponse;
import com.talentiq.dto.JobCardResponse;
import com.talentiq.dto.JobCategoryResponse;
import com.talentiq.dto.JobDetailResponse;
import com.talentiq.dto.PagedResponse;
import com.talentiq.dto.PublicStatisticsResponse;
import com.talentiq.service.ContactService;
import com.talentiq.service.PublicService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/public")
@Tag(name = "Public", description = "Public website statistics, published jobs, categories, and contact enquiries")
public class PublicController {

    private final PublicService publicService;
    private final ContactService contactService;

    public PublicController(PublicService publicService, ContactService contactService) {
        this.publicService = publicService;
        this.contactService = contactService;
    }

    @GetMapping("/statistics")
    @Operation(summary = "Get database-driven platform statistics")
    public ResponseEntity<ApiResponse<PublicStatisticsResponse>> getStatistics() {
        return ResponseEntity.ok(ApiResponse.ok("Platform statistics retrieved", publicService.getStatistics()));
    }

    @GetMapping("/featured-jobs")
    @Operation(summary = "Get up to 6 featured published jobs")
    public ResponseEntity<ApiResponse<List<JobCardResponse>>> getFeaturedJobs() {
        return ResponseEntity.ok(ApiResponse.ok("Featured jobs retrieved", publicService.getFeaturedJobs()));
    }

    @GetMapping("/job-categories")
    @Operation(summary = "Get active job categories with published job counts")
    public ResponseEntity<ApiResponse<List<JobCategoryResponse>>> getJobCategories() {
        return ResponseEntity.ok(ApiResponse.ok("Job categories retrieved", publicService.getJobCategories()));
    }

    @GetMapping("/jobs")
    @Operation(summary = "Search, filter, sort, and paginate published jobs")
    public ResponseEntity<ApiResponse<PagedResponse<JobCardResponse>>> searchJobs(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String employmentType,
            @RequestParam(required = false) Integer minExperience,
            @RequestParam(required = false) String skill,
            @RequestParam(defaultValue = "recent") String sortBy,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "9") int size
    ) {
        PagedResponse<JobCardResponse> results = publicService.searchJobs(
                q, category, location, employmentType, minExperience, skill, sortBy, page, size);
        return ResponseEntity.ok(ApiResponse.ok("Jobs retrieved", results));
    }

    @GetMapping("/jobs/{id}")
    @Operation(summary = "Get details of a single published, non-expired job")
    public ResponseEntity<ApiResponse<JobDetailResponse>> getJobById(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok("Job details retrieved", publicService.getPublicJobById(id)));
    }

    @GetMapping("/jobs/{id}/related")
    @Operation(summary = "Get related published jobs in the same category")
    public ResponseEntity<ApiResponse<List<JobCardResponse>>> getRelatedJobs(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.ok("Related jobs retrieved", publicService.getRelatedJobs(id)));
    }

    @PostMapping("/enquiries")
    @Operation(summary = "Submit a public contact enquiry")
    public ResponseEntity<ApiResponse<EnquiryResponse>> submitEnquiry(@Valid @RequestBody EnquiryRequest request) {
        EnquiryResponse saved = contactService.submitEnquiry(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Thank you! Your enquiry has been submitted successfully.", saved));
    }
}
