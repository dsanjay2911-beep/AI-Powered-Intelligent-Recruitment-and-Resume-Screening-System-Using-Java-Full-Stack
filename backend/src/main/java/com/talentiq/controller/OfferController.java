package com.talentiq.controller;

import com.talentiq.dto.ApiResponse;
import com.talentiq.exception.ResourceNotFoundException;
import com.talentiq.model.Application;
import com.talentiq.model.Job;
import com.talentiq.model.Offer;
import com.talentiq.repository.ApplicationRepository;
import com.talentiq.repository.JobRepository;
import com.talentiq.repository.OfferRepository;
import com.talentiq.security.CustomUserDetails;
import com.talentiq.service.ActivityLogService;
import com.talentiq.service.NotificationService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/offers")
@Tag(name = "Offers", description = "Recruiter and Candidate offer workflows")
public class OfferController {

    private final OfferRepository offerRepository;
    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final NotificationService notificationService;
    private final ActivityLogService activityLogService;

    public OfferController(
            OfferRepository offerRepository,
            ApplicationRepository applicationRepository,
            JobRepository jobRepository,
            NotificationService notificationService,
            ActivityLogService activityLogService
    ) {
        this.offerRepository = offerRepository;
        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.notificationService = notificationService;
        this.activityLogService = activityLogService;
    }

    @GetMapping("/recruiter")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<List<Offer>>> recruiterOffers(@AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(ApiResponse.ok("Recruiter offers loaded",
                offerRepository.findByRecruiterIdOrderByCreatedAtDesc(user.getUser().getId())));
    }

    @PostMapping
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Offer>> createOffer(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestBody Offer incoming
    ) {
        Application app = applicationRepository.findById(incoming.getApplicationId())
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));
        Job job = jobRepository.findById(app.getJobId())
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
        Instant now = Instant.now();
        incoming.setJobId(job.getId());
        incoming.setCandidateId(app.getCandidateId());
        incoming.setRecruiterId(user.getUser().getId());
        incoming.setRoleTitle(incoming.getRoleTitle() != null ? incoming.getRoleTitle() : job.getTitle());
        incoming.setCompanyName(incoming.getCompanyName() != null ? incoming.getCompanyName() : job.getCompanyName());
        incoming.setStatus("SENT");
        incoming.setCreatedAt(now);
        incoming.setUpdatedAt(now);
        Offer saved = offerRepository.save(incoming);

        notificationService.create(
                app.getCandidateId(),
                "OFFER",
                "Job Offer Received",
                "You received an offer for " + saved.getRoleTitle() + " at " + saved.getCompanyName() + ".",
                "OFFER",
                saved.getId()
        );
        activityLogService.record(user.getUser().getId(), "RECRUITER", "OFFER_SENT", "OFFER", saved.getId(),
                saved.getRoleTitle() + " to candidate " + saved.getCandidateId());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Offer sent", saved));
    }

    @GetMapping("/candidate")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<List<Offer>>> candidateOffers(@AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(ApiResponse.ok("Candidate offers loaded",
                offerRepository.findByCandidateIdOrderByCreatedAtDesc(user.getUser().getId())));
    }

    @PatchMapping("/{id}/respond")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<Offer>> respondOffer(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        Offer offer = offerRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Offer not found"));
        if (!offer.getCandidateId().equals(user.getUser().getId())) {
            throw new ResourceNotFoundException("Offer not found");
        }
        String decision = body.getOrDefault("status", "").toUpperCase();
        if (!List.of("ACCEPTED", "DECLINED").contains(decision)) {
            throw new IllegalArgumentException("Offer response must be ACCEPTED or DECLINED");
        }
        offer.setStatus(decision);
        offer.setCandidateResponseNote(body.getOrDefault("note", ""));
        offer.setRespondedAt(Instant.now());
        offer.setUpdatedAt(Instant.now());
        Offer saved = offerRepository.save(offer);

        notificationService.create(
                offer.getRecruiterId(),
                "OFFER",
                "Offer " + decision,
                "Candidate responded " + decision + " to offer for " + offer.getRoleTitle() + ".",
                "OFFER",
                offer.getId()
        );
        activityLogService.record(user.getUser().getId(), "CANDIDATE", "OFFER_" + decision, "OFFER", saved.getId(),
                saved.getRoleTitle());
        return ResponseEntity.ok(ApiResponse.ok("Offer response recorded", saved));
    }
}
