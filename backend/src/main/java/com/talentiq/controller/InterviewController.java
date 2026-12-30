package com.talentiq.controller;

import com.talentiq.dto.ApiResponse;
import com.talentiq.model.Interview;
import com.talentiq.model.InterviewMode;
import com.talentiq.security.CustomUserDetails;
import com.talentiq.service.InterviewService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/interviews")
@Tag(name = "Interviews", description = "Interview scheduling, rescheduling, cancellation, completion, and feedback")
public class InterviewController {

    private final InterviewService interviewService;

    public InterviewController(InterviewService interviewService) {
        this.interviewService = interviewService;
    }

    @PostMapping
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Interview>> schedule(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody Map<String, Object> body
    ) {
        Interview saved = interviewService.schedule(
                userDetails.getUser(),
                String.valueOf(body.get("applicationId")),
                body.get("title") != null ? String.valueOf(body.get("title")) : null,
                Instant.parse(String.valueOf(body.get("scheduledAt"))),
                body.get("durationMinutes") != null ? Integer.parseInt(String.valueOf(body.get("durationMinutes"))) : 45,
                body.get("mode") != null ? InterviewMode.valueOf(String.valueOf(body.get("mode")).toUpperCase()) : InterviewMode.ONLINE,
                body.get("meetingInformation") != null ? String.valueOf(body.get("meetingInformation")) : "",
                body.get("candidateInstructions") != null ? String.valueOf(body.get("candidateInstructions")) : null
        );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Interview scheduled successfully", saved));
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('CANDIDATE')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> myInterviews(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Candidate interviews retrieved",
                interviewService.getCandidateInterviews(userDetails.getUser().getId())));
    }

    @GetMapping("/recruiter")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> recruiterInterviews(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Recruiter interviews retrieved",
                interviewService.getRecruiterInterviews(userDetails.getUser().getId())));
    }

    @PatchMapping("/{id}/reschedule")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Interview>> reschedule(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id,
            @RequestBody Map<String, Object> body
    ) {
        Interview saved = interviewService.reschedule(
                userDetails.getUser(),
                id,
                body.get("title") != null ? String.valueOf(body.get("title")) : null,
                body.get("mode") != null ? InterviewMode.valueOf(String.valueOf(body.get("mode")).toUpperCase()) : null,
                Instant.parse(String.valueOf(body.get("scheduledAt"))),
                body.get("durationMinutes") != null ? Integer.parseInt(String.valueOf(body.get("durationMinutes"))) : 45,
                body.get("meetingInformation") != null ? String.valueOf(body.get("meetingInformation")) : null
        );
        return ResponseEntity.ok(ApiResponse.ok("Interview rescheduled", saved));
    }

    @PostMapping("/{id}/cancel")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Interview>> cancel(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Interview cancelled",
                interviewService.cancel(userDetails.getUser(), id, body.get("reason"))));
    }

    @PostMapping("/{id}/complete")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Interview>> complete(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Interview marked as completed",
                interviewService.complete(userDetails.getUser(), id)));
    }

    @PostMapping("/{id}/feedback")
    @PreAuthorize("hasRole('RECRUITER')")
    public ResponseEntity<ApiResponse<Interview>> feedback(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable String id,
            @RequestBody Interview.InterviewFeedback feedback
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Interview feedback saved",
                interviewService.submitFeedback(userDetails.getUser(), id, feedback)));
    }
}
