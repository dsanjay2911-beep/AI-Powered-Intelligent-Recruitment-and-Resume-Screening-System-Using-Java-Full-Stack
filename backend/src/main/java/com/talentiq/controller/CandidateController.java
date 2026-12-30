package com.talentiq.controller;

import com.talentiq.dto.ApiResponse;
import com.talentiq.model.CandidateProfile;
import com.talentiq.model.SkillMaster;
import com.talentiq.repository.SkillMasterRepository;
import com.talentiq.security.CustomUserDetails;
import com.talentiq.service.CandidateService;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/candidates")
@PreAuthorize("hasRole('CANDIDATE')")
@Tag(name = "Candidate", description = "Candidate profile and dashboard operations")
public class CandidateController {

    private final CandidateService candidateService;
    private final SkillMasterRepository skillMasterRepository;

    public CandidateController(CandidateService candidateService, SkillMasterRepository skillMasterRepository) {
        this.candidateService = candidateService;
        this.skillMasterRepository = skillMasterRepository;
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<CandidateProfile>> getMyProfile(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok("Candidate profile retrieved",
                candidateService.getOrCreateProfile(userDetails.getUser())));
    }

    @PutMapping("/me")
    public ResponseEntity<ApiResponse<CandidateProfile>> updateMyProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody CandidateProfile profile
    ) {
        return ResponseEntity.ok(ApiResponse.ok("Candidate profile updated",
                candidateService.updateProfile(userDetails.getUser(), profile)));
    }

    @GetMapping("/me/dashboard")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getDashboard(@AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(ApiResponse.ok("Candidate dashboard loaded",
                candidateService.getDashboard(userDetails.getUser())));
    }

    @GetMapping("/skills-master")
    public ResponseEntity<ApiResponse<List<SkillMaster>>> getSkillsMaster() {
        return ResponseEntity.ok(ApiResponse.ok("Skills master retrieved", skillMasterRepository.findAll()));
    }
}
