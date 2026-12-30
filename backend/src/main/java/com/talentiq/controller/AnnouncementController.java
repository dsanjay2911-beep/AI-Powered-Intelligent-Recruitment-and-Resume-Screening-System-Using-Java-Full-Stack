package com.talentiq.controller;

import com.talentiq.dto.ApiResponse;
import com.talentiq.model.Announcement;
import com.talentiq.repository.AnnouncementRepository;
import com.talentiq.security.CustomUserDetails;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/announcements")
@Tag(name = "Announcements", description = "Role-filtered platform announcements")
public class AnnouncementController {

    private final AnnouncementRepository announcementRepository;

    public AnnouncementController(AnnouncementRepository announcementRepository) {
        this.announcementRepository = announcementRepository;
    }

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<List<Announcement>>> activeForRole(@AuthenticationPrincipal CustomUserDetails principal) {
        String role = principal.getUser().getRole().name();
        LocalDate today = LocalDate.now();
        List<Announcement> filtered = announcementRepository.findByPublishedTrueOrderByCreatedAtDesc().stream()
                .filter(a -> a.getExpiresAt() == null || !a.getExpiresAt().isBefore(today))
                .filter(a -> a.getTargetRoles() == null || a.getTargetRoles().isEmpty()
                        || a.getTargetRoles().contains("ALL") || a.getTargetRoles().contains(role))
                .toList();
        return ResponseEntity.ok(ApiResponse.ok("Active announcements loaded", filtered));
    }
}
